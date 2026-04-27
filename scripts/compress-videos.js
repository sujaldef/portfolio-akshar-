import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

/**
 * Optional: Batch compress videos before uploading to Cloudinary
 *
 * Prerequisites:
 * - FFmpeg installed (https://ffmpeg.org/download.html)
 * - Run: npm install --save-dev fluent-ffmpeg
 *
 * Usage:
 * - node scripts/compress-videos.js
 *
 * This script creates compressed versions of your videos in a new folder
 * without modifying originals. You can then upload the compressed versions
 * to save bandwidth and storage costs.
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

// Configuration
const CONFIG = {
  // Input and output paths
  inputDir: path.join(PROJECT_ROOT, 'src/assets'),
  outputDir: path.join(PROJECT_ROOT, 'src/assets-compressed'),

  // Compression presets
  presets: {
    high: {
      bitrate: '2500k',
      resolution: '1920x1080',
      format: 'mp4',
      crf: 20, // Quality (lower = better, 18-28 is typical)
    },
    medium: {
      bitrate: '1500k',
      resolution: '1280x720',
      format: 'mp4',
      crf: 23,
    },
    low: {
      bitrate: '800k',
      resolution: '854x480',
      format: 'mp4',
      crf: 26,
    },
  },

  // Video extensions to compress
  videoExts: ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.flv'],

  // Preset to use (options: 'high', 'medium', 'low')
  preset: 'medium',
};

// Check if FFmpeg is installed
const checkFFmpeg = () => {
  try {
    execSync('ffmpeg -version', { stdio: 'ignore' });
    return true;
  } catch {
    console.error(
      '❌ FFmpeg not found. Please install it from https://ffmpeg.org/download.html',
    );
    process.exit(1);
  }
};

// Get all video files
const getVideoFiles = (dirPath) => {
  const videos = [];

  const walkDir = (currentPath) => {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (
        CONFIG.videoExts.includes(path.extname(entry.name).toLowerCase())
      ) {
        videos.push(fullPath);
      }
    }
  };

  walkDir(dirPath);
  return videos;
};

// Compress a single video
const compressVideo = async (inputPath, outputPath) => {
  return new Promise((resolve, reject) => {
    const fileName = path.basename(inputPath);
    const preset = CONFIG.presets[CONFIG.preset];

    console.log(`\n🎬 Compressing: ${fileName}`);
    console.log(`   Preset: ${CONFIG.preset}`);
    console.log(`   Resolution: ${preset.resolution}`);
    console.log(`   Bitrate: ${preset.bitrate}`);

    const command = `ffmpeg -i "${inputPath}" -c:v libx264 -preset medium -crf ${preset.crf} -vf "scale=${preset.resolution}:force_original_aspect_ratio=decrease:force_divisible_by=2" -c:a aac -b:a 128k -y "${outputPath}" 2>&1`;

    try {
      const output = execSync(command, { encoding: 'utf8' });
      const stats = fs.statSync(outputPath);
      const originalSize = fs.statSync(inputPath).size;
      const newSize = stats.size;
      const reduction = (
        ((originalSize - newSize) / originalSize) *
        100
      ).toFixed(1);

      console.log(`✅ Success!`);
      console.log(`   Original: ${(originalSize / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Compressed: ${(newSize / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Reduction: ${reduction}%`);

      resolve();
    } catch (error) {
      console.error(`❌ Failed to compress:`, error.message);
      reject(error);
    }
  });
};

// Main compression function
const compressAllVideos = async () => {
  checkFFmpeg();

  console.log('🚀 Starting video compression...');
  console.log(`📁 Input: ${CONFIG.inputDir}`);
  console.log(`📁 Output: ${CONFIG.outputDir}`);
  console.log(`⚙️  Preset: ${CONFIG.preset}`);
  console.log('━'.repeat(60));

  // Create output directory
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }

  const videos = getVideoFiles(CONFIG.inputDir);

  if (videos.length === 0) {
    console.warn('⚠️  No videos found to compress');
    process.exit(0);
  }

  console.log(`\n📊 Found ${videos.length} videos\n`);

  let successCount = 0;
  let failureCount = 0;

  for (const videoPath of videos) {
    const relativePath = path.relative(CONFIG.inputDir, videoPath);
    const outputPath = path.join(
      CONFIG.outputDir,
      relativePath.replace(/\.[^.]+$/, '.mp4'),
    );

    // Create output subdirectories
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    try {
      await compressVideo(videoPath, outputPath);
      successCount++;
    } catch {
      failureCount++;
    }
  }

  console.log('\n' + '━'.repeat(60));
  console.log('📋 Compression Summary:');
  console.log(`   ✅ Successful: ${successCount}`);
  console.log(`   ❌ Failed: ${failureCount}`);
  console.log(`   📦 Total: ${videos.length}`);
  console.log('━'.repeat(60));
  console.log(`\n💾 Compressed videos saved to: ${CONFIG.outputDir}`);
  console.log('📤 You can now upload these to Cloudinary');
};

// Run compression
compressAllVideos().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
