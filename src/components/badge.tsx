import type { ComponentProps, ReactNode } from 'react';
import type { ColorName } from '../colors/scales.js';
import { cx } from './cx.js';

export interface BadgeProps extends Omit<ComponentProps<'span'>, 'color'> {
  /** Gray says something neutral. Keep the others for what they mean. @default 'gray' */
  color?: ColorName;
  /** Soft is a tint, solid stands out, line stays in the background. @default 'soft' */
  kind?: 'soft' | 'solid' | 'line';
  /** Stands before the text. */
  icon?: ReactNode;
  /** Puts a small mark before the text. @default false */
  hasDot?: boolean;
}

/** One or two words that describe the thing next to them. */
export function Badge({ color = 'gray', kind = 'soft', icon, hasDot = false, className, children, ...props }: BadgeProps) {
  return (
    <span className={cx('wui-badge', className)} data-color={color} data-kind={kind} {...props}>
      {hasDot && <i aria-hidden="true" />}
      {icon}
      {children}
    </span>
  );
}
