import type { ComponentProps, ReactNode } from 'react';
import { ChevronRightIcon, MoreIcon } from '../assets/icons.js';
import { IconButton } from './button.js';
import { cx } from './cx.js';
import { DropdownMenu } from './menu.js';

export interface BreadcrumbsProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** From the outside in: `label`, and if needed `href` and `icon`. The last one is the page itself. */
  items: readonly { label: ReactNode; href?: string; icon?: ReactNode }[];
  /** What stands between two levels. @default 'square' */
  separator?: 'square' | 'slash' | 'chevron';
  /** The look: plain text, a box around all, or arrows that point to the next level. @default 'plain' */
  variant?: 'plain' | 'boxed' | 'arrows';
  /** With more levels than this, the ones in the middle go into a menu. */
  maxItems?: number;
}

/** Where a page stands, with the way back. */
export function Breadcrumbs({ items, separator = 'square', variant = 'plain', maxItems = Infinity, className, ...props }: BreadcrumbsProps) {
  const isShort = items.length > Math.max(2, maxItems);
  const hidden = isShort ? items.slice(1, items.length - Math.max(1, maxItems - 2)) : [];
  const shown = isShort ? [items[0]!, null, ...items.slice(items.length - Math.max(1, maxItems - 2))] : items;
  return (
    <nav className={cx('wui-breadcrumbs', className)} data-variant={variant} data-separator={separator} aria-label="Breadcrumbs" {...props}>
      <ol>
        {shown.map((item, index) => (
          <li key={index}>
            {index > 0 && separator === 'chevron' && variant !== 'arrows' && <ChevronRightIcon size={12} />}
            {item === null
              ? <DropdownMenu label="More levels" trigger={<IconButton size="small" label="More levels" icon={<MoreIcon />} />} items={hidden.map(({ label, href, icon }) => ({ label, href, icon }))} />
              : item.href ? <a href={item.href}>{item.icon}{item.label}</a> : <span aria-current={index === shown.length - 1 ? 'page' : undefined}>{item.icon}{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
