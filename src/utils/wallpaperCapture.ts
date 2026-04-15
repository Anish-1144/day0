import { Dimensions, PixelRatio } from 'react-native';

/** View-shot output size to match device screen pixels (parity with native WallpaperBitmapGenerator). */
export function getWallpaperCaptureOptions() {
  const { width, height } = Dimensions.get('screen');
  return {
    format: 'png' as const,
    quality: 1,
    result: 'base64' as const,
    width: PixelRatio.getPixelSizeForLayoutSize(width),
    height: PixelRatio.getPixelSizeForLayoutSize(height),
  };
}
