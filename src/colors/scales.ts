/**
 * Thirty scales: five grays, the whole color wheel, brown and bronze. They have ten steps each. A step has the same job in every scale:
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
  slate: {
    light: ['#f8fafd', '#f0f4f9', '#e5ebf2', '#d8dfe8', '#bfc8d4', '#838f9f', '#354356', '#263446', '#576476', '#1d2734'],
    dark: ['#0b0d10', '#13161b', '#1c2128', '#262d36', '#39424d', '#5f6a79', '#5b6a7f', '#4a596d', '#aab5c4', '#e9edf2'],
  },
  mauve: {
    light: ['#fbf9fc', '#f5f2f6', '#ece9ef', '#e0dce4', '#cac5cf', '#928a98', '#473e4f', '#382f3e', '#685f6f', '#2a242f'],
    dark: ['#0e0d0f', '#171519', '#221f25', '#2f2b32', '#443f48', '#6d6673', '#6e6476', '#5d5465', '#b8b1be', '#eeecf0'],
  },
  sage: {
    light: ['#f8fbf9', '#f0f5f2', '#e6ece8', '#d8e0db', '#c0cac4', '#849289', '#36473d', '#27372e', '#58685f', '#1e2a23'],
    dark: ['#0b0e0c', '#131715', '#1c221f', '#272f2a', '#3a443e', '#606d65', '#5c6e64', '#4b5d53', '#abb8b0', '#eaeeeb'],
  },
  sand: {
    light: ['#fbfaf7', '#f5f3ef', '#edeae4', '#e2ded5', '#ccc7bc', '#948d7f', '#4a4130', '#3a3221', '#6a6253', '#2b261a'],
    dark: ['#0e0d0a', '#181611', '#23201a', '#302c24', '#454036', '#6f685b', '#716856', '#605745', '#bab4a6', '#efece8'],
  },
  pink: {
    light: ['#fef8fa', '#ffeef5', '#ffe1ed', '#ffcee2', '#feaacf', '#db5699', '#d22488', '#bb0076', '#a8256e', '#440e2b'],
    dark: ['#19060f', '#270a18', '#380f24', '#4c1531', '#6c2047', '#a83872', '#d22488', '#bb0076', '#fc88be', '#fee5ef'],
  },
  rose: {
    light: ['#fef8f9', '#ffeff0', '#fee2e5', '#fed1d5', '#feaeb8', '#e45472', '#d91456', '#bd0048', '#b12149', '#480c1b'],
    dark: ['#1a0609', '#290a10', '#3b0e18', '#4f1421', '#711e32', '#b03652', '#d91456', '#bd0048', '#ff8d9e', '#ffe6e8'],
  },
  red: {
    light: ['#fef9f8', '#fef0ee', '#fee3e0', '#fed2cd', '#feb0a9', '#e05d58', '#d4212d', '#bb021d', '#bb061e', '#4c070a'],
    dark: ['#1b0605', '#2c0807', '#3f0b0b', '#540f10', '#77171a', '#b63132', '#d4212d', '#bb021d', '#fc928a', '#ffe6e4'],
  },
  coral: {
    light: ['#fef9f7', '#fff0eb', '#ffe3db', '#fed3c6', '#ffb29a', '#e45d30', '#ff7f5c', '#ed6f47', '#ac3400', '#481000'],
    dark: ['#1a0703', '#290c04', '#3b1104', '#501704', '#712307', '#b03e15', '#ff7f5c', '#fe9e80', '#fe9372', '#ffe7e0'],
  },
  orange: {
    light: ['#fef9f6', '#fff0e8', '#ffe4d4', '#ffd4ba', '#ffb485', '#d76c04', '#fe8b34', '#ef790c', '#994a01', '#401b00'],
    dark: ['#190801', '#280e00', '#371600', '#481f00', '#672f00', '#a14f01', '#fe8b34', '#feaa74', '#fe964e', '#fee8db'],
  },
  amber: {
    light: ['#fff9f2', '#fff1e0', '#ffe6c5', '#ffd7a0', '#faba59', '#bd8005', '#fbac16', '#e79d08', '#865900', '#372100'],
    dark: ['#150b01', '#211300', '#2f1c00', '#3e2700', '#593a00', '#8d5e00', '#fbac16', '#ffc166', '#eba42c', '#fee9ce'],
  },
  yellow: {
    light: ['#fcfaf1', '#f8f4df', '#f3ebc4', '#ebdfa4', '#dbc86c', '#a38d06', '#f7d710', '#e5c70c', '#736304', '#2e2600'],
    dark: ['#110d00', '#1b1600', '#272000', '#352c00', '#4c4100', '#7a6900', '#f7d710', '#ffe97e', '#cdb430', '#f4eed0'],
  },
  lime: {
    light: ['#f8fcf3', '#eff7e3', '#e3f1cb', '#d3e7af', '#b8d47f', '#7a9d01', '#b0df24', '#a1ce01', '#556e00', '#1f2c00'],
    dark: ['#0a1001', '#111900', '#1a2500', '#253200', '#374900', '#5a7403', '#b0df24', '#c0f03f', '#a1c353', '#e7f2d5'],
  },
  grass: {
    light: ['#f6fcf4', '#eaf8e6', '#d9f3d2', '#c4ebba', '#a1da91', '#50a534', '#31800f', '#246d00', '#287700', '#0b2f00'],
    dark: ['#061103', '#091b04', '#0d2804', '#123606', '#1c4e09', '#337c18', '#31800f', '#246d00', '#82ca6d', '#e0f4da'],
  },
  green: {
    light: ['#f5fdf6', '#e7f9ea', '#d3f5d8', '#baedc3', '#8fdd9f', '#1ba951', '#047e39', '#026a2e', '#007835', '#003011'],
    dark: ['#031106', '#021c09', '#00290d', '#003715', '#004f20', '#047e39', '#047e39', '#026a2e', '#68ce82', '#dbf5df'],
  },
  emerald: {
    light: ['#f4fdf8', '#e5f9ee', '#cef5e0', '#b2eecf', '#81deb2', '#00a773', '#018057', '#036c49', '#017650', '#002f1d'],
    dark: ['#011209', '#001c0f', '#002818', '#003622', '#004e33', '#067c55', '#018057', '#036c49', '#50cf99', '#d7f5e5'],
  },
  mint: {
    light: ['#f4fcf9', '#e4f9f2', '#cef4e7', '#b2edd9', '#80dcc0', '#04a685', '#5be3be', '#47d2ae', '#02755d', '#002e23'],
    dark: ['#01110c', '#001c14', '#00281e', '#003629', '#034d3d', '#067b62', '#5be3be', '#6ef3ce', '#4eceab', '#d7f5ea'],
  },
  teal: {
    light: ['#f3fcfb', '#e4f9f6', '#ccf4ee', '#afece4', '#7cdbd0', '#08a398', '#057d74', '#026962', '#00736b', '#002e2a'],
    dark: ['#00110f', '#001b18', '#002724', '#003530', '#004c46', '#067971', '#057d74', '#026962', '#46ccbf', '#d6f4f0'],
  },
  cyan: {
    light: ['#f3fcfe', '#e3f8fc', '#cbf2fa', '#aeeaf5', '#7ad8e8', '#0b9fb2', '#077d8c', '#046a77', '#02707e', '#012c33'],
    dark: ['#001014', '#001a1f', '#00262c', '#00333b', '#024a54', '#007785', '#077d8c', '#046a77', '#42c8dd', '#d5f3f9'],
  },
  azure: {
    light: ['#f5fbfe', '#e8f6fe', '#d4effe', '#b8e6fe', '#7ed3ff', '#009acf', '#0179a3', '#00668b', '#026c93', '#002b3c'],
    dark: ['#000f19', '#001926', '#002434', '#003145', '#004762', '#00729b', '#0179a3', '#00668b', '#40c3fc', '#d9f1ff'],
  },
  sky: {
    light: ['#f7fbfe', '#ebf5ff', '#dbedfe', '#c4e2fe', '#98cdfe', '#0593ed', '#0276c0', '#0264a4', '#0367a9', '#002847'],
    dark: ['#010e1c', '#00172c', '#00223d', '#002e51', '#004472', '#036db2', '#0276c0', '#0264a4', '#6ebbff', '#e0effe'],
  },
  blue: {
    light: ['#f8faff', '#eef4fe', '#e0ebfe', '#ccdfff', '#a9c8fe', '#4b89f8', '#005ded', '#004eca', '#1f5bc7', '#0a2451'],
    dark: ['#050d1d', '#08152d', '#0b1f42', '#102a58', '#1a3e7d', '#3064c2', '#005ded', '#004eca', '#8ab5fe', '#e3edff'],
  },
  indigo: {
    light: ['#f8faff', '#eff3fe', '#e2eafe', '#d1ddff', '#b1c6fe', '#6283f9', '#2a3ebe', '#1e29aa', '#3b56c7', '#152151'],
    dark: ['#070c1d', '#0c142e', '#131d42', '#1b2859', '#293a7d', '#455fc2', '#2a3ebe', '#1e29aa', '#96b1ff', '#e6edff'],
  },
  purple: {
    light: ['#f9fafe', '#f0f3fe', '#e4e9fe', '#d5dcff', '#b8c3fe', '#7581ed', '#4f46ff', '#3a31e0', '#4f46ff', '#1b1664'],
    dark: ['#080a22', '#0e1037', '#16164f', '#201f69', '#302e93', '#5053d8', '#4f46ff', '#3a31e0', '#a29dff', '#e8ecfe'],
  },
  violet: {
    light: ['#faf9ff', '#f3f2fe', '#eae7fe', '#dfd8fe', '#c9bcff', '#9571f3', '#7934eb', '#6914d6', '#6b43c1', '#2a1a4f'],
    dark: ['#0e091c', '#17102c', '#231740', '#302056', '#45307a', '#6f50bd', '#7934eb', '#6914d6', '#b7a4fe', '#edeaff'],
  },
  orchid: {
    light: ['#fcf8ff', '#f7f0fe', '#f2e4ff', '#ead3ff', '#dcb4fe', '#af67e2', '#9a30d8', '#8811c4', '#8239b2', '#341548'],
    dark: ['#12081a', '#1d0e29', '#2b143b', '#3a1c4f', '#542a71', '#8547af', '#9a30d8', '#8811c4', '#d197ff', '#f3e7ff'],
  },
  fuchsia: {
    light: ['#fef8fe', '#feedff', '#fddfff', '#fbcbff', '#f0abf6', '#c35ecd', '#b51ac4', '#9e02ab', '#942f9e', '#3b113f'],
    dark: ['#150716', '#220c24', '#311134', '#421846', '#5f2564', '#953f9d', '#b51ac4', '#9e02ab', '#e58eed', '#fce3fe'],
  },
  magenta: {
    light: ['#fff8fc', '#ffeef9', '#ffe0f4', '#fecded', '#fea6e3', '#d357b3', '#c21ba0', '#aa008b', '#a22685', '#410e35'],
    dark: ['#180613', '#250a1e', '#360f2c', '#49153c', '#682056', '#a23988', '#c21ba0', '#aa008b', '#f589d6', '#fee4f5'],
  },
  brown: {
    light: ['#fdf9f6', '#fbf1eb', '#f9e6da', '#f3d8c6', '#e6bea4', '#b6805b', '#7d4e2c', '#6b3d1b', '#885531', '#362111'],
    dark: ['#130b06', '#1f130b', '#2d1c10', '#3d2717', '#583924', '#8a5d3e', '#7d4e2c', '#6b3d1b', '#d9a988', '#f8eae0'],
  },
  bronze: {
    light: ['#fdf9f5', '#faf2e9', '#f7e8d6', '#f0dac0', '#e1c19b', '#b1844a', '#87602c', '#754f19', '#84591c', '#342209'],
    dark: ['#120c05', '#1e1408', '#2b1d0b', '#3b2810', '#553b19', '#86612f', '#87602c', '#754f19', '#d4ac7b', '#f6ebdd'],
  },
} as const;

export type ColorName = keyof typeof SCALES;
export type ColorStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type Scale = Record<ColorStep, string>;

export const COLOR_NAMES = Object.keys(SCALES) as ColorName[];
/** Their solid areas are light, so the text on them is black. */
export const LIGHT_SOLIDS: readonly ColorName[] = ['coral', 'orange', 'amber', 'yellow', 'lime', 'mint'];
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
