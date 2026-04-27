import {
  getCloudinaryUrlByFileName,
  getCloudinaryMediaEntries,
} from '@/utils/cloudinary-urls';

export interface PortfolioVideoItem {
  src: string;
  title: string;
  category: string;
}

const getVideoSrc = (fileName: string) => {
  const src = getCloudinaryUrlByFileName(fileName);

  if (!src) {
    console.warn(`Missing Cloudinary video asset: ${fileName}`);
    return '';
  }

  return src;
};

export const featuredVideoSources = {
  sports: getVideoSrc('A6.mp4'),
  bandhavgarh: getVideoSrc('bandhavgarh ad new.mp4'),
  ifpc: getVideoSrc('ifpc promotion.mp4'),
} as const;

const portfolioVideoDefinitions = [
  { fileName: 'A6.mp4', title: 'A6', category: 'Fashion Shoot' },
  { fileName: 'A8.mp4', title: 'A8', category: 'Fashion Shoot' },
  {
    fileName: 'Triksha Fashion.mp4',
    title: 'Triksha Fashion',
    category: 'Fashion Shoot',
  },
  {
    fileName: 'AIU-West zone-Kabbadi tournament.mp4',
    title: 'Aiu West Zone Kabbadi Tournament',
    category: 'Moonstone',
  },
  {
    fileName: 'moonstone_aftermovie.mp4',
    title: 'Moonstone Aftermovie',
    category: 'Moonstone',
  },
  { fileName: 'Ash King.mp4', title: 'Ash King', category: 'Moonstone' },
  { fileName: 'Day 3.mp4', title: 'Day 3', category: 'Moonstone' },
  {
    fileName: 'MS Cultural.mp4',
    title: 'Ms Cultural',
    category: 'Moonstone',
  },
  {
    fileName: 'ifpc promotion.mp4',
    title: 'Ifpc Promotion',
    category: 'Typography',
  },
  {
    fileName: 'tedx date reveal bars.mp4',
    title: 'Tedx Date Reveal Bars',
    category: 'Typography',
  },
  {
    fileName: 'bandhavgarh ad new.mp4',
    title: 'Bandhavgarh Ad New',
    category: 'Wildlife',
  },
  { fileName: 'beauty.mp4', title: 'Beauty', category: 'Wildlife' },
  {
    fileName: 'monsoon 1.mp4',
    title: 'Monsoon 1',
    category: 'Wildlife',
  },
] as const;

export const portfolioVideoItems: PortfolioVideoItem[] =
  portfolioVideoDefinitions
    .map((item) => ({
      src: getVideoSrc(item.fileName),
      title: item.title,
      category: item.category,
    }))
    .filter((item) => item.src);

// Backward compatibility - no-op init function
export const initPortfolioVideos = async (): Promise<void> => {
  // Videos are eagerly loaded, nothing to do
};

// Getter for consistency
export const getPortfolioVideoItems = (): PortfolioVideoItem[] => {
  return portfolioVideoItems;
};
