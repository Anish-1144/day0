import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'dotyear_test_date_v1';

function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const da = Number(m[3]);
  const dt = new Date(y, mo - 1, da, 12, 0, 0, 0);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== mo - 1 ||
    dt.getDate() !== da
  ) {
    return null;
  }
  return dt;
}

interface TestDateStore {
  /** When true, app "today" uses isoDate instead of system clock */
  enabled: boolean;
  /** YYYY-MM-DD */
  isoDate: string;
  isLoaded: boolean;
  load: () => Promise<void>;
  setEnabled: (v: boolean) => Promise<void>;
  setIsoDate: (iso: string) => Promise<void>;
  /** Shift simulated calendar day by delta (for quick testing) */
  addDays: (delta: number) => Promise<void>;
  clear: () => Promise<void>;
  /** Resolved date used by dateUtils (always real Date() when disabled) */
  getEffectiveDate: () => Date;
}

async function persist(state: { enabled: boolean; isoDate: string }) {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ enabled: state.enabled, isoDate: state.isoDate }),
  );
}

export const useTestDateStore = create<TestDateStore>((set, get) => ({
  enabled: false,
  isoDate: todayIso(),
  isLoaded: false,

  getEffectiveDate: () => {
    const { enabled, isoDate } = get();
    if (!enabled) return new Date();
    const d = parseIso(isoDate);
    return d ?? new Date();
  },

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { enabled?: boolean; isoDate?: string };
        const iso = typeof p.isoDate === 'string' ? p.isoDate : todayIso();
        set({
          enabled: Boolean(p.enabled),
          isoDate: parseIso(iso) ? iso : todayIso(),
          isLoaded: true,
        });
      } else {
        set({ isLoaded: true, isoDate: todayIso() });
      }
    } catch {
      set({ isLoaded: true, isoDate: todayIso() });
    }
  },

  setEnabled: async v => {
    const next = v
      ? { enabled: true, isoDate: get().isoDate || todayIso() }
      : { enabled: false, isoDate: get().isoDate };
    set(next);
    await persist({ enabled: next.enabled, isoDate: next.isoDate });
  },

  setIsoDate: async iso => {
    const d = parseIso(iso);
    if (!d) return;
    const normalized = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    set({ isoDate: normalized });
    await persist({ enabled: get().enabled, isoDate: normalized });
  },

  addDays: async delta => {
    const base = get().getEffectiveDate();
    const t = new Date(base);
    t.setDate(t.getDate() + delta);
    const y = t.getFullYear();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const day = String(t.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${day}`;
    set({ enabled: true, isoDate: iso });
    await persist({ enabled: true, isoDate: iso });
  },

  clear: async () => {
    const iso = todayIso();
    set({ enabled: false, isoDate: iso });
    await persist({ enabled: false, isoDate: iso });
  },
}));
