# 🚀 Quick Start: Upload to Cloudinary

## 3-Minute Setup

### Step 1: Install Dependencies

```bash
npm install cloudinary dotenv
```

### Step 2: Create `.env` File

Create a `.env` file in your project root with your Cloudinary credentials:

```env
CLOUDINARY_CLOUD_NAME=dmng0pqkx
CLOUDINARY_API_KEY=889696219266295
CLOUDINARY_API_SECRET=your_api_secret_here
```

**To find your API Secret:**

1. Go to https://cloudinary.com/console/settings/security
2. Click "Generate API Secret" (or use existing)
3. Paste it in the `.env` file

### Step 3: Upload All Files

```bash
npm run upload:cloudinary
```

That's it! ✨

---

## What Happens?

The script will:

1. **Scan** your `src/assets` folder (all subdirectories)
2. **Detect** file types (images vs videos automatically)
3. **Upload** to Cloudinary with folder structure preserved
4. **Generate** two JSON files:
   - `cloudinary-urls.json` - Simple URL mapping
   - `cloudinary-upload-results.json` - Detailed upload info

---

## Using URLs in Your App

### Method 1: Direct Import (Simplest)

```typescript
import urls from '../cloudinary-urls.json';

const videUrl = urls['portfolio/moonstone/aftermovie/moonstone_aftermovie'];

<video src={videoUrl} controls />
```

### Method 2: Helper Function (Recommended)

```typescript
import { getCloudinaryUrl } from '@/utils/cloudinary-urls';

const videoUrl = getCloudinaryUrl('portfolio/moonstone/aftermovie/moonstone_aftermovie');

<video src={videoUrl} controls />
```

### Method 3: Update Your Config

In `src/config/videoSources.ts`:

```typescript
import { getCloudinaryUrl } from '@/utils/cloudinary-urls';

export const featuredVideoSources = {
  sports: getCloudinaryUrl('portfolio/fashion shoot/down and awake/A6'),
  bandhavgarh: getCloudinaryUrl('portfolio/wildlife/bandhavgarh ad new'),
  ifpc: getCloudinaryUrl('portfolio/typgraphy/ifpc promotion'),
} as const;
```

---

## Bonus: Compress Videos First (Optional)

If your videos are too large:

```bash
# Install FFmpeg first (one-time)
# Windows: https://ffmpeg.org/download.html
# Mac: brew install ffmpeg
# Linux: sudo apt-get install ffmpeg

# Then compress
npm run compress:videos
```

This creates optimized versions in `src/assets-compressed/` without modifying originals.

**Expected compression:**

- 139.81 MB → 35 MB (medium quality, 75% smaller)

---

## Troubleshooting

| Problem                         | Solution                                           |
| ------------------------------- | -------------------------------------------------- |
| "Missing environment variables" | Create `.env` file with all 3 credentials          |
| "Assets folder not found"       | Run from project root: `npm run upload:cloudinary` |
| "Upload stuck"                  | Network issue. Check internet and try again        |
| "403 Unauthorized"              | Check API credentials in `.env`                    |

---

## Example Output

```
🚀 Starting Cloudinary upload...
📁 Source: D:\...\src\assets
☁️  Cloud: dmng0pqkx
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Found 43 files to upload

📤 Uploading: moonstone_aftermovie.mp4
   Resource type: video
   Public ID: portfolio/moonstone/aftermovie/moonstone_aftermovie
✅ Success: https://res.cloudinary.com/dmng0pqkx/video/upload/v1704067200/portfolio/moonstone/aftermovie/moonstone_aftermovie.mp4

[continues for all 43 files...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 Upload Summary:
   ✅ Successful: 43
   ❌ Failed: 0
   📦 Total: 43
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💾 Results saved to: cloudinary-upload-results.json
🔗 URL mapping saved to: cloudinary-urls.json

✨ Upload completed!
```

---

## Files Created

| File                              | Purpose                       |
| --------------------------------- | ----------------------------- |
| `scripts/upload-to-cloudinary.js` | Main upload script            |
| `scripts/compress-videos.js`      | Video compression (optional)  |
| `src/utils/cloudinary-urls.ts`    | Helper functions for frontend |
| `CLOUDINARY_SETUP.md`             | Detailed documentation        |
| `.env.cloudinary.example`         | Environment template          |
| `cloudinary-urls.json`            | Generated URL mapping         |
| `cloudinary-upload-results.json`  | Generated detailed results    |

---

## Next: Deploy to Vercel

Once files are on Cloudinary:

1. Update your React components to use Cloudinary URLs
2. Deploy normally: `git push`
3. ✅ Videos will work on Vercel!

---

## Important Security Notes

⚠️ **NEVER commit `.env` to git!**

```bash
# Add to .gitignore
echo ".env" >> .gitignore
```

Your API secret will be exposed if committed!

---

For detailed docs, see `CLOUDINARY_SETUP.md`
