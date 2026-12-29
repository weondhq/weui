import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  /** What is not there yet. */
  title: ReactNode;
  /** What will be here, and how it gets here. */
  text?: ReactNode;
  /** Shows above the title. */
  icon?: ReactNode;
  /** The button that fills the place. */
  action?: ReactNode;
}

/** Stands where a list will be, and shows the way to its first entry. */
export function EmptyState({ title, text, icon, action, className, ...props }: EmptyStateProps) {
  return (
    <div className={cx('wui-empty', className)} {...props}>
      {icon && <span aria-hidden="true">{icon}</span>}
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
