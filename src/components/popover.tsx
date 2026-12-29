'use client';
import { cloneElement, useEffect, useId, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { cx } from './cx.js';
import { useFloating } from './floating.js';

export interface PopoverProps {
  /** The button that opens it. */
  trigger: ReactElement<ComponentProps<'button'>>;
  /** What it is for. Only for screen readers. */
  label: string;
  /** The content, or a function that gets a way to close it. */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** The edge of the button it lines up with. @default 'start' */
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/** A small window next to a button, for a few settings or a short form. The page behind it stays usable. */
export function Popover({ trigger, label, children, align = 'start', className }: PopoverProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const button = () => root.current?.querySelector('button');
  useFloating(panel, open, () => button()?.getBoundingClientRect(), align);
  const close = () => {
    setOpen(false);
    button()?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    panel.current?.querySelector<HTMLElement>('[autofocus], input, button, select, textarea, a')?.focus({ preventScroll: true });
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);
  return (
    <span ref={root} className={cx('wui-menu-root')} onKeyDown={(event) => {
      if (event.key !== 'Escape' || !open) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }}>
      {cloneElement(trigger, { 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? id : undefined, onClick: (event) => { trigger.props.onClick?.(event); setOpen(!open); } })}
      {open && <div ref={panel} id={id} popover="manual" role="dialog" aria-label={label} className={cx('wui-popover', className)}>{typeof children === 'function' ? children(close) : children}</div>}
    </span>
  );
}

export interface HoverCardProps {
  /** One element that can have the focus, such as a link. */
  trigger: ReactElement;
  /** What shows. Nothing that somebody needs to go on. */
  children: ReactNode;
}

/** More about a link, before somebody follows it. */
export function HoverCard({ trigger, children }: HoverCardProps) {
  const root = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  useFloating(panel, open, () => root.current?.firstElementChild?.getBoundingClientRect(), 'start');
  const wait = (next: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), delay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span ref={root} className={cx('wui-tooltip-root')} onPointerEnter={(event) => { if (event.pointerType === 'mouse') wait(true, 300); }} onPointerLeave={() => wait(false, 180)} onFocus={() => wait(true, 0)} onBlur={() => wait(false, 0)} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
      {trigger}
      {open && <span ref={panel} popover="manual" className={cx('wui-popover')}>{children}</span>}
    </span>
  );
}
