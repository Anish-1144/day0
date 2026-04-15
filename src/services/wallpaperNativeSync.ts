import { NativeModules, Platform } from 'react-native';
import type { DotSettings, SpecialDay, TextSettings } from '../types';

const { WallpaperModule } = NativeModules as {
  WallpaperModule?: {
    syncWallpaperConfig: (settingsJson: string, specialDaysJson: string) => Promise<boolean>;
  };
};

export function syncWallpaperPayloadToNative(
  dot: DotSettings,
  text: TextSettings,
  specialDays: SpecialDay[],
): void {
  if (Platform.OS !== 'android' || !WallpaperModule?.syncWallpaperConfig) return;
  const settingsJson = JSON.stringify({ dot, text });
  const specialJson = JSON.stringify(specialDays);
  WallpaperModule.syncWallpaperConfig(settingsJson, specialJson).catch(() => {});
}

export async function syncWallpaperPayloadToNativeAsync(
  dot: DotSettings,
  text: TextSettings,
  specialDays: SpecialDay[],
): Promise<boolean> {
  if (Platform.OS !== 'android' || !WallpaperModule?.syncWallpaperConfig) {
    return false;
  }
  const settingsJson = JSON.stringify({ dot, text });
  const specialJson = JSON.stringify(specialDays);
  return WallpaperModule.syncWallpaperConfig(settingsJson, specialJson);
}
