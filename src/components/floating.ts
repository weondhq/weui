import type { RefObject } from 'react';
import { useBrowserLayoutEffect } from './use-slide.js';

const GAP = 6;
const EDGE = 8;

export interface Anchor {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** Lifts an element above everything else and keeps it next to its anchor and inside the window. */
export function useFloating(element: RefObject<HTMLElement | null>, isOpen: boolean, anchor: () => Anchor | undefined, align: 'start' | 'center' | 'end', side: 'below' | 'above' = 'below') {
  useBrowserLayoutEffect(() => {
    const floating = element.current;
    if (!isOpen || !floating) return;
    if (!floating.matches(':popover-open')) floating.showPopover();
    const place = () => {
      const target = anchor();
      if (!target) return;
      const { offsetWidth: width, offsetHeight: height } = floating;
      const fitsBelow = target.bottom + GAP + height <= innerHeight - EDGE;
      const fitsAbove = target.top - GAP - height >= EDGE;
      const isBelow = side === 'below' ? fitsBelow || !fitsAbove : !fitsAbove && fitsBelow;
      const left = align === 'start' ? target.left : align === 'end' ? target.right - width : (target.left + target.right - width) / 2;
      floating.style.top = `${Math.max(EDGE, isBelow ? target.bottom + GAP : target.top - GAP - height)}px`;
      floating.style.left = `${Math.max(EDGE, Math.min(left, innerWidth - EDGE - width))}px`;
    };
    place();
    addEventListener('scroll', place, { capture: true, passive: true });
    addEventListener('resize', place);
    return () => {
      removeEventListener('scroll', place, { capture: true });
      removeEventListener('resize', place);
    };
  });
}
