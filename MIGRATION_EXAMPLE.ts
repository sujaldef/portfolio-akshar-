/**
 * EXAMPLE: How to migrate from local assets to Cloudinary URLs
 *
 * This file shows before/after examples for your video configuration.
 * After uploading to Cloudinary, update your src/config/videoSources.ts
 */

// ============================================
// BEFORE (Local files - causes Vercel issue)
// ============================================

/*
import { portfolioVideoItems } from '@/config/videoSources';

const videoModules = import.meta.glob<string>(
  '../assets/portfolio data/**\/*.mp4',
  {
    eager: true,
    import: 'default',
  },
);

const getVideoSrc = (filePath: string) => {
  const src = videoModules[filePath];
  if (!src) {
    console.warn(`Missing portfolio video asset: ${filePath}`);
    return '';
  }
  return src;
};

export const featuredVideoSources = {
  sports: getVideoSrc(
    '../assets/portfolio data/fashion shoot/down and awake/A6.mp4',
  ),
  bandhavgarh: getVideoSrc(
    '../assets/portfolio data/wildlife/bandhavgarh ad new.mp4',
  ),
  ifpc: getVideoSrc('../assets/portfolio data/typgraphy/ifpc promotion.mp4'),
} as const;

// Problems with this approach:
// ❌ Vite bundles large video files into dist/
// ❌ Git LFS pointers uploaded to Vercel instead of actual files
// ❌ Videos fail to load on production
// ❌ Large bandwidth usage
*/

// ============================================
// AFTER (Cloudinary URLs - works everywhere)
// ============================================

const CLOUDINARY_CLOUD_NAME = 'dmng0pqkx';

const getCloudinaryUrl = (publicId: string) => {
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/video/upload/${publicId}.mp4`;
};

const getVideoThumbnail = (
  publicId: string,
  width: number = 400,
  height: number = 225,
) => {
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/video/upload/w_${width},h_${height},c_fill,g_auto/${publicId}.jpg`;
};

export interface PortfolioVideoItem {
  src: string;
  title: string;
  category: string;
}

export const featuredVideoSources = {
  sports: getCloudinaryUrl('portfolio/fashion shoot/down and awake/A6'),
  bandhavgarh: getCloudinaryUrl('portfolio/wildlife/bandhavgarh ad new'),
  ifpc: getCloudinaryUrl('portfolio/typgraphy/ifpc promotion'),
} as const;

// Alternative: Using full URLs directly
export const featuredVideoSourcesDirect = {
  sports:
    'https://res.cloudinary.com/dmng0pqkx/video/upload/v1704067200/portfolio/fashion%20shoot/down%20and%20awake/A6.mp4',
  bandhavgarh:
    'https://res.cloudinary.com/dmng0pqkx/video/upload/v1704067200/portfolio/wildlife/bandhavgarh%20ad%20new.mp4',
  ifpc: 'https://res.cloudinary.com/dmng0pqkx/video/upload/v1704067200/portfolio/typgraphy/ifpc%20promotion.mp4',
} as const;

const portfolioVideoDefinitions = [
  {
    title: 'A6',
    category: 'Fashion Shoot',
    publicId: 'portfolio/fashion shoot/down and awake/A6',
  },
  {
    title: 'A8',
    category: 'Fashion Shoot',
    publicId: 'portfolio/fashion shoot/down and awake/A8',
  },
  {
    title: 'Triksha Fashion',
    category: 'Fashion Shoot',
    publicId: 'portfolio/fashion shoot/triksha/Triksha Fashion',
  },
  {
    title: 'Aiu West Zone Kabbadi Tournament',
    category: 'Moonstone',
    publicId: 'portfolio/moonstone/aftermovie/AIU-West zone-Kabbadi tournament',
  },
  {
    title: 'Moonstone Aftermovie',
    category: 'Moonstone',
    publicId: 'portfolio/moonstone/aftermovie/moonstone_aftermovie',
  },
  {
    title: 'Ash King',
    category: 'Moonstone',
    publicId: 'portfolio/moonstone/reels/Ash King',
  },
  {
    title: 'Day 3',
    category: 'Moonstone',
    publicId: 'portfolio/moonstone/reels/Day 3',
  },
  {
    title: 'Ms Cultural',
    category: 'Moonstone',
    publicId: 'portfolio/moonstone/reels/MS Cultural',
  },
  {
    title: 'Ifpc Promotion',
    category: 'Typgraphy',
    publicId: 'portfolio/typgraphy/ifpc promotion',
  },
  {
    title: 'Tedx Date Reveal Bars',
    category: 'Typgraphy',
    publicId: 'portfolio/typgraphy/tedx date reveal bars',
  },
  {
    title: 'Bandhavgarh Ad New',
    category: 'Wildlife',
    publicId: 'portfolio/wildlife/bandhavgarh ad new',
  },
  {
    title: 'Beauty',
    category: 'Wildlife',
    publicId: 'portfolio/wildlife/beauty',
  },
  {
    title: 'Monsoon 1',
    category: 'Wildlife',
    publicId: 'portfolio/wildlife/monsoon 1',
  },
] as const;

export const portfolioVideoItems: PortfolioVideoItem[] =
  portfolioVideoDefinitions.map((item) => ({
    src: getCloudinaryUrl(item.publicId),
    title: item.title,
    category: item.category,
  }));

// Benefits of this approach:
// ✅ CDN delivery - fast globally
// ✅ Automatic optimization
// ✅ Works on Vercel without Git LFS
// ✅ Small bundle size (no video bundling)
// ✅ Easy to update - just change publicId
// ✅ Built-in transformations available

// ============================================
// USAGE IN COMPONENTS
// ============================================

/*
// In your React component:
import { portfolioVideoItems } from '@/config/videoSources';

export const VideoCard = ({ item }: { item: PortfolioVideoItem }) => {
  const publicId = item.src.replace(/^.*\/upload\//, '').replace(/\.[^.]+$/, '');
  const thumbnail = getVideoThumbnail(publicId, 400, 225);

  return (
    <div>
      <img src={thumbnail} alt={item.title} />
      <video
        src={item.src}
        controls
        poster={thumbnail}
        onMouseEnter={(e) => e.currentTarget.play()}
        onMouseLeave={(e) => e.currentTarget.pause()}
      />
    </div>
  );
};
*/

// ============================================
// OPTIONAL: Advanced Transformations
// ============================================

export const getOptimizedVideoUrl = (publicId: string) => {
  // Cloudinary transformations can be added to URL
  return `https://res.cloudinary.com/dmng0pqkx/video/upload/q_auto,f_auto/${publicId}.mp4`;
};

export const getResponsiveImageUrl = (
  publicId: string,
  width: number = 1200,
  height: number = 630,
) => {
  return `https://res.cloudinary.com/dmng0pqkx/image/upload/w_${width},h_${height},c_fill,g_auto/${publicId}`;
};

// ============================================
// MIGRATION CHECKLIST
// ============================================

/*
☐ 1. Run: npm install cloudinary dotenv
☐ 2. Create .env file with Cloudinary credentials
☐ 3. Run: npm run upload:cloudinary
☐ 4. Wait for upload to complete
☐ 5. Update this file (videoSources.ts) with Cloudinary URLs
☐ 6. Test locally with: npm run dev
☐ 7. Update other components using local video paths
☐ 8. Test all video playback
☐ 9. Commit and push to git
☐ 10. Deploy to Vercel
☐ 11. Verify videos work on production

Total time: ~30 minutes
*/
