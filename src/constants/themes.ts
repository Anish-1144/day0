import { DotSettings, TextSettings } from '../types';

export type CalendarThemeId =
  | 'classic'
  | 'pacman'
  | 'midnight_blue'
  | 'forest'
  | 'rose'
  | 'amber'
  | 'mono_light'
  | 'custom';

export interface CalendarTheme {
  id: Exclude<CalendarThemeId, 'custom'>;
  name: string;
  /** Short flavor text for the picker card */
  tagline: string;
  emoji: string;
  dot: Pick<
    DotSettings,
    'passedColor' | 'todayColor' | 'remainingColor' | 'backgroundColor'
  >;
  text: Pick<TextSettings, 'textColor'>;
}

/** Preset looks for the dot calendar (wallpaper + app preview). */
export const CALENDAR_THEMES: CalendarTheme[] = [
  {
    id: 'pacman',
    name: 'Pac-Man',
    tagline: 'Arcade pellets, maze blue, yellow “today”',
    emoji: '👾',
    dot: {
      backgroundColor: '#000000',
      remainingColor: '#1C1C8C',
      passedColor: '#FFF9C4',
      todayColor: '#FFEB3B',
    },
    text: { textColor: '#FFEB3B' },
  },
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'White / gold / dark grey',
    emoji: '⬤',
    dot: {
      passedColor: '#FFFFFF',
      todayColor: '#FFD700',
      remainingColor: '#1A1A1A',
      backgroundColor: '#000000',
    },
    text: { textColor: '#FFFFFF' },
  },
  {
    id: 'midnight_blue',
    name: 'Midnight Blue',
    tagline: 'Cool blues and cyan',
    emoji: '🌙',
    dot: {
      passedColor: '#6CB4FF',
      todayColor: '#00CFFF',
      remainingColor: '#0D1A2E',
      backgroundColor: '#060D18',
    },
    text: { textColor: '#6CB4FF' },
  },
  {
    id: 'forest',
    name: 'Forest',
    tagline: 'Soft greens',
    emoji: '🌲',
    dot: {
      passedColor: '#7EC982',
      todayColor: '#B5F0A5',
      remainingColor: '#152218',
      backgroundColor: '#080F09',
    },
    text: { textColor: '#7EC982' },
  },
  {
    id: 'rose',
    name: 'Rose',
    tagline: 'Pink highlights',
    emoji: '🌸',
    dot: {
      passedColor: '#FF8FAB',
      todayColor: '#FFD6E0',
      remainingColor: '#2A0D15',
      backgroundColor: '#110008',
    },
    text: { textColor: '#FF8FAB' },
  },
  {
    id: 'amber',
    name: 'Amber',
    tagline: 'Warm orange tones',
    emoji: '🔶',
    dot: {
      passedColor: '#FFB347',
      todayColor: '#FFE599',
      remainingColor: '#231500',
      backgroundColor: '#0E0800',
    },
    text: { textColor: '#FFB347' },
  },
  {
    id: 'mono_light',
    name: 'Mono Light',
    tagline: 'Greyscale',
    emoji: '◯',
    dot: {
      passedColor: '#EEEEEE',
      todayColor: '#FFFFFF',
      remainingColor: '#333333',
      backgroundColor: '#111111',
    },
    text: { textColor: '#EEEEEE' },
  },
];

export function getThemeById(
  id: string,
): CalendarTheme | undefined {
  return CALENDAR_THEMES.find(t => t.id === id);
}

/** @deprecated use CALENDAR_THEMES */
export const THEMES = CALENDAR_THEMES.map(({ name, dot, text }) => ({
  name,
  dot,
  text,
}));
