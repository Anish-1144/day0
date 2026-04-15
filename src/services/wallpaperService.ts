import { NativeModules, Platform } from 'react-native';

export type WallpaperTarget = 'home' | 'lock' | 'both';

type WallpaperNative = {
  setWallpaper: (base64Image: string, target: string) => Promise<string>;
  isLockScreenSupported: () => Promise<boolean>;
  syncWallpaperConfig: (settingsJson: string, specialDaysJson: string) => Promise<boolean>;
  setMidnightAutoWallpaper: (enabled: boolean, target: string) => Promise<boolean>;
  getMidnightAutoWallpaper: () => Promise<{ enabled: boolean; target: string }>;
  canScheduleExactAlarms: () => Promise<boolean>;
  openExactAlarmSettings: () => Promise<boolean>;
  scheduleLockScreenTestInOneMinute: () => Promise<boolean>;
  cancelLockScreenTestAlarm: () => Promise<boolean>;
  applyLockWallpaperFromSavedSettings: () => Promise<boolean>;
};

const WallpaperModule = NativeModules.WallpaperModule as WallpaperNative | undefined;

export const setWallpaper = async (
  base64Image: string,
  target: WallpaperTarget = 'lock',
): Promise<string> => {
  if (Platform.OS !== 'android' || !WallpaperModule) {
    throw new Error('Only supported on Android');
  }
  return WallpaperModule.setWallpaper(base64Image, target);
};

export const isLockScreenSupported = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !WallpaperModule) return false;
  return WallpaperModule.isLockScreenSupported();
};

export const setMidnightAutoWallpaper = async (
  enabled: boolean,
  target: WallpaperTarget,
): Promise<boolean> => {
  if (Platform.OS !== 'android' || !WallpaperModule) return false;
  return WallpaperModule.setMidnightAutoWallpaper(enabled, target);
};

export const getMidnightAutoWallpaper = async (): Promise<{
  enabled: boolean;
  target: WallpaperTarget;
}> => {
  if (Platform.OS !== 'android' || !WallpaperModule) {
    return { enabled: false, target: 'lock' };
  }
  const r = await WallpaperModule.getMidnightAutoWallpaper();
  const t = r.target === 'home' || r.target === 'both' ? r.target : 'lock';
  return { enabled: !!r.enabled, target: t };
};

export const canScheduleExactAlarms = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !WallpaperModule) return true;
  return WallpaperModule.canScheduleExactAlarms();
};

export const openExactAlarmSettings = async (): Promise<void> => {
  if (Platform.OS !== 'android' || !WallpaperModule) return;
  await WallpaperModule.openExactAlarmSettings();
};

/** Schedules native exact alarm in ~1 min — same path as midnight; app can be closed. */
export const scheduleLockScreenTestInOneMinute = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !WallpaperModule) return false;
  return WallpaperModule.scheduleLockScreenTestInOneMinute();
};

export const cancelLockScreenTestAlarm = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !WallpaperModule) return false;
  return WallpaperModule.cancelLockScreenTestAlarm();
};

/** Native bitmap from prefs — real device date (matches midnight test receiver). */
export const applyLockWallpaperFromSavedSettings = async (): Promise<boolean> => {
  if (Platform.OS !== 'android' || !WallpaperModule?.applyLockWallpaperFromSavedSettings) {
    return false;
  }
  return WallpaperModule.applyLockWallpaperFromSavedSettings();
};
