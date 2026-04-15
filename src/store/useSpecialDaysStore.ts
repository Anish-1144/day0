import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SpecialDay } from '../types';
import { syncWallpaperPayloadToNative } from '../services/wallpaperNativeSync';
import { useSettingsStore } from './useSettingsStore';

const STORAGE_KEY = 'dotyear_special_days';

interface SpecialDaysStore {
  specialDays: SpecialDay[];
  isLoaded: boolean;

  addSpecialDay: (day: SpecialDay) => void;
  updateSpecialDay: (id: string, updates: Partial<SpecialDay>) => void;
  removeSpecialDay: (id: string) => void;
  loadSpecialDays: () => Promise<void>;
  saveSpecialDays: () => Promise<void>;
}

export const useSpecialDaysStore = create<SpecialDaysStore>((set, get) => ({
  specialDays: [],
  isLoaded: false,

  addSpecialDay: day => {
    set(s => ({ specialDays: [...s.specialDays, day] }));
    get().saveSpecialDays();
  },

  updateSpecialDay: (id, updates) => {
    set(s => ({
      specialDays: s.specialDays.map(d =>
        d.id === id ? { ...d, ...updates } : d,
      ),
    }));
    get().saveSpecialDays();
  },

  removeSpecialDay: id => {
    set(s => ({
      specialDays: s.specialDays.filter(d => d.id !== id),
    }));
    get().saveSpecialDays();
  },

  loadSpecialDays: async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        set({ specialDays: JSON.parse(json), isLoaded: true });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  saveSpecialDays: async () => {
    try {
      const list = get().specialDays;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      const { dot, text } = useSettingsStore.getState();
      syncWallpaperPayloadToNative(dot, text, list);
    } catch {
      // fail silently
    }
  },
}));
