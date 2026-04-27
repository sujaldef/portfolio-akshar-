import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync, spawn } from 'child_process';

/**
 * Compress failed media files to meet Cloudinary limits
 * - Images: < 10 MB (converts PNG to JPG, compresses JPEG)
 * - Videos: < 100 MB (re-encodes with FFmpeg)
 *
 * Prerequisites:
 * - Images: npm install --save-dev sharp (already installed)
 * - Videos: npm install --save-dev ffmpeg-static (already installed)
 *
 * Usage:
 * - node scripts/compress-failed-media.js
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

// Try to get FFmpeg path
let FFMPEG_PATH = null;
try {
  const ffmpegStatic = await import('ffmpeg-static');
  FFMPEG_PATH = ffmpegStatic.default;
} catch (e) {
  // FFmpeg-static not available, will check system FFmpeg
}

// Failed files from the upload output (manually extracted)
const FAILED_FILES = [
  'src/portfolio data/events/moonstone/photos/Copy of DSC07460 1.png',
  'src/portfolio data/events/moonstone/photos/Copy of DSC09379 1.png',
  'src/portfolio data/events/moonstone/photos/DSC00435 1.png',
  'src/portfolio data/events/moonstone/photos/DSC00439 1.png',
  'src/portfolio data/events/moonstone/photos/DSC08455 1.png',
  'src/portfolio data/events/moonstone/photos/DSC08786 1.png',
  'src/portfolio data/events/moonstone/photos/DSC09905 1.png',
  'src/portfolio data/events/moonstone/photos/IMG_7232-Enhanced-NR.png',
  'src/portfolio data/events/moonstone/photos/IMG_7415.png',
  'src/portfolio data/events/moonstone/photos/IMG_7481.png',
  'src/portfolio data/events/moonstone/photos/IMG_7517.png',
  'src/portfolio data/fashion/triksha/DSC_5184.jpg',
  'src/portfolio data/events/moonstone/aftermovie/moonstone_aftermovie.mp4',
];

// Image compression settings
const IMAGE_CONFIG = {
  maxSize: 10 * 1024 * 1024, // 10 MB
  quality: 75, // JPEG quality (1-100)
  progressive: true,
  targetFormat: 'jpeg', // Convert PNG to JPEG
};

// Video compression settings
const VIDEO_CONFIG = {
  maxSize: 100 * 1024 * 1024, // 100 MB
  preset: 'medium', // ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow
  crf: 28, // Quality (lower = better, 18-28 typical)
};

// Check if tools are available
const checkTools = () => {
  const missingTools = [];

  let hasFFmpeg = false;

  // Check for system FFmpeg or ffmpeg-static
  if (FFMPEG_PATH && fs.existsSync(FFMPEG_PATH)) {
    hasFFmpeg = true;
    console.log(`✅ Found FFmpeg: ${FFMPEG_PATH}`);
  } else {
    try {
      execSync('ffmpeg -version', { stdio: 'ignore' });
      hasFFmpeg = true;
      console.log('✅ Found system FFmpeg');
    } catch {
      console.warn('⚠️  FFmpeg not found in system or ffmpeg-static');
      console.warn('   Videos will be skipped unless you install FFmpeg');
      console.warn('   Download: https://ffmpeg.org/download.html');
    }
  }

  try {
    import('sharp');
  } catch {
    missingTools.push('sharp (npm install --save-dev sharp)');
  }

  if (missingTools.length > 0) {
    console.error('❌ Missing required tools:');
    missingTools.forEach((tool) => console.error(`   - ${tool}`));
    process.exit(1);
  }

  return hasFFmpeg;
};

// Compress image using sharp
const compressImage = async (inputPath, outputPath) => {
  try {
    const sharp = (await import('sharp')).default;
    const stats = fs.statSync(inputPath);
    const fileSizeMB = stats.size / (1024 * 1024);

    console.log(`\n🖼️  Compressing image: ${path.basename(inputPath)}`);
    console.log(`   Original size: ${fileSizeMB.toFixed(2)} MB`);

    let image = sharp(inputPath);

    // Get metadata to handle orientation
    const metadata = await image.metadata();

    // Determine quality settings
    let quality = IMAGE_CONFIG.quality;
    if (fileSizeMB > 20) {
      quality = 60;
    } else if (fileSizeMB > 15) {
      quality = 65;
    } else if (fileSizeMB > 12) {
      quality = 70;
    }

    // Convert to JPEG with quality settings
    image = image.jpeg({
      quality,
      progressive: IMAGE_CONFIG.progressive,
      mozjpeg: true,
    });

    // Write to output
    await image.toFile(outputPath);

    const compressedStats = fs.statSync(outputPath);
    const compressedSizeMB = compressedStats.size / (1024 * 1024);

    if (compressedStats.size > IMAGE_CONFIG.maxSize) {
      console.warn(
        `   ⚠️  Still too large (${compressedSizeMB.toFixed(2)} MB), retrying with lower quality...`,
      );
      // Retry with even lower quality
      image = sharp(inputPath);
      await image
        .jpeg({
          quality: 50,
          progressive: IMAGE_CONFIG.progressive,
          mozjpeg: true,
        })
        .toFile(outputPath);

      const retryStats = fs.statSync(outputPath);
      const retrySizeMB = retryStats.size / (1024 * 1024);
      console.log(`   ✅ Compressed to: ${retrySizeMB.toFixed(2)} MB`);
    } else {
      console.log(`   ✅ Compressed to: ${compressedSizeMB.toFixed(2)} MB`);
    }

    return true;
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
    return false;
  }
};

// Compress video using FFmpeg
const compressVideo = (inputPath, outputPath) => {
  return new Promise((resolve) => {
    try {
      const stats = fs.statSync(inputPath);
      const fileSizeMB = stats.size / (1024 * 1024);

      console.log(`\n🎬 Compressing video: ${path.basename(inputPath)}`);
      console.log(`   Original size: ${fileSizeMB.toFixed(2)} MB`);

      // Use ffmpeg-static path if available, otherwise use system ffmpeg
      const ffmpegCmd = FFMPEG_PATH || 'ffmpeg';

      // Estimate bitrate to target size
      const targetBitrateMbps = 5; // 5 Mbps is a good balance
      const command = `"${ffmpegCmd}" -i "${inputPath}" -c:v libx264 -preset ${VIDEO_CONFIG.preset} -crf ${VIDEO_CONFIG.crf} -b:v ${targetBitrateMbps}M -c:a aac -b:a 128k -y "${outputPath}"`;

      console.log(`   Running FFmpeg compression...`);
      execSync(command, { stdio: 'ignore' });

      const compressedStats = fs.statSync(outputPath);
      const compressedSizeMB = compressedStats.size / (1024 * 1024);

      if (compressedStats.size > VIDEO_CONFIG.maxSize) {
        console.warn(
          `   ⚠️  Still too large (${compressedSizeMB.toFixed(2)} MB), trying lower bitrate...`,
        );

        // Retry with lower bitrate
        const lowerBitrate = 3;
        const retryCommand = `"${ffmpegCmd}" -i "${inputPath}" -c:v libx264 -preset ${VIDEO_CONFIG.preset} -crf ${VIDEO_CONFIG.crf + 2} -b:v ${lowerBitrate}M -c:a aac -b:a 96k -y "${outputPath}"`;
        execSync(retryCommand, { stdio: 'ignore' });

        const retryStats = fs.statSync(outputPath);
        const retrySizeMB = retryStats.size / (1024 * 1024);
        console.log(`   ✅ Compressed to: ${retrySizeMB.toFixed(2)} MB`);
      } else {
        console.log(`   ✅ Compressed to: ${compressedSizeMB.toFixed(2)} MB`);
      }

      resolve(true);
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}`);
      resolve(false);
    }
  });
};

// Main compression function
const compressFailedMedia = async (hasFFmpeg) => {
  console.log('🚀 Starting compression of failed media files...');
  console.log('━'.repeat(60));

  let successCount = 0;
  let failureCount = 0;
  let skippedCount = 0;

  for (const relPath of FAILED_FILES) {
    const fullPath = path.join(PROJECT_ROOT, relPath);

    if (!fs.existsSync(fullPath)) {
      console.warn(`\n⚠️  File not found: ${relPath}`);
      failureCount++;
      continue;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const isImage = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext);
    const isVideo = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.flv'].includes(
      ext,
    );

    if (isImage) {
      // For PNG files, convert to JPEG and replace original
      if (ext === '.png') {
        const jpgPath = fullPath.replace(/\.png$/i, '.jpg');
        const success = await compressImage(fullPath, jpgPath);
        if (success) {
          // Remove original PNG and rename JPG back to original name
          fs.unlinkSync(fullPath);
          fs.renameSync(jpgPath, fullPath.replace(/\.png$/i, '.jpg'));
          successCount++;
        } else {
          failureCount++;
        }
      } else {
        // For existing JPEG/WEBP, just compress in place
        const tempPath = fullPath + '.tmp';
        const success = await compressImage(fullPath, tempPath);
        if (success) {
          fs.unlinkSync(fullPath);
          fs.renameSync(tempPath, fullPath);
          successCount++;
        } else {
          if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
          failureCount++;
        }
      }
    } else if (isVideo) {
      if (!hasFFmpeg) {
        console.log(`\n🎬 Skipping video: ${path.basename(fullPath)}`);
        console.log(
          `   ⚠️  FFmpeg not installed. Please install it to compress videos.`,
        );
        console.log(`   Download: https://ffmpeg.org/download.html`);
        skippedCount++;
      } else {
        const tempPath = fullPath + '.tmp.mp4';
        const success = await compressVideo(fullPath, tempPath);
        if (success) {
          fs.unlinkSync(fullPath);
          fs.renameSync(tempPath, fullPath);
          successCount++;
        } else {
          if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
          failureCount++;
        }
      }
    }
  }

  console.log('\n' + '━'.repeat(60));
  console.log('📋 Compression Summary:');
  console.log(`   ✅ Successful: ${successCount}`);
  console.log(`   ❌ Failed: ${failureCount}`);
  console.log(`   ⏭️  Skipped (FFmpeg needed): ${skippedCount}`);
  console.log(`   📦 Total: ${FAILED_FILES.length}`);
  console.log('━'.repeat(60));

  if (successCount > 0) {
    console.log('\n✨ Compression completed! Files are ready for re-upload.');
    console.log('   Run: npm run upload:cloudinary');
  }

  if (skippedCount > 0) {
    console.log('\n📝 To compress videos, install FFmpeg:');
    console.log('   Windows: https://ffmpeg.org/download.html');
    console.log('   macOS: brew install ffmpeg');
    console.log('   Linux: sudo apt install ffmpeg');
    console.log('   Then run this script again.');
  }
};

// Run if sharp is available
const hasFFmpeg = checkTools();
compressFailedMedia(hasFFmpeg).catch((error) => {
  console.error('💥 Fatal error:', error.message);
  process.exit(1);
});
