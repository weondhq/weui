import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export interface BreadcrumbsProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** From the outside in. The last one is the page itself and needs no `href`. */
  items: readonly { label: ReactNode; href?: string }[];
}

/** Where a page stands, with the way back. */
export function Breadcrumbs({ items, className, ...props }: BreadcrumbsProps) {
  return (
    <nav className={cx('wui-breadcrumbs', className)} aria-label="Breadcrumbs" {...props}>
      <ol>
        {items.map(({ label, href }, index) => (
          <li key={index}>{href ? <a href={href}>{label}</a> : <span aria-current={index === items.length - 1 ? 'page' : undefined}>{label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}
