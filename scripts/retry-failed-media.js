import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import ffmpegPath from 'ffmpeg-static';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');
const ASSETS_ROOT = path.join(PROJECT_ROOT, 'src', 'assets');
const RESULTS_FILE = path.join(PROJECT_ROOT, 'cloudinary-upload-results.json');
const URLS_FILE = path.join(PROJECT_ROOT, 'cloudinary-urls.json');
const RETRY_RESULTS_FILE = path.join(
  PROJECT_ROOT,
  'cloudinary-retry-results.json',
);
const TEMP_ROOT = path.join(PROJECT_ROOT, '.tmp-cloudinary-retry');

const IMAGE_TARGET_BYTES = 10 * 1024 * 1024 - 256 * 1024;
const VIDEO_TARGET_BYTES = 80 * 1024 * 1024 - 1024 * 1024;

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.bmp',
  '.svg',
]);
const VIDEO_EXTENSIONS = new Set([
  '.mp4',
  '.webm',
  '.mov',
  '.avi',
  '.mkv',
  '.flv',
]);
const EXCLUDED_FILE_NAMES = new Set(['moonstone_aftermovie.mp4']);

if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  console.error(
    '❌ Missing Cloudinary environment variables. Add them to .env first.',
  );
  process.exit(1);
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const toPosix = (value) => value.replace(/\\/g, '/');

const ensureDirectory = (dirPath) => {
  fs.mkdirSync(dirPath, { recursive: true });
};

const walkFiles = (dirPath, collector = []) => {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      walkFiles(fullPath, collector);
      continue;
    }

    collector.push(fullPath);
  }

  return collector;
};

const getResourceType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();

  if (VIDEO_EXTENSIONS.has(ext)) return 'video';
  if (IMAGE_EXTENSIONS.has(ext)) return 'image';
  return null;
};

const generatePublicId = (filePath) => {
  const relativePath = path.relative(ASSETS_ROOT, filePath);
  const normalized = toPosix(relativePath);
  const withoutExt = normalized.replace(/\.[^/.]+$/, '');
  return `portfolio/${withoutExt}`;
};

const readSuccessfulUploads = () => {
  if (!fs.existsSync(RESULTS_FILE)) {
    console.error(
      `❌ Missing ${path.basename(RESULTS_FILE)}. Run the main upload first.`,
    );
    process.exit(1);
  }

  const raw = fs.readFileSync(RESULTS_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const getFailedMediaFiles = () => {
  const uploaded = readSuccessfulUploads();
  const successSet = new Set(
    uploaded.map((item) => toPosix(path.resolve(item.localPath))),
  );

  return walkFiles(ASSETS_ROOT)
    .filter((filePath) => getResourceType(filePath))
    .filter((filePath) => !successSet.has(toPosix(path.resolve(filePath))))
    .filter((filePath) => !EXCLUDED_FILE_NAMES.has(path.basename(filePath)));
};

const makeTempFilePath = (filePath, suffix) => {
  const relativePath = path.relative(ASSETS_ROOT, filePath);
  const normalized = relativePath.replace(/[^a-zA-Z0-9._-]+/g, '_');
  const baseName = normalized.replace(/\.[^/.]+$/, '');
  return path.join(TEMP_ROOT, `${baseName}${suffix}`);
};

const compressImage = async (filePath) => {
  const target = IMAGE_TARGET_BYTES;
  const outputPath = makeTempFilePath(filePath, '.webp');
  ensureDirectory(path.dirname(outputPath));

  const attempts = [
    { width: null, quality: 82 },
    { width: 2400, quality: 80 },
    { width: 2000, quality: 76 },
    { width: 1600, quality: 72 },
    { width: 1400, quality: 68 },
    { width: 1200, quality: 64 },
  ];

  let smallestBuffer = null;
  let smallestSize = Number.POSITIVE_INFINITY;

  for (const attempt of attempts) {
    let pipeline = sharp(filePath).rotate();

    if (attempt.width) {
      pipeline = pipeline.resize({
        width: attempt.width,
        withoutEnlargement: true,
      });
    }

    const buffer = await pipeline
      .webp({
        quality: attempt.quality,
        effort: 6,
      })
      .toBuffer();

    if (buffer.length < smallestSize) {
      smallestBuffer = buffer;
      smallestSize = buffer.length;
    }

    if (buffer.length <= target) {
      fs.writeFileSync(outputPath, buffer);
      return outputPath;
    }
  }

  if (!smallestBuffer) {
    throw new Error(`Unable to compress image: ${path.basename(filePath)}`);
  }

  fs.writeFileSync(outputPath, smallestBuffer);
  return outputPath;
};

const compressVideo = async (filePath) => {
  if (!ffmpegPath) {
    throw new Error('ffmpeg-static binary was not found.');
  }

  const target = VIDEO_TARGET_BYTES;
  const outputPath = makeTempFilePath(filePath, '.mp4');
  ensureDirectory(path.dirname(outputPath));

  const attempts = [
    { scale: 1280, crf: 26, audioBitrate: '128k', preset: 'medium' },
    { scale: 1280, crf: 28, audioBitrate: '96k', preset: 'medium' },
    { scale: 960, crf: 30, audioBitrate: '96k', preset: 'slow' },
    { scale: 854, crf: 32, audioBitrate: '96k', preset: 'slow' },
  ];

  let smallestPath = null;
  let smallestSize = Number.POSITIVE_INFINITY;

  for (let index = 0; index < attempts.length; index += 1) {
    const attempt = attempts[index];
    const candidatePath = outputPath.replace(/\.mp4$/, `-${index + 1}.mp4`);

    const args = [
      '-y',
      '-i',
      filePath,
      '-vf',
      `scale='min(${attempt.scale},iw)':-2`,
      '-c:v',
      'libx264',
      '-preset',
      attempt.preset,
      '-crf',
      String(attempt.crf),
      '-c:a',
      'aac',
      '-b:a',
      attempt.audioBitrate,
      '-movflags',
      '+faststart',
      candidatePath,
    ];

    execFileSync(ffmpegPath, args, { stdio: 'ignore' });

    const candidateSize = fs.statSync(candidatePath).size;
    if (candidateSize < smallestSize) {
      smallestPath = candidatePath;
      smallestSize = candidateSize;
    }

    if (candidateSize <= target) {
      return candidatePath;
    }
  }

  if (!smallestPath) {
    throw new Error(`Unable to compress video: ${path.basename(filePath)}`);
  }

  return smallestPath;
};

const uploadFile = (filePath, resourceType, publicId) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: resourceType,
        overwrite: false,
        unique_filename: true,
        folder: 'portfolio',
        tags: ['portfolio', 'retry-upload'],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      },
    );

    fs.createReadStream(filePath).pipe(stream);
  });

const mergeUrlMappings = (uploadedItems) => {
  const existing = fs.existsSync(URLS_FILE)
    ? JSON.parse(fs.readFileSync(URLS_FILE, 'utf8'))
    : {};

  for (const item of uploadedItems) {
    existing[item.publicId] = item.url;
  }

  fs.writeFileSync(URLS_FILE, `${JSON.stringify(existing, null, 2)}\n`);
};

const cleanupTempDir = () => {
  if (fs.existsSync(TEMP_ROOT)) {
    fs.rmSync(TEMP_ROOT, { recursive: true, force: true });
  }
};

const run = async () => {
  if (!fs.existsSync(ASSETS_ROOT)) {
    throw new Error(`Assets folder not found: ${ASSETS_ROOT}`);
  }

  const failedFiles = getFailedMediaFiles();

  console.log('🚀 Retrying failed media only...');
  console.log(`📁 Assets: ${ASSETS_ROOT}`);
  console.log(`📄 Failed files discovered: ${failedFiles.length}`);

  if (failedFiles.length === 0) {
    console.log('✅ No failed media files found. Nothing to retry.');
    return;
  }

  ensureDirectory(TEMP_ROOT);

  const retryResults = [];
  let successCount = 0;
  let failureCount = 0;

  for (const filePath of failedFiles) {
    const resourceType = getResourceType(filePath);
    const fileName = path.basename(filePath);
    const sizeBytes = fs.statSync(filePath).size;
    const isImage = resourceType === 'image';
    const isVideo = resourceType === 'video';

    try {
      let uploadPath = filePath;
      const publicId = generatePublicId(filePath);

      if (isImage && sizeBytes > IMAGE_TARGET_BYTES) {
        console.log(`\n🖼️  Compressing image: ${fileName}`);
        uploadPath = await compressImage(filePath);
      } else if (isVideo && sizeBytes > VIDEO_TARGET_BYTES) {
        console.log(`\n🎬 Compressing video: ${fileName}`);
        uploadPath = await compressVideo(filePath);
      } else {
        console.log(`\n📎 Uploading without compression: ${fileName}`);
      }

      const compressedSize = fs.statSync(uploadPath).size;
      console.log(
        `   Local size: ${(compressedSize / 1024 / 1024).toFixed(2)} MB`,
      );

      const result = await uploadFile(uploadPath, resourceType, publicId);

      console.log(`✅ Uploaded: ${result.secure_url}`);

      retryResults.push({
        fileName,
        localPath: filePath,
        compressedPath: uploadPath,
        publicId: result.public_id,
        url: result.secure_url,
        resourceType: result.resource_type,
        type: result.type,
        originalSizeBytes: sizeBytes,
        compressedSizeBytes: compressedSize,
        uploadedAt: new Date().toISOString(),
      });

      successCount += 1;
    } catch (error) {
      failureCount += 1;
      console.error(`❌ Failed retry for ${fileName}: ${error.message}`);
    }
  }

  fs.writeFileSync(
    RETRY_RESULTS_FILE,
    `${JSON.stringify(retryResults, null, 2)}\n`,
  );
  mergeUrlMappings(retryResults);

  console.log('\n' + '━'.repeat(60));
  console.log('📋 Retry Summary:');
  console.log(`   ✅ Successful retries: ${successCount}`);
  console.log(`   ❌ Failed retries: ${failureCount}`);
  console.log(`   📦 Retried files: ${failedFiles.length}`);
  console.log('━'.repeat(60));
  console.log(`💾 Results saved to: ${RETRY_RESULTS_FILE}`);
  console.log(`🔗 URL mapping updated in: ${URLS_FILE}`);
};

try {
  await run();
} catch (error) {
  console.error(`💥 Fatal error: ${error.message}`);
  process.exit(1);
} finally {
  cleanupTempDir();
}
