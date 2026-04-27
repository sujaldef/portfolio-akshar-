# Cloudinary Upload Guide

Complete guide to upload your portfolio media files to Cloudinary using Node.js.

## Prerequisites

- Node.js 16+ installed
- Cloudinary account (free tier available at https://cloudinary.com)
- Git bash or terminal access

## Setup Instructions

### 1. Install Required Dependencies

```bash
npm install cloudinary dotenv
```

### 2. Get Your Cloudinary Credentials

1. Go to https://cloudinary.com/console
2. Copy your credentials:
   - **Cloud Name**: `dmng0pqkx` (you have this)
   - **API Key**: `889696219266295` (you have this)
   - **API Secret**: Click "Generate API Secret" or use existing one from Security tab
3. Keep your API Secret secure!

### 3. Create `.env` File

Copy the example file and add your credentials:

```bash
# Copy the example
cp .env.cloudinary.example .env
```

Then edit `.env` and add your API Secret:

```env
CLOUDINARY_CLOUD_NAME=dmng0pqkx
CLOUDINARY_API_KEY=889696219266295
CLOUDINARY_API_SECRET=your_actual_api_secret_here
```

**⚠️ IMPORTANT**: Add `.env` to `.gitignore` to prevent committing secrets:

```bash
echo ".env" >> .gitignore
```

### 4. Run the Upload Script

```bash
node scripts/upload-to-cloudinary.js
```

**What it does:**

- ✅ Scans all files in `src/assets` recursively
- ✅ Detects image vs video files automatically
- ✅ Uploads with folder structure preserved (e.g., `portfolio/moonstone/aftermovie/moonstone_aftermovie`)
- ✅ Generates two output files:
  - `cloudinary-upload-results.json` - Detailed upload info
  - `cloudinary-urls.json` - Public ID → URL mapping

**Expected output:**

```
🚀 Starting Cloudinary upload...
📁 Source: D:\...\src\assets
☁️  Cloud: dmng0pqkx
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Found 43 files to upload

📤 Uploading: moonstone_aftermovie.mp4
   Resource type: video
   Public ID: portfolio/moonstone/aftermovie/moonstone_aftermovie
✅ Success: https://res.cloudinary.com/dmng0pqkx/video/upload/v1704067200/...

[continues for all files...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 Upload Summary:
   ✅ Successful: 43
   ❌ Failed: 0
   📦 Total: 43
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Using URLs in Your React App

### Option 1: Direct URL from JSON

```typescript
import cloudinaryUrls from '../cloudinary-urls.json';

const videoUrl = cloudinaryUrls['portfolio/moonstone/aftermovie/moonstone_aftermovie'];

<video src={videoUrl} controls />
```

### Option 2: Use the Helper Function (Recommended)

```typescript
import { getCloudinaryUrl, getOptimizedVideoUrl } from '@/utils/cloudinary-urls';

// Basic URL
const url = getCloudinaryUrl('portfolio/moonstone/aftermovie/moonstone_aftermovie');

// Optimized video URL (auto quality, auto format)
const optimizedUrl = getOptimizedVideoUrl('portfolio/moonstone/aftermovie/moonstone_aftermovie');

// Get video thumbnail
import { getVideoThumbnail } from '@/utils/cloudinary-urls';
const thumbnail = getVideoThumbnail('portfolio/moonstone/aftermovie/moonstone_aftermovie', 400, 225);

<img src={thumbnail} alt="Video preview" />
```

### Option 3: Update Your Video Config

Replace hardcoded paths in `src/config/videoSources.ts`:

```typescript
import { getCloudinaryUrl } from '@/utils/cloudinary-urls';

export const featuredVideoSources = {
  sports: getCloudinaryUrl('portfolio/fashion shoot/down and awake/A6'),
  bandhavgarh: getCloudinaryUrl('portfolio/wildlife/bandhavgarh ad new'),
  ifpc: getCloudinaryUrl('portfolio/typgraphy/ifpc promotion'),
} as const;
```

## Bonus: Video Compression Before Upload

To reduce file sizes before uploading:

### Prerequisites

```bash
# Install FFmpeg
# Windows: Download from https://ffmpeg.org/download.html
# Mac: brew install ffmpeg
# Linux: sudo apt-get install ffmpeg

# Install npm package
npm install --save-dev fluent-ffmpeg
```

### Compress Videos

```bash
node scripts/compress-videos.js
```

**Configuration** (in `scripts/compress-videos.js`):

```javascript
presets: {
  high: {
    bitrate: '2500k',      // High quality
    resolution: '1920x1080',
    crf: 20,               // Quality factor
  },
  medium: {
    bitrate: '1500k',      // Balanced
    resolution: '1280x720',
    crf: 23,
  },
  low: {
    bitrate: '800k',       // Streaming friendly
    resolution: '854x480',
    crf: 26,
  },
},

preset: 'medium',  // Change this to use different quality
```

Output files go to `src/assets-compressed/` (originals untouched).

**Expected savings:**

- Original `moonstone_aftermovie.mp4`: 139.81 MB
- Compressed (medium): ~35 MB (75% reduction)
- Compressed (low): ~15 MB (89% reduction)

## Troubleshooting

### "Missing environment variables"

```
❌ Missing environment variables: CLOUDINARY_API_SECRET
```

**Fix:** Create `.env` file with all three credentials:

```env
CLOUDINARY_CLOUD_NAME=dmng0pqkx
CLOUDINARY_API_KEY=889696219266295
CLOUDINARY_API_SECRET=your_secret
```

### "Assets folder not found"

Make sure you run the script from project root:

```bash
# ✅ Correct
node scripts/upload-to-cloudinary.js

# ❌ Wrong
cd scripts
node upload-to-cloudinary.js
```

### Upload takes too long

The script adds 500ms delay between uploads to avoid rate limiting. For faster uploads (after first successful run):

```javascript
// In scripts/upload-to-cloudinary.js, line ~130
await new Promise((resolve) => setTimeout(resolve, 200)); // Reduce delay
```

### File with spaces in name fails

Already handled! The script properly encodes spaces. Example:

- Local: `Day 3.mp4` → Public ID: `portfolio/moonstone/reels/Day 3`
- URL: `/upload/.../Day%203.mp4`

## Monitoring Uploads

Check your Cloudinary dashboard:

1. Go to https://cloudinary.com/console/media_library
2. Filter by folder: `portfolio`
3. See all uploaded files with statistics

## Next Steps

1. **Update your React component** to use Cloudinary URLs instead of local paths
2. **Example migration**:

```typescript
// Before (local files, causes Vercel issue)
src: '/assets/portfolio data/moonstone/aftermovie/moonstone_aftermovie.mp4';

// After (Cloudinary, works on Vercel)
src: 'https://res.cloudinary.com/dmng0pqkx/video/upload/...';
```

3. **Remove large files from git** (optional but recommended):

```bash
git rm -r --cached src/assets/portfolio\ data/*.mp4
echo "src/assets/portfolio data/" >> .gitignore
git commit -m "Remove large video files from git, now hosted on Cloudinary"
git push
```

## Performance Tips

### Video Optimization URLs

```typescript
// Auto-optimize with Cloudinary transformations
const url =
  'https://res.cloudinary.com/dmng0pqkx/video/upload/q_auto,f_auto/v1.../video.mp4';

// Specific transformation
const url =
  'https://res.cloudinary.com/dmng0pqkx/video/upload/c_fill,w_1280,h_720/v1.../video.mp4';
```

### Responsive Images

```typescript
import { getCloudinaryUrl } from '@/utils/cloudinary-urls';

// Get image with size optimization
const imageUrl = getCloudinaryUrl('portfolio/hero_ak', {
  w: 1200, // width
  h: 630, // height
  c: 'fill', // crop
  q: 'auto', // quality auto
});
```

## Cost Optimization

- **Cloudinary free tier**: 25GB storage, 25GB monthly bandwidth
- **Your current assets**: ~1.4 GB total
- **With compression**: ~350 MB total
- **Status**: Well within free tier! ✅

## Support

- Cloudinary Docs: https://cloudinary.com/documentation
- API Reference: https://cloudinary.com/documentation/image_upload_api
- Support: https://support.cloudinary.com
