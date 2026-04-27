import {
  cloudinaryImageItems,
  cloudinaryMediaItems,
  cloudinaryVideoItems,
  getCloudinaryItemByFileName as lookupItemByFileName,
  getCloudinaryItemByOriginalPath as lookupItemByOriginalPath,
  getCloudinaryItemByPublicId as lookupItemByPublicId,
  getCloudinaryUrlByFileName as lookupUrlByFileName,
  getCloudinaryUrlByOriginalPath as lookupUrlByOriginalPath,
  getCloudinaryUrlByPublicId as lookupUrlByPublicId,
} from '@/data/cloudinaryMedia';

export const getCloudinaryUrl = (publicId: string) =>
  lookupUrlByPublicId(publicId);

export const getCloudinaryUrlByFileName = (fileName: string) =>
  lookupUrlByFileName(fileName);

export const getCloudinaryUrlByLocalPath = (localPath: string) =>
  lookupUrlByOriginalPath(localPath);

export const getCloudinaryUrlByOriginalPath = (originalPath: string) =>
  lookupUrlByOriginalPath(originalPath);

export const getCloudinaryUrlByPublicId = (publicId: string) =>
  lookupUrlByPublicId(publicId);

export const getCloudinaryMediaEntries = () => cloudinaryMediaItems;

export const getCloudinaryMediaByType = (resourceType: 'image' | 'video') =>
  resourceType === 'image' ? cloudinaryImageItems : cloudinaryVideoItems;

export const getCloudinaryItemByFileName = (fileName: string) =>
  lookupItemByFileName(fileName);

export const getCloudinaryItemByOriginalPath = (originalPath: string) =>
  lookupItemByOriginalPath(originalPath);

export const getCloudinaryItemByPublicId = (publicId: string) =>
  lookupItemByPublicId(publicId);

export const getAllUrls = () =>
  cloudinaryMediaItems.reduce<Record<string, string>>((accumulator, item) => {
    accumulator[item.cloudinaryPublicId] = item.cloudinaryUrl;
    return accumulator;
  }, {});

export default {
  getCloudinaryUrl,
  getCloudinaryUrlByFileName,
  getCloudinaryUrlByLocalPath,
  getCloudinaryUrlByOriginalPath,
  getCloudinaryUrlByPublicId,
  getCloudinaryMediaEntries,
  getCloudinaryMediaByType,
  getCloudinaryItemByFileName,
  getCloudinaryItemByOriginalPath,
  getCloudinaryItemByPublicId,
  getAllUrls,
};
