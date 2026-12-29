/**
 * Six scales with ten steps each. A step has the same job in every scale:
 *
 * 1 to 3  backgrounds: resting, hover, pressed
 * 4 to 6  lines: dividers, controls, and marks that have to be seen
 * 7 and 8 solid areas, and the same under the pointer
 * 9 and 10 text: quiet and normal
 */
export const SCALES = {
  gray: {
    light: ['#f9fafc', '#f3f3f6', '#e9eaee', '#dcdee3', '#c5c7cf', '#8b8d96', '#2c2d36', '#40424b', '#60636e', '#24262e'],
    dark: ['#0d0d0f', '#151619', '#1f2025', '#2b2c32', '#3f4148', '#666872', '#72747e', '#61636d', '#b2b4bd', '#ecedef'],
  },
  purple: {
    light: ['#f9fafe', '#f0f3fe', '#e4e9fe', '#d5dcff', '#b8c3fe', '#7581ed', '#4f46ff', '#3a31e0', '#4f46ff', '#1b1664'],
    dark: ['#080a22', '#0e1037', '#16164f', '#201f69', '#302e93', '#5053d8', '#4f46ff', '#3a31e0', '#a29dff', '#e8ecfe'],
  },
  sky: {
    light: ['#f7fafe', '#ecf4fe', '#dcecfe', '#c7e1fe', '#9fcbfe', '#5091d7', '#0172cd', '#0161af', '#0064b5', '#00274d'],
    dark: ['#030e1c', '#04172c', '#04213e', '#062d53', '#0f4274', '#256bb1', '#0172cd', '#0161af', '#7db9fc', '#e1eefe'],
  },
  green: {
    light: ['#f4fdf5', '#e6fae9', '#d1f5d7', '#b9eec2', '#8cdd9e', '#2ca856', '#047e39', '#026a2e', '#137738', '#042f12'],
    dark: ['#041107', '#051c0a', '#052810', '#063617', '#0d4e24', '#237c40', '#047e39', '#026a2e', '#53d277', '#d6f7dc'],
  },
  amber: {
    light: ['#fff9f2', '#fff1e0', '#ffe6c5', '#ffd7a0', '#faba59', '#bd8005', '#fbac16', '#e79d08', '#865900', '#372100'],
    dark: ['#150b01', '#211300', '#2f1c00', '#3e2700', '#593a00', '#8d5e00', '#fbac16', '#ffc166', '#eba42c', '#fee9ce'],
  },
  red: {
    light: ['#fef9f8', '#fef0ee', '#fee3e0', '#fed2cd', '#feb0a9', '#e05d58', '#d4212d', '#bb021d', '#bb061e', '#4c070a'],
    dark: ['#1b0605', '#2c0807', '#3f0b0b', '#540f10', '#77171a', '#b63132', '#d4212d', '#bb021d', '#fc928a', '#ffe6e4'],
  },
} as const;

export type ColorName = keyof typeof SCALES;
export type ColorStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type Scale = Record<ColorStep, string>;

export const COLOR_NAMES = Object.keys(SCALES) as ColorName[];
export const COLOR_STEPS: readonly ColorStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Colors with a fixed job. A value with two parts is for the light and the dark theme. */
export const TOKENS = {
  page: ['#ffffff', '#010101'],
  surface: 'gray-1',
  text: 'gray-10',
  'text-soft': 'gray-9',
  line: 'gray-4',
  'line-strong': 'gray-6',
  solid: ['#111115', '#ffffff'],
  'solid-hover': ['#2c2d36', '#dcdee3'],
  'on-solid': ['#ffffff', '#010101'],
  accent: 'purple-7',
  'accent-hover': 'purple-8',
  'on-accent': ['#ffffff', '#ffffff'],
  link: 'purple-9',
} as const;

export type TokenName = keyof typeof TOKENS;
