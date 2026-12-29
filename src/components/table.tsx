import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export interface TableProps extends ComponentProps<'table'> {
  /** What the table shows. Only for screen readers. */
  label: string;
  /** `thead` and `tbody`, as in any table. Put `data-number` on cells with numbers. */
  children: ReactNode;
  /** The look: lines, every other row tinted, or a box around it. @default 'lines' */
  kind?: 'lines' | 'striped' | 'box';
  /** Less space between the lines. @default false */
  isDense?: boolean;
}

/** Rows and columns. On small screens it scrolls inside its own frame. */
export function Table({ label, kind = 'lines', isDense = false, className, children, ...props }: TableProps) {
  return (
    <div className={cx('wui-table', className)} data-kind={kind} data-dense={isDense || undefined} role="region" aria-label={label} tabIndex={0}>
      <table aria-label={label} {...props}>{children}</table>
    </div>
  );
}

export interface FactsProps extends Omit<ComponentProps<'dl'>, 'children'> {
  /** `label` and `value` of every line. */
  items: readonly { label: ReactNode; value: ReactNode }[];
}

/** Names and values, such as the details of a deployment. */
export function Facts({ items, className, ...props }: FactsProps) {
  return (
    <dl className={cx('wui-facts', className)} {...props}>
      {items.map(({ label, value }, index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
