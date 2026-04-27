import cloudinaryUrlMap from '../../cloudinary-urls.json';

export type CloudinaryMediaType = 'image' | 'video';

export interface CloudinaryMediaItem {
  originalName: string;
  originalPath: string;
  cloudinaryPublicId: string;
  cloudinaryUrl: string;
  type: CloudinaryMediaType;
}

type CloudinaryUrlMap = Record<string, string>;

const toPosix = (value: string) => value.replace(/\\/g, '/');

const getExtension = (value: string) => {
  const normalized = toPosix(value);
  const lastDotIndex = normalized.lastIndexOf('.');

  if (lastDotIndex < 0) {
    return '';
  }

  return normalized.slice(lastDotIndex).toLowerCase();
};

const getMediaTypeFromPath = (
  originalPath: string,
): CloudinaryMediaType | null => {
  const ext = getExtension(originalPath);

  if (['.mp4', '.webm', '.mov', '.avi', '.mkv', '.flv'].includes(ext)) {
    return 'video';
  }

  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    return 'image';
  }

  return null;
};

const getOriginalName = (originalPath: string) => {
  const normalized = toPosix(originalPath);
  return normalized.substring(normalized.lastIndexOf('/') + 1);
};

const buildMediaItems = (): CloudinaryMediaItem[] => {
  return Object.entries(cloudinaryUrlMap as CloudinaryUrlMap)
    .map(([originalPath, cloudinaryUrl]) => {
      const normalizedPath = toPosix(originalPath);
      const type = getMediaTypeFromPath(normalizedPath);

      if (!type) {
        return null;
      }

      return {
        originalName: getOriginalName(normalizedPath),
        originalPath: normalizedPath,
        cloudinaryPublicId: normalizedPath.replace(/\.[^.]+$/, ''),
        cloudinaryUrl,
        type,
      } satisfies CloudinaryMediaItem;
    })
    .filter((item): item is CloudinaryMediaItem => item !== null)
    .sort((a, b) => a.originalPath.localeCompare(b.originalPath));
};

export const cloudinaryMediaItems = buildMediaItems();
export const cloudinaryImageItems = cloudinaryMediaItems.filter(
  (item) => item.type === 'image',
);
export const cloudinaryVideoItems = cloudinaryMediaItems.filter(
  (item) => item.type === 'video',
);

const lowerCase = (value: string) => value.toLowerCase();

const cloudinaryByFileName = new Map(
  cloudinaryMediaItems.map((item) => [lowerCase(item.originalName), item]),
);

const cloudinaryByOriginalPath = new Map(
  cloudinaryMediaItems.map((item) => [lowerCase(item.originalPath), item]),
);

const cloudinaryByPublicId = new Map(
  cloudinaryMediaItems.map((item) => [
    lowerCase(item.cloudinaryPublicId),
    item,
  ]),
);

export const getCloudinaryItemByFileName = (fileName: string) =>
  cloudinaryByFileName.get(lowerCase(fileName)) ?? null;

export const getCloudinaryItemByOriginalPath = (originalPath: string) =>
  cloudinaryByOriginalPath.get(lowerCase(originalPath)) ?? null;

export const getCloudinaryItemByPublicId = (publicId: string) =>
  cloudinaryByPublicId.get(lowerCase(publicId)) ?? null;

export const getCloudinaryUrlByFileName = (fileName: string) =>
  getCloudinaryItemByFileName(fileName)?.cloudinaryUrl ?? null;

export const getCloudinaryUrlByOriginalPath = (originalPath: string) =>
  getCloudinaryItemByOriginalPath(originalPath)?.cloudinaryUrl ?? null;

export const getCloudinaryUrlByPublicId = (publicId: string) =>
  getCloudinaryItemByPublicId(publicId)?.cloudinaryUrl ?? null;

export const getCloudinaryMediaEntries = (): Array<{
  originalPath: string;
  cloudinaryUrl: string;
  type: CloudinaryMediaType;
}> =>
  cloudinaryMediaItems.map((item) => ({
    originalPath: item.originalPath,
    cloudinaryUrl: item.cloudinaryUrl,
    type: item.type,
  }));
