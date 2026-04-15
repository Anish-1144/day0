// export type RootTabParamList = {
//   Home: undefined;
//   Customize: undefined;
//   SpecialDays: undefined;
//   Settings: undefined;
// };

export type WallpaperTarget = 'home' | 'lock' | 'both';

export type DotState = 'passed' | 'today' | 'remaining' | 'special';

export type GridAlignment = 'top' | 'center' | 'bottom';

export type TextPosition = 'top' | 'center' | 'bottom';

export type SpecialDayType = 'birthday' | 'anniversary' | 'goal' | 'custom';

export type DotShape = 'circle' | 'star' | 'heart';

export interface SpecialDay {
  id: string;
  date: string; // format: "MM/DD"
  label: string;
  type: SpecialDayType;
  color: string;
  shape: DotShape;
  showCountdown: boolean;
}

export interface DotSettings {
  /** Last applied preset from Theme tab, or `custom` after manual color edits. */
  themeId: string;
  passedColor: string;
  todayColor: string;
  remainingColor: string;
  backgroundColor: string;
  backgroundImage: string | null;
  dotSize: number;
  dotSpacing: number;
  columns: number;
  gridAlignment: GridAlignment;
  topOffset: number;
}

export interface TextSettings {
  centerText: string;
  /** When false, the custom top line is hidden on the wallpaper (text can stay in the field). */
  showTopLine: boolean;
  showProgress: boolean;
  fontSize: number;
  textColor: string;
  textPosition: TextPosition;
}

export interface AppSettings {
  dot: DotSettings;
  text: TextSettings;
  specialDays: SpecialDay[];
}

export type RootTabParamList = {
  Home: undefined;
  Customize: undefined;
  SpecialDays: undefined;
  Settings: undefined;
};