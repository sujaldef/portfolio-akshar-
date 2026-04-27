import { portfolioVideoItems } from '@/config/videoSources';

export type PortfolioMediaType = 'photo' | 'video';

export interface PortfolioMediaItem {
  src: string;
  type: PortfolioMediaType;
  category: string;
  title: string;
}

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

const toTitleCase = (value: string) => {
  const normalized = value.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();

  if (!normalized) return 'Untitled';

  return normalized
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getExtension = (filePath: string) => {
  const cleanPath = filePath.split('?')[0];
  const extension = cleanPath.slice(cleanPath.lastIndexOf('.') + 1);
  return extension.toLowerCase();
};

const getTypeFromPath = (filePath: string): PortfolioMediaType | null => {
  const ext = getExtension(filePath);

  if (IMAGE_EXTENSIONS.has(ext)) return 'photo';

  return null;
};

const getCategoryFromPath = (filePath: string) => {
  const normalizedPath = filePath.replace(/\\/g, '/');
  const match = normalizedPath.match(/portfolio data\/([^/]+)/i);

  if (!match?.[1]) {
    return 'Uncategorized';
  }

  return toTitleCase(match[1]);
};

const getTitleFromPath = (filePath: string) => {
  const normalizedPath = filePath.replace(/\\/g, '/');
  const fileName = normalizedPath.substring(
    normalizedPath.lastIndexOf('/') + 1,
  );
  const titleWithoutExt = fileName.replace(/\.[^.]+$/, '');
  return toTitleCase(titleWithoutExt);
};

export const loadPortfolioMedia = (): PortfolioMediaItem[] => {
  const mediaModules = import.meta.glob<string>(
    '../assets/portfolio data/**/*.{jpg,jpeg,png,webp}',
    {
      eager: true,
      import: 'default',
    },
  );

  const imageItems = Object.entries(mediaModules)
    .map(([filePath, src]) => {
      const type = getTypeFromPath(filePath);
      if (!type) return null;

      return {
        src,
        type,
        category: getCategoryFromPath(filePath),
        title: getTitleFromPath(filePath),
      } satisfies PortfolioMediaItem;
    })
    .filter((item): item is PortfolioMediaItem => Boolean(item));

  const videoItems: PortfolioMediaItem[] = portfolioVideoItems.map((item) => ({
    src: item.src,
    type: 'video',
    category: item.category,
    title: item.title,
  }));

  const mediaItems = [...imageItems, ...videoItems];

  return mediaItems.sort((a, b) => a.title.localeCompare(b.title));
};
