import { useMemo } from 'react';
import {
  getCurrentDayOfYear,
  getDaysInYear,
  getEffectiveDate,
} from '../utils/dateUtils';
import { useSpecialDaysStore } from '../store/useSpecialDaysStore';
import { useTestDateStore } from '../store/useTestDateStore';

export type DotState = 'passed' | 'today' | 'remaining' | 'special';

export interface Dot {
  index: number;
  day: number;
  state: DotState;
  specialColor?: string;
  specialLabel?: string;
}

/**
 * Converts "MM/DD" string to day-of-year number (1-based, non-leap year safe).
 */
function dateToDayOfYear(dateStr: string): number {
  const [month, day] = dateStr.split('/').map(Number);
  const y = getEffectiveDate().getFullYear();
  const d = new Date(y, month - 1, day);
  const start = new Date(y, 0, 0);
  const diff = d.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

export const useDots = () => {
  const dateProbe = useTestDateStore(
    s => `${s.enabled}:${s.isoDate}`,
  );
  const totalDays = getDaysInYear();
  const currentDay = getCurrentDayOfYear();
  const { specialDays } = useSpecialDaysStore();

  // Build map: dayOfYear -> special day info
  const specialDayMap = useMemo(() => {
    const map = new Map<number, { color: string; label: string }>();
    specialDays.forEach(sd => {
      const d = dateToDayOfYear(sd.date);
      if (d >= 1 && d <= totalDays) {
        map.set(d, { color: sd.color, label: sd.label });
      }
    });
    return map;
  }, [specialDays, totalDays, dateProbe]);

  const dots: Dot[] = useMemo(() => {
    return Array.from({ length: totalDays }, (_, i) => {
      const day = i + 1;
      const special = specialDayMap.get(day);
      let state: DotState;

      if (day === currentDay) {
        state = 'today';
      } else if (special) {
        state = 'special';
      } else if (day < currentDay) {
        state = 'passed';
      } else {
        state = 'remaining';
      }

      return {
        index: i,
        day,
        state,
        specialColor: special?.color,
        specialLabel: special?.label,
      };
    });
  }, [totalDays, currentDay, specialDayMap, dateProbe]);

  return { dots, totalDays, currentDay };
};
