import RNFS from 'react-native-fs';
import { Share } from 'react-native';
import { setWallpaper, WallpaperTarget } from '../services/wallpaperService';

/**
 * Save a base64 PNG to the device Pictures folder and trigger media scan.
 */
export const saveToGallery = async (base64: string): Promise<string> => {
  const fileName = `dotyear_${Date.now()}.png`;
  // DownloadDirectoryPath is visible in gallery without needing a media scanner
  const filePath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
  await RNFS.writeFile(filePath, base64, 'base64');
  return filePath;
};

/**
 * Share a base64 PNG via the native share sheet.
 */
export const shareImage = async (base64: string): Promise<void> => {
  const filePath = `${RNFS.CachesDirectoryPath}/dotyear_share.png`;
  await RNFS.writeFile(filePath, base64, 'base64');
  await Share.share({ message: `file://${filePath}` });
};

/**
 * Set the device wallpaper from a base64 PNG.
 */
export const applyWallpaper = async (
  base64: string,
  target: WallpaperTarget,
): Promise<void> => {
  await setWallpaper(base64, target);
};
