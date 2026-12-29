import type { ComponentProps } from 'react';
import { cx } from './cx.js';

export interface SkeletonProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** A number of pixels or any CSS width. @default '100%' */
  width?: number | string;
  /** A number of pixels or any CSS height. @default 16 */
  height?: number | string;
}

/** Keeps the place of something that is still loading. */
export function Skeleton({ width = '100%', height = 16, className, style, ...props }: SkeletonProps) {
  return <span className={cx('wui-skeleton', className)} style={{ width, height, ...style }} aria-hidden="true" {...props} />;
}
