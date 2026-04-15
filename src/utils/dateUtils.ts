import { getDayOfYear, isLeapYear } from 'date-fns';
import { useTestDateStore } from '../store/useTestDateStore';

/** Calendar date used for day-of-year math (real clock, or test override from Home). */
export function getEffectiveDate(): Date {
  return useTestDateStore.getState().getEffectiveDate();
}

export const getDaysInYear = (): number => {
  return isLeapYear(getEffectiveDate()) ? 366 : 365;
};

export const getCurrentDayOfYear = (): number => {
  return getDayOfYear(getEffectiveDate());
};

export const getYearProgress = (): number => {
  return getCurrentDayOfYear() / getDaysInYear();
};
