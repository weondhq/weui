import type { ComponentProps } from 'react';
import { cx } from './cx.js';

export interface KbdProps extends Omit<ComponentProps<'kbd'>, 'children'> {
  /** One key, or several that are pressed together. */
  keys: string | string[];
}

/** Keys of the keyboard. */
export function Kbd({ keys, className, ...props }: KbdProps) {
  return (
    <kbd className={cx('wui-kbd', className)} {...props}>
      {[keys].flat().map((key) => <kbd key={key}>{key}</kbd>)}
    </kbd>
  );
}
