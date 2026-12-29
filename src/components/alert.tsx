import type { ComponentProps, ReactNode } from 'react';
import { ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '../assets/icons.js';
import { cx } from './cx.js';

const ICONS = { info: InfoIcon, good: SuccessIcon, warning: WarningIcon, bad: ErrorIcon };

export interface AlertProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Decides the color and the icon. @default 'info' */
  tone?: 'info' | 'good' | 'warning' | 'bad';
  /** The look: a bar at the side, a tinted box, or a solid area. @default 'accent' */
  variant?: 'accent' | 'soft' | 'solid';
  /** The matter in a few words. */
  title?: ReactNode;
  /** A button or a link at the right end. */
  action?: ReactNode;
}

/** Something about this page that should not be missed. It stays, unlike a toast. */
export function Alert({ tone = 'info', variant = 'accent', title, action, className, children, ...props }: AlertProps) {
  const Icon = ICONS[tone];
  return (
    <div className={cx('wui-alert', className)} data-tone={tone} data-variant={variant} data-line={!title || !children || undefined} role={tone === 'bad' ? 'alert' : 'note'} {...props}>
      <Icon />
      <div>
        {title && <strong>{title}</strong>}
        {children}
      </div>
      {action}
    </div>
  );
}
