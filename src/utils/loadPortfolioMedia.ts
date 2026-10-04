
import { getCloudinaryMediaEntries } from '@/data/cloudinaryMedia';

export type PortfolioMediaType = 'photo' | 'video';

export interface PortfolioMediaItem {
  src: string;
  type: PortfolioMediaType;
  category: string;
  title: string;
}

// SINGLE SOURCE OF TRUTH FOR CATEGORIES
const VALID_CATEGORIES = {
  events: 'Events',
  fashion: 'Fashion',
  typography: 'Typography',
  wildlife: 'Wildlife',
  cafe: 'Cafe',
  commercials: 'Commercials',
  travel: 'Travel',
} as const;

/**
 * Extract and normalize category from portfolio data path.
 *
 * Expected path format:
 * "portfolio data/<category>/<subfolders/files>"
 */
const getCategoryFromPath = (filePath: string): string => {
  const normalized = filePath.replace(/\\/g, '/');

  // Match "portfolio data/<category>"
  const match = normalized.match(/portfolio data\/([^/]+)/i);

  if (!match?.[1]) {
    return 'Other';
  }

  const folderName = match[1].toLowerCase().trim();

  return (
    VALID_CATEGORIES[
      folderName as keyof typeof VALID_CATEGORIES
    ] || 'Other'
  );
};

const toTitleCase = (value: string) => {
  return value
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(
      (word) => word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ');
};

const getTitleFromPath = (filePath: string) => {
  const normalized = filePath.replace(/\\/g, '/');

  const fileName = normalized.substring(
    normalized.lastIndexOf('/') + 1,
  );

  return toTitleCase(
    fileName.replace(/\.[^.]+$/, ''),
  );
};

export const loadPortfolioMedia = (): PortfolioMediaItem[] => {
  return getCloudinaryMediaEntries()
    .map((entry) => ({
      src: entry.cloudinaryUrl,

      type:
        entry.type === 'video'
          ? 'video'
          : ('photo' as PortfolioMediaType),

      category: getCategoryFromPath(entry.originalPath),

      title: getTitleFromPath(entry.originalPath),
    }))

    // Only return recognized portfolio categories
    .filter((item) => item.category !== 'Other')

    .sort((a, b) =>
      a.title.localeCompare(b.title),
    );
};
