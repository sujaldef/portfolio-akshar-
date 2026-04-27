import { getCloudinaryMediaEntries } from '@/utils/cloudinary-urls';

export type PortfolioMediaType = 'photo' | 'video';

export interface PortfolioMediaItem {
  src: string;
  type: PortfolioMediaType;
  category: string;
  title: string;
}

const toTitleCase = (value: string) => {
  const normalized = value.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();

  if (!normalized) return 'Untitled';

  return normalized
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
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
  const mediaItems = getCloudinaryMediaEntries()
    .filter((entry) =>
      entry.originalPath.toLowerCase().includes('portfolio data/'),
    )
    .map((entry) => {
      const type = entry.type === 'video' ? 'video' : 'photo';

      return {
        src: entry.cloudinaryUrl,
        type,
        category: getCategoryFromPath(entry.originalPath),
        title: getTitleFromPath(entry.originalPath),
      } satisfies PortfolioMediaItem;
    })
    .filter((item): item is PortfolioMediaItem => Boolean(item))
    .sort((a, b) => a.title.localeCompare(b.title));

  return mediaItems;
};
