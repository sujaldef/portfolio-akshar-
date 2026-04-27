import cloudinaryUrlMap from '../../cloudinary-urls.json';
import cloudinaryUploadResults from '../../cloudinary-upload-results.json';
import cloudinaryRetryResults from '../../cloudinary-retry-results.json';

type CloudinaryUrlMap = Record<string, string>;

export interface CloudinaryUploadResult {
  fileName?: string;
  localPath?: string;
  publicId: string;
  url: string;
  resourceType?: string;
  type?: string;
  uploadedAt?: string;
}

const urlMap = cloudinaryUrlMap as CloudinaryUrlMap;
const baseResults = cloudinaryUploadResults as CloudinaryUploadResult[];
const retryResults = cloudinaryRetryResults as CloudinaryUploadResult[];

const normalizePath = (value: string) => value.replace(/\\/g, '/').toLowerCase();

const mergedResults = [...baseResults, ...retryResults].reduce<
  CloudinaryUploadResult[]
>((accumulator, item) => {
  const duplicate = accumulator.find(
    (existing) => normalizePath(existing.localPath ?? '') === normalizePath(item.localPath ?? ''),
  );

  if (!duplicate) {
    accumulator.push(item);
  }

  return accumulator;
}, []);

export const getCloudinaryUrl = (publicId: string) => {
  return urlMap[publicId] ?? null;
};

export const getCloudinaryUrlByFileName = (fileName: string) => {
  const entry = mergedResults.find((item) => item.fileName === fileName);
  return entry?.url ?? null;
};

export const getCloudinaryUrlByLocalPath = (localPath: string) => {
  const normalizedLocalPath = normalizePath(localPath);
  const entry = mergedResults.find(
    (item) => normalizePath(item.localPath ?? '') === normalizedLocalPath,
  );

  return entry?.url ?? null;
};

export const getCloudinaryMediaEntries = () => mergedResults;

export const getCloudinaryMediaByType = (resourceType: 'image' | 'video') =>
  mergedResults.filter((item) => item.resourceType === resourceType);

export const getAllUrls = () => urlMap;

export default {
  getCloudinaryUrl,
  getCloudinaryUrlByFileName,
  getCloudinaryUrlByLocalPath,
  getCloudinaryMediaEntries,
  getCloudinaryMediaByType,
  getAllUrls,
};
