'use client';
import type { ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../assets/icons.js';
import { cx } from './cx.js';

/** The first and the last page, the current one with its neighbors, and gaps between them. */
function visiblePages(page: number, pages: number) {
  const wanted = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return wanted.flatMap((n, i) => {
    const missing = i > 0 ? n - wanted[i - 1]! - 1 : 0;
    return missing === 1 ? [n - 1, n] : missing > 1 ? [null, n] : [n];
  });
}

export interface PaginationProps {
  /** The current page. The first one is 1. */
  page: number;
  /** How many pages there are. */
  pages: number;
  /** Called with the page that was chosen. */
  onChange?: (page: number) => void;
  /** Makes links instead of buttons, so that every page has an address. */
  href?: (page: number) => string;
  className?: string;
}

/** Steps through a long list. */
export function Pagination({ page, pages, onChange, href, className }: PaginationProps) {
  const step = (target: number, content: ReactNode, label: string) => {
    const isOut = target < 1 || target > pages;
    const shared = { 'aria-label': label, 'aria-current': target === page ? ('page' as const) : undefined, onClick: () => onChange?.(target) };
    return href && !isOut ? <a href={href(target)} {...shared}>{content}</a> : <button type="button" disabled={isOut} {...shared}>{content}</button>;
  };
  return (
    <nav className={cx('wui-pagination', className)} aria-label="Pages">
      <ul>
        <li>{step(page - 1, <ChevronLeftIcon size={14} />, 'Previous page')}</li>
        {visiblePages(page, pages).map((n, index) => <li key={index}>{n === null ? <span aria-hidden="true">…</span> : step(n, n, `Page ${n}`)}</li>)}
        <li>{step(page + 1, <ChevronRightIcon size={14} />, 'Next page')}</li>
      </ul>
    </nav>
  );
}
