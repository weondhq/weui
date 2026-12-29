import type { CSSProperties } from 'react';
import { LIGHT_SOLIDS, type ColorName } from '../colors/scales.js';

/** The steps of one color as `--c1` to `--c10`, and `--on` for text on its solid area. The stylesheet needs no list of colors. */
export const colorVars = (color: ColorName) =>
  ({
    ...Object.fromEntries(Array.from({ length: 10 }, (_, index) => [`--c${index + 1}`, `var(--wui-${color}-${index + 1})`])),
    '--on': LIGHT_SOLIDS.includes(color) ? '#010101' : '#fff',
  }) as CSSProperties;
