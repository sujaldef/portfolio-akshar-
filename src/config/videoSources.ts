export interface PortfolioVideoItem {
  src: string;
  title: string;
  category: string;
}

const videoModules = import.meta.glob<{ default: string }>(
  '../assets/portfolio data/**/*.mp4',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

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

const portfolioVideoDefinitions = [
  {
    filePath: '../assets/portfolio data/fashion shoot/down and awake/A6.mp4',
    title: 'A6',
    category: 'Fashion Shoot',
  },
  {
    filePath: '../assets/portfolio data/fashion shoot/down and awake/A8.mp4',
    title: 'A8',
    category: 'Fashion Shoot',
  },
  {
    filePath:
      '../assets/portfolio data/fashion shoot/triksha/Triksha Fashion.mp4',
    title: 'Triksha Fashion',
    category: 'Fashion Shoot',
  },
  {
    filePath:
      '../assets/portfolio data/moonstone/aftermovie/AIU-West zone-Kabbadi tournament.mp4',
    title: 'Aiu West Zone Kabbadi Tournament',
    category: 'Moonstone',
  },
  {
    filePath:
      '../assets/portfolio data/moonstone/aftermovie/moonstone_aftermovie.mp4', 
    title: 'Moonstone Aftermovie',
    category: 'Moonstone',
  },
  {
    filePath: '../assets/portfolio data/moonstone/reels/Ash King.mp4',
    title: 'Ash King',
    category: 'Moonstone',
  },
  {
    filePath: '../assets/portfolio data/moonstone/reels/Day 3.mp4',
    title: 'Day 3',
    category: 'Moonstone',
  },
  {
    filePath: '../assets/portfolio data/moonstone/reels/MS Cultural.mp4',
    title: 'Ms Cultural',
    category: 'Moonstone',
  },
  {
    filePath: '../assets/portfolio data/typgraphy/ifpc promotion.mp4',
    title: 'Ifpc Promotion',
    category: 'Typgraphy',
  },
  {
    filePath: '../assets/portfolio data/typgraphy/tedx date reveal bars.mp4',
    title: 'Tedx Date Reveal Bars',
    category: 'Typgraphy',
  },
  {
    filePath: '../assets/portfolio data/wildlife/bandhavgarh ad new.mp4',
    title: 'Bandhavgarh Ad New',
    category: 'Wildlife',
  },
  {
    filePath: '../assets/portfolio data/wildlife/beauty.mp4',
    title: 'Beauty',
    category: 'Wildlife',
  },
  {
    filePath: '../assets/portfolio data/wildlife/monsoon 1.mp4',
    title: 'Monsoon 1',
    category: 'Wildlife',
  },
] as const;

export const portfolioVideoItems: PortfolioVideoItem[] =
  portfolioVideoDefinitions
    .map((item) => ({
      src: getVideoSrc(item.filePath),
      title: item.title,
      category: item.category,
    }))
    .filter((item) => item.src); // Filter out failed loads

// Backward compatibility - no-op init function
export const initPortfolioVideos = async (): Promise<void> => {
  // Videos are eagerly loaded, nothing to do
};

// Getter for consistency
export const getPortfolioVideoItems = (): PortfolioVideoItem[] => {
  return portfolioVideoItems;
};
