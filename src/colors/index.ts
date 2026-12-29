export { TERMINAL_THEMES, type TerminalTheme } from './terminal.js';
import { COLOR_NAMES, COLOR_STEPS, SCALES, TOKENS, type ColorName, type Scale, type TokenName } from './scales.js';

export { COLOR_NAMES, COLOR_STEPS, LIGHT_SOLIDS, type ColorName, type ColorStep, type Scale, type TokenName } from './scales.js';

const scale = (value: (step: number) => string) =>
  Object.fromEntries(COLOR_STEPS.map((step) => [step, value(step)])) as Scale;
const forEachColor = (value: (name: ColorName, step: number) => string) =>
  Object.fromEntries(COLOR_NAMES.map((name) => [name, scale((step) => value(name, step))])) as Record<ColorName, Scale>;

/** CSS variables that follow the theme: `colors.purple[7]` is `var(--wui-purple-7)`. */
export const colors = /*#__PURE__*/ forEachColor((name, step) => `var(--wui-${name}-${step})`);

/** The hex values behind them, for places without CSS, such as a canvas or an email. */
export const palette = {
  light: /*#__PURE__*/ forEachColor((name, step) => SCALES[name].light[step - 1]!),
  dark: /*#__PURE__*/ forEachColor((name, step) => SCALES[name].dark[step - 1]!),
};

/** Colors with a fixed job: `tokens.line` is `var(--wui-line)`. */
export const tokens = /*#__PURE__*/ Object.fromEntries(
  Object.keys(TOKENS).map((name) => [name, `var(--wui-${name})`]),
) as Record<TokenName, string>;
