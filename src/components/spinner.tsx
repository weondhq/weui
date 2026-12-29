import type { ComponentProps } from 'react';
import { cx } from './cx.js';

const PARTS = { squares: 4, ring: 1, dots: 3, bars: 4, pixels: 9 };

export interface SpinnerProps extends ComponentProps<'span'> {
  /** The look. @default 'squares' */
  variant?: 'squares' | 'ring' | 'dots' | 'bars' | 'pixels';
  /** Width and height in pixels. @default 16 */
  size?: number;
  /** What a screen reader says. Pass an empty text when the text next to it says it already. @default 'Loading' */
  label?: string;
}

/** Says that something is happening. */
export function Spinner({ variant = 'squares', size = 16, label = 'Loading', className, style, ...props }: SpinnerProps) {
  return (
    <span className={cx('wui-spinner', className)} data-variant={variant} style={{ width: size, height: size, fontSize: size, ...style }} {...(label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true })} {...props}>
      {Array.from({ length: PARTS[variant] }, (_, index) => <i key={index} style={variant === 'pixels' ? { animationDelay: `${((index % 3) + Math.floor(index / 3)) * 0.11}s` } : undefined} />)}
    </span>
  );
}
