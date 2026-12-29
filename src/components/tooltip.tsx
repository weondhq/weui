'use client';
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { cx } from './cx.js';
import { useFloating } from './floating.js';

export interface TooltipProps {
  /** A few words. Nothing that somebody needs to go on. */
  text: ReactNode;
  /** One element that can have the focus, such as a button or a link. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  /** Where it shows when there is room. @default 'above' */
  side?: 'above' | 'below';
}

/** A short explanation when the pointer or the focus rests on something. */
export function Tooltip({ text, children, side = 'above' }: TooltipProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  useFloating(tip, isOpen, () => root.current?.firstElementChild?.getBoundingClientRect(), 'center', side);

  const show = (delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIsOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setIsOpen(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span
      ref={root}
      className={cx('wui-tooltip-root')}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') show(250); }}
      onPointerLeave={hide}
      onPointerDown={hide}
      onFocus={(event) => { if (event.target.matches(':focus-visible')) show(0); }}
      onBlur={hide}
      onKeyDown={(event) => { if (event.key === 'Escape') hide(); }}
    >
      {cloneElement(children, { 'aria-describedby': isOpen ? id : undefined })}
      {isOpen && <span ref={tip} id={id} popover="manual" role="tooltip" className={cx('wui-tooltip')}>{text}</span>}
    </span>
  );
}
