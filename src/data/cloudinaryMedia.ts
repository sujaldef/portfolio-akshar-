import baseUploadResults from '../../cloudinary-upload-results.json';
import retryUploadResults from '../../cloudinary-retry-results.json';

export type CloudinaryMediaType = 'image' | 'video';

export interface CloudinaryMediaItem {
  originalName: string;
  originalPath: string;
  cloudinaryPublicId: string;
  cloudinaryUrl: string;
  type: CloudinaryMediaType;
}

interface CloudinaryUploadRecord {
  fileName?: string;
  localPath?: string;
  publicId: string;
  url: string;
  resourceType?: string;
}

const toPosix = (value: string) => value.replace(/\\/g, '/');

const toOriginalPath = (localPath?: string) => {
  if (!localPath) return '';

  const normalized = toPosix(localPath);
  const marker = '/src/portfolio data/';
  const markerIndex = normalized.toLowerCase().indexOf(marker);

  if (markerIndex < 0) {
    return '';
  }

  return normalized.slice(markerIndex + 1);
};

const toMediaType = (value?: string): CloudinaryMediaType | null => {
  if (value === 'image' || value === 'video') {
    return value;
  }

  return null;
};

const buildMediaItems = (): CloudinaryMediaItem[] => {
  const uploads = [
    ...(baseUploadResults as CloudinaryUploadRecord[]),
    ...(retryUploadResults as CloudinaryUploadRecord[]),
  ];

  const seen = new Set<string>();

  return uploads.reduce<CloudinaryMediaItem[]>((items, upload) => {
    const type = toMediaType(upload.resourceType);

    if (!type) {
      return items;
    }

    const originalPath = toOriginalPath(upload.localPath);

    if (!originalPath) {
      return items;
    }

    const dedupeKey = `${upload.publicId}|${type}`;

    if (seen.has(dedupeKey)) {
      return items;
    }

    seen.add(dedupeKey);
    items.push({
      originalName: upload.fileName ?? originalPath.split('/').pop() ?? '',
      originalPath,
      cloudinaryPublicId: upload.publicId,
      cloudinaryUrl: upload.url,
      type,
    });

    return items;
  }, []);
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

// 🔥 SINGLE SOURCE OF TRUTH: Get all media entries for loadPortfolioMedia
export const getCloudinaryMediaEntries = (): Array<{
  originalPath: string;
  cloudinaryUrl: string;
  type: CloudinaryMediaType;
}> => {
  return cloudinaryMediaItems.map((item) => ({
    originalPath: item.originalPath,
    cloudinaryUrl: item.cloudinaryUrl,
    type: item.type,
  }));
};
