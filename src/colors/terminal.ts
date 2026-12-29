export interface TerminalTheme {
  name: string;
  background: string;
  text: string;
  cursor: string;
  /** Behind marked text. */
  selection: string;
  /** Black, red, green, yellow, blue, magenta, cyan and white, and then the bright ones. */
  colors: readonly string[];
}

/** Colors for a terminal. Every color can be read as text on its background, except black on dark and white on light. */
export const TERMINAL_THEMES = {
  dark: {
    name: 'Weond Dark', background: '#010101', text: '#ecedef', cursor: '#ff7f5c', selection: '#2b2790',
    colors: ['#2b2c32', '#ff8078', '#53d277', '#eba42c', '#7db9fc', '#a29dff', '#5fc9dc', '#dcdee3', '#8b8e9a', '#ffaaa3', '#86e6a1', '#ffc166', '#a9d0ff', '#c4c0ff', '#93dfee', '#ffffff'],
  },
  light: {
    name: 'Weond Light', background: '#ffffff', text: '#24262e', cursor: '#4f46ff', selection: '#d5dcff',
    colors: ['#24262e', '#bb1f2b', '#137738', '#865900', '#0a5fb0', '#4f46ff', '#0b6b7a', '#6b6e79', '#60636e', '#96131f', '#0b5c29', '#6a4600', '#084a8b', '#3a31e0', '#085360', '#4a4d57'],
  },
  night: {
    name: 'Weond Night', background: '#0c0b24', text: '#e4e4fb', cursor: '#ff7f5c', selection: '#312ba0',
    colors: ['#2a2856', '#ff8a86', '#62dca0', '#f3b65a', '#8fb4ff', '#aca6ff', '#6fd3e6', '#d5d6f3', '#918fc0', '#ffb0ab', '#97ecc2', '#ffd08e', '#b7cfff', '#ccc8ff', '#a2e5f1', '#ffffff'],
  },
  ember: {
    name: 'Weond Ember', background: '#17100d', text: '#f6e9e3', cursor: '#ff7f5c', selection: '#6b2f1c',
    colors: ['#3d2c25', '#ff8570', '#a5cf6b', '#f2b155', '#93b7e8', '#cfa3f0', '#7ecbbd', '#ecdcd4', '#a98f84', '#ffac9c', '#c4e595', '#ffcd87', '#b8d2f5', '#e0c4f8', '#a8e2d7', '#fffaf7'],
  },
} as const satisfies Record<string, TerminalTheme>;
