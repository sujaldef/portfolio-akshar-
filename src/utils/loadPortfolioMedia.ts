import { getCloudinaryMediaEntries } from '@/data/cloudinaryMedia';

export type PortfolioMediaType = 'photo' | 'video';

export interface PortfolioMediaItem {
  src: string;
  type: PortfolioMediaType;
  category: string;
  title: string;
}

// 🔥 SINGLE SOURCE OF TRUTH FOR CATEGORIES
const VALID_CATEGORIES = {
  events: 'Events',
  fashion: 'Fashion',
  typography: 'Typography',
  wildlife: 'Wildlife',
  cafe: 'Cafe',
} as const;

/**
 * Extract and normalize category from portfolio data path
 * Path format: "portfolio data/<category>/<subfolders/files>"
 */
const getCategoryFromPath = (filePath: string): string => {
  const normalized = filePath.replace(/\\/g, '/');

  // Match "portfolio data/<category>"
  const match = normalized.match(/portfolio data\/([^/]+)/i);

  if (!match?.[1]) {
    return 'Other';
  }

  const folderName = match[1].toLowerCase();

  // Return normalized category name or 'Other'
  return (
    VALID_CATEGORIES[folderName as keyof typeof VALID_CATEGORIES] || 'Other'
  );
};

const toTitleCase = (value: string) => {
  return value
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getTitleFromPath = (filePath: string) => {
  const normalized = filePath.replace(/\\/g, '/');
  const fileName = normalized.substring(normalized.lastIndexOf('/') + 1);

  return toTitleCase(fileName.replace(/\.[^.]+$/, ''));
};

export const loadPortfolioMedia = (): PortfolioMediaItem[] => {
  return (
    getCloudinaryMediaEntries()
      .map((entry) => ({
        src: entry.cloudinaryUrl,
        type:
          entry.type === 'video' ? 'video' : ('photo' as PortfolioMediaType),
        category: getCategoryFromPath(entry.originalPath),
        title: getTitleFromPath(entry.originalPath),
      }))
      // 🚫 Filter out 'Other' - only return valid categories
      .filter((item) => item.category !== 'Other')
      .sort((a, b) => a.title.localeCompare(b.title))
  );
};
