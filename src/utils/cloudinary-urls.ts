import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

/**
 * Utility to use Cloudinary URLs in your React components
 * Usage: import { getCloudinaryUrl } from './utils/cloudinary-urls';
 *        const videoUrl = getCloudinaryUrl('portfolio/moonstone/aftermovie/moonstone_aftermovie');
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '../..');

// Cache for URL mappings
let urlCache = null;

// Load URL mappings from JSON file
const loadUrlMapping = () => {
  if (urlCache) return urlCache;

  const mappingFile = path.join(PROJECT_ROOT, 'cloudinary-urls.json');

  if (fs.existsSync(mappingFile)) {
    const content = fs.readFileSync(mappingFile, 'utf8');
    urlCache = JSON.parse(content);
    return urlCache;
  }

  console.warn('⚠️  cloudinary-urls.json not found. Run upload script first.');
  return {};
};

/**
 * Get Cloudinary URL by public_id
 * @param {string} publicId - The public_id from Cloudinary (e.g., 'portfolio/moonstone/aftermovie/moonstone_aftermovie')
 * @param {object} options - Optional Cloudinary URL transformations
 * @returns {string} - The secure URL
 */
export const getCloudinaryUrl = (publicId, options = {}) => {
  const mapping = loadUrlMapping();

  if (!mapping[publicId]) {
    console.warn(`⚠️  No URL found for public_id: ${publicId}`);
    return null;
  }

  let url = mapping[publicId];

  // Support optional URL transformations
  if (Object.keys(options).length > 0) {
    const transformations = Object.entries(options)
      .map(([key, value]) => `${key}_${value}`)
      .join(',');

    url = url.replace('/upload/', `/upload/${transformations}/`);
  }

  return url;
};

/**
 * Get optimized video URL with transformation
 * @param {string} publicId - The public_id
 * @param {object} options - Video optimization options
 * @returns {string} - Optimized URL
 */
export const getOptimizedVideoUrl = (publicId, options = {}) => {
  const defaultOptions = {
    quality: 'auto', // Auto-optimize quality
    fetch_format: 'auto', // Auto-detect best format
    video_sampling: 5000, // Sample every 5 seconds for thumbnails
    ...options,
  };

  return getCloudinaryUrl(publicId, defaultOptions);
};

/**
 * Get video thumbnail URL
 * @param {string} publicId - The public_id
 * @param {number} width - Thumbnail width in pixels
 * @param {number} height - Thumbnail height in pixels
 * @returns {string} - Thumbnail URL
 */
export const getVideoThumbnail = (publicId, width = 400, height = 225) => {
  const mapping = loadUrlMapping();

  if (!mapping[publicId]) {
    return null;
  }

  const baseUrl = mapping[publicId];
  return baseUrl.replace(
    '/upload/',
    `/upload/w_${width},h_${height},c_fill,g_auto/`,
  );
};

/**
 * Get all uploaded URLs (for debugging/reference)
 * @returns {object} - Complete URL mapping
 */
export const getAllUrls = () => {
  return loadUrlMapping();
};

/**
 * Get URLs by resource type
 * @param {string} type - 'image' or 'video'
 * @returns {object} - Filtered URLs
 */
export const getUrlsByType = (type) => {
  const mapping = loadUrlMapping();
  const resultsFile = path.join(PROJECT_ROOT, 'cloudinary-upload-results.json');

  if (!fs.existsSync(resultsFile)) {
    console.warn('⚠️  cloudinary-upload-results.json not found');
    return {};
  }

  const results = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
  const filtered = results.filter((item) => item.resourceType === type);

  const urlsByType = {};
  filtered.forEach((item) => {
    urlsByType[item.publicId] = item.url;
  });

  return urlsByType;
};

export default {
  getCloudinaryUrl,
  getOptimizedVideoUrl,
  getVideoThumbnail,
  getAllUrls,
  getUrlsByType,
};
