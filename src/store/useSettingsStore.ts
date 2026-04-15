import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DotSettings, TextSettings } from '../types';
import { syncWallpaperPayloadToNative } from '../services/wallpaperNativeSync';
import { getThemeById } from '../constants/themes';

const STORAGE_KEY = 'dotyear_settings';

interface SettingsStore {
  dot: DotSettings;
  text: TextSettings;
  isLoaded: boolean;

  // dot setters
  setDotColor: (
    key: keyof Pick<
      DotSettings,
      'passedColor' | 'todayColor' | 'remainingColor' | 'backgroundColor'
    >,
    color: string,
  ) => void;
  setBackgroundImage: (uri: string | null) => void;
  setDotSize: (size: number) => void;
  setDotSpacing: (spacing: number) => void;
  setColumns: (cols: number) => void;
  setGridAlignment: (alignment: DotSettings['gridAlignment']) => void;
  setTopOffset: (offset: number) => void;
  applyThemePreset: (themeId: string) => void;

  // text setters
  setCenterText: (text: string) => void;
  setShowTopLine: (show: boolean) => void;
  setShowProgress: (show: boolean) => void;
  setFontSize: (size: number) => void;
  setTextColor: (color: string) => void;
  setTextPosition: (position: TextSettings['textPosition']) => void;

  // persistence
  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
  resetSettings: () => void;
}

const DEFAULT_DOT: DotSettings = {
  themeId: 'classic',
  passedColor: '#FFFFFF',
  todayColor: '#FFD700',
  remainingColor: '#1A1A1A',
  backgroundColor: '#000000',
  backgroundImage: null,
  dotSize: 4,
  dotSpacing: 20,
  columns: 14,
  gridAlignment: 'center',
  topOffset: 0,
};

const DEFAULT_TEXT: TextSettings = {
  centerText: '',
  showTopLine: true,
  showProgress: true,
  fontSize: 22,
  textColor: '#FFFFFF',
  textPosition: 'top',
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  dot: DEFAULT_DOT,
  text: DEFAULT_TEXT,
  isLoaded: false,

  // --- dot setters ---
  setDotColor: (key, color) => {
    set(s => ({ dot: { ...s.dot, [key]: color, themeId: 'custom' } }));
    get().saveSettings();
  },

  setBackgroundImage: uri => {
    set(s => ({
      dot: { ...s.dot, backgroundImage: uri, themeId: 'custom' },
    }));
    get().saveSettings();
  },

  setDotSize: size => {
    set(s => ({ dot: { ...s.dot, dotSize: size } }));
    get().saveSettings();
  },

  setDotSpacing: spacing => {
    set(s => ({ dot: { ...s.dot, dotSpacing: spacing } }));
    get().saveSettings();
  },

  setColumns: cols => {
    set(s => ({ dot: { ...s.dot, columns: cols } }));
    get().saveSettings();
  },

  setGridAlignment: alignment => {
    set(s => ({ dot: { ...s.dot, gridAlignment: alignment } }));
    get().saveSettings();
  },

  setTopOffset: offset => {
    set(s => ({ dot: { ...s.dot, topOffset: offset } }));
    get().saveSettings();
  },

  applyThemePreset: id => {
    const theme = getThemeById(id);
    if (!theme) return;
    set(s => ({
      dot: {
        ...s.dot,
        themeId: theme.id,
        passedColor: theme.dot.passedColor,
        todayColor: theme.dot.todayColor,
        remainingColor: theme.dot.remainingColor,
        backgroundColor: theme.dot.backgroundColor,
      },
      text: { ...s.text, textColor: theme.text.textColor },
    }));
    get().saveSettings();
  },

  // --- text setters ---
  setCenterText: text => {
    set(s => ({ text: { ...s.text, centerText: text } }));
    get().saveSettings();
  },

  setShowTopLine: show => {
    set(s => ({ text: { ...s.text, showTopLine: show } }));
    get().saveSettings();
  },

  setShowProgress: show => {
    set(s => ({ text: { ...s.text, showProgress: show } }));
    get().saveSettings();
  },

  setFontSize: size => {
    set(s => ({ text: { ...s.text, fontSize: size } }));
    get().saveSettings();
  },

  setTextColor: color => {
    set(s => ({
      text: { ...s.text, textColor: color },
      dot: { ...s.dot, themeId: 'custom' },
    }));
    get().saveSettings();
  },

  setTextPosition: position => {
    set(s => ({ text: { ...s.text, textPosition: position } }));
    get().saveSettings();
  },

  // --- persistence ---
  loadSettings: async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        const saved = JSON.parse(json);
        set({
          dot: { ...DEFAULT_DOT, ...saved.dot },
          text: { ...DEFAULT_TEXT, ...saved.text },
          isLoaded: true,
        });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  saveSettings: async () => {
    try {
      const { dot, text } = get();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ dot, text }));
      const { useSpecialDaysStore } = require('./useSpecialDaysStore') as {
        useSpecialDaysStore: typeof import('./useSpecialDaysStore').useSpecialDaysStore;
      };
      syncWallpaperPayloadToNative(
        dot,
        text,
        useSpecialDaysStore.getState().specialDays,
      );
    } catch {
      // fail silently
    }
  },

  resetSettings: () => {
    set({ dot: DEFAULT_DOT, text: DEFAULT_TEXT });
    get().saveSettings();
  },
}));
