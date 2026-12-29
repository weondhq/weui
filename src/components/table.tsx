import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export interface TableProps extends ComponentProps<'table'> {
  /** What the table shows. Only for screen readers. */
  label: string;
  /** `thead` and `tbody`, as in any table. Put `data-number` on cells with numbers. */
  children: ReactNode;
  /** The look: lines, every other row tinted, or a box around it. @default 'lines' */
  variant?: 'lines' | 'striped' | 'bordered';
  /** Less space between the lines. @default false */
  compact?: boolean;
}

/** Rows and columns. On small screens it scrolls inside its own frame. */
export function Table({ label, variant = 'lines', compact = false, className, children, ...props }: TableProps) {
  return (
    <div className={cx('wui-table', className)} data-variant={variant} data-dense={compact || undefined} role="region" aria-label={label} tabIndex={0}>
      <table aria-label={label} {...props}>{children}</table>
    </div>
  );
}

export interface DescriptionListProps extends Omit<ComponentProps<'dl'>, 'children'> {
  /** `label` and `value` of every line. */
  items: readonly { label: ReactNode; value: ReactNode }[];
}

/** Names and values, such as the details of a deployment. */
export function DescriptionList({ items, className, ...props }: DescriptionListProps) {
  return (
    <dl className={cx('wui-description', className)} {...props}>
      {items.map(({ label, value }, index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
