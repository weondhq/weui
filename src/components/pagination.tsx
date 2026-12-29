'use client';
import { useRef, useState, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { useSlide } from './use-slide.js';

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
  /** The look. Dots and segments suit up to about ten pages, compact and input suit very many. @default 'numbers' */
  variant?: 'numbers' | 'joined' | 'dots' | 'segments' | 'compact' | 'input';
  className?: string;
}

/** Steps through a long list. */
export function Pagination({ page, pages, onChange, href, variant = 'numbers', className }: PaginationProps) {
  const list = useRef<HTMLUListElement>(null);
  const [typed, setTyped] = useState<string>();
  useSlide(list, '[aria-current]', `${variant} ${page} ${pages}`);
  const step = (target: number, content: ReactNode, label: string) => {
    const isOut = target < 1 || target > pages;
    const shared = { 'aria-label': label, 'aria-current': target === page ? ('page' as const) : undefined, onClick: () => onChange?.(target) };
    return href && !isOut ? <a href={href(target)} {...shared}>{content}</a> : <button type="button" disabled={isOut} {...shared}>{content}</button>;
  };
  const go = () => {
    const wanted = Math.round(Number(typed));
    if (typed && wanted >= 1) onChange?.(Math.min(pages, wanted));
    setTyped(undefined);
  };
  const isPlain = variant === 'dots' || variant === 'segments';
  const middle = isPlain
    ? Array.from({ length: pages }, (_, index) => <li key={index}>{step(index + 1, null, `Page ${index + 1}`)}</li>)
    : variant === 'compact' ? <li className="wui-pagination-text"><span aria-live="polite"><b key={page}>{page}</b> of {pages}</span></li>
    : variant === 'input' ? (
      <li className="wui-pagination-text">
        <label>
          Page
          <input inputMode="numeric" value={typed ?? page} style={{ width: `${String(pages).length + 3}ch` }} aria-label={`Page, 1 to ${pages}`} onFocus={(event) => event.target.select()} onChange={(event) => setTyped(event.target.value.replace(/\D/g, ''))} onBlur={go} onKeyDown={(event) => { if (event.key === 'Enter') go(); }} />
          of {pages}
        </label>
      </li>
    )
    : visiblePages(page, pages).map((n, index) => <li key={n ?? `gap ${index}`}>{n === null ? <span aria-hidden="true">…</span> : step(n, n, `Page ${n}`)}</li>);
  return (
    <nav className={cx('wui-pagination', className)} data-variant={variant} aria-label="Pages">
      <ul ref={list}>
        <li>{step(page - 1, <ChevronLeftIcon size={14} />, 'Previous page')}</li>
        {middle}
        <li>{step(page + 1, <ChevronRightIcon size={14} />, 'Next page')}</li>
      </ul>
    </nav>
  );
}
