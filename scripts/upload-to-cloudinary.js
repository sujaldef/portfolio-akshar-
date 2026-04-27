import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Validate environment variables
const validateEnv = () => {
  const required = [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error('❌ Missing environment variables:', missing.join(', '));
    console.error('\nPlease add these to your .env file:');
    missing.forEach((key) => console.error(`  ${key}=<value>`));
    process.exit(1);
  }
};

// Determine resource type based on file extension
const getResourceType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const videoExts = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.flv'];
  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];

  if (videoExts.includes(ext)) return 'video';
  if (imageExts.includes(ext)) return 'image';
  return 'auto'; // Let Cloudinary detect
};

// Generate public_id from file path (preserve folder structure)
const generatePublicId = (filePath, basePath) => {
  const relativePath = path.relative(basePath, filePath);
  const normalized = relativePath.replace(/\\/g, '/'); // Convert Windows paths to forward slash
  const withoutExt = normalized.replace(/\.[^/.]+$/, ''); // Remove extension
  return `portfolio/${withoutExt}`;
};

// Get all files recursively
const getAllFiles = (dirPath) => {
  const files = [];

  const walkDir = (currentPath) => {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else {
        files.push(fullPath);
      }
    }
  };

  walkDir(dirPath);
  return files;
};

// Upload a single file to Cloudinary
const uploadFile = async (filePath, basePath) => {
  try {
    const publicId = generatePublicId(filePath, basePath);
    const resourceType = getResourceType(filePath);
    const fileName = path.basename(filePath);

    console.log(`\n📤 Uploading: ${fileName}`);
    console.log(`   Resource type: ${resourceType}`);
    console.log(`   Public ID: ${publicId}`);

    const result = await cloudinary.uploader.upload(filePath, {
      public_id: publicId,
      resource_type: resourceType,
      overwrite: false, // Prevent duplicate uploads
      unique_filename: true, // Auto-rename if public_id exists
      tags: ['portfolio', 'auto-uploaded'],
      folder: 'portfolio',
    });

    console.log(`✅ Success: ${result.secure_url}`);

    return {
      fileName,
      localPath: filePath,
      publicId: result.public_id,
      url: result.secure_url,
      resourceType: result.resource_type,
      type: result.type,
      uploadedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error(
      `❌ Error uploading ${path.basename(filePath)}:`,
      error.message,
    );
    return null;
  }
};

// Main upload function
const uploadAllFiles = async () => {
  try {
    validateEnv();

    const portfolioDataPath = path.join(PROJECT_ROOT, 'src', 'portfolio data');

    if (!fs.existsSync(portfolioDataPath)) {
      console.error(`❌ Portfolio data folder not found: ${portfolioDataPath}`);
      process.exit(1);
    }

    console.log('🚀 Starting Cloudinary upload...');
    console.log(`📁 Source: ${portfolioDataPath}`);
    console.log(`☁️  Cloud: ${process.env.CLOUDINARY_CLOUD_NAME}`);
    console.log('━'.repeat(60));

    const files = getAllFiles(portfolioDataPath);

    if (files.length === 0) {
      console.warn('⚠️  No files found in portfolio data folder');
      process.exit(0);
    }

    console.log(`\n📊 Found ${files.length} files to upload\n`);

    const results = [];
    let successCount = 0;
    let failureCount = 0;

    for (const file of files) {
      const result = await uploadFile(file, portfolioDataPath);
      if (result) {
        results.push(result);
        successCount++;
      } else {
        failureCount++;
      }

      // Add small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Summary
    console.log('\n' + '━'.repeat(60));
    console.log('📋 Upload Summary:');
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ❌ Failed: ${failureCount}`);
    console.log(`   📦 Total: ${files.length}`);
    console.log('━'.repeat(60));

    // Save results to JSON file
    const resultsFile = path.join(
      PROJECT_ROOT,
      'cloudinary-upload-results.json',
    );
    fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
    console.log(`\n💾 Results saved to: ${resultsFile}`);

    // Generate clean path→URL mapping for frontend (originalPath → cloudinaryUrl)
    const pathMapping = {};
    results.forEach((item) => {
      // Store relative path from portfolio data as key
      const relativePath = path.relative(portfolioDataPath, item.localPath);
      const posixPath = relativePath.replace(/\\/g, '/');
      pathMapping[`portfolio data/${posixPath}`] = item.url;
    });

    const mappingFile = path.join(PROJECT_ROOT, 'cloudinary-urls.json');
    fs.writeFileSync(mappingFile, JSON.stringify(pathMapping, null, 2));
    console.log(`🔗 Path→URL mapping saved to: ${mappingFile}`);

    console.log('\n✨ Upload completed!');
  } catch (error) {
    console.error('💥 Fatal error:', error.message);
    process.exit(1);
  }
};

// Run the upload
uploadAllFiles().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
