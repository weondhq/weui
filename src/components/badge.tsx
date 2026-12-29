import type { ComponentProps, ReactNode } from 'react';
import type { ColorName } from '../colors/scales.js';
import { colorVars } from './color-vars.js';
import { cx } from './cx.js';

export interface BadgeProps extends Omit<ComponentProps<'span'>, 'color'> {
  /** Gray says something neutral. Keep the others for what they mean. @default 'gray' */
  color?: ColorName;
  /** Soft is a tint, solid stands out, outline stays in the background. @default 'soft' */
  variant?: 'soft' | 'solid' | 'outline';
  /** Stands before the text. */
  icon?: ReactNode;
  /** Puts a small mark before the text. @default false */
  dot?: boolean;
}

/** One or two words that describe the thing next to them. */
export function Badge({ color = 'gray', variant = 'soft', icon, dot = false, className, style, children, ...props }: BadgeProps) {
  return (
    <span className={cx('wui-badge', className)} data-variant={variant} style={{ ...colorVars(color), ...style }} {...props}>
      {dot && <i aria-hidden="true" />}
      {icon}
      {children}
    </span>
  );
}
