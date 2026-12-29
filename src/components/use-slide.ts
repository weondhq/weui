import { useEffect, useLayoutEffect, type RefObject } from 'react';

export const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Tells the stylesheet where the chosen item stands, so that the mark behind it can slide there. */
export function useSlide(list: RefObject<HTMLElement | null>, chosen: string, value: unknown) {
  useBrowserLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const place = () => {
      const item = element.querySelector<HTMLElement>(chosen);
      if (!item) return element.removeAttribute('data-slides');
      for (const [name, size] of [['--x', item.offsetLeft], ['--y', item.offsetTop], ['--w', item.offsetWidth], ['--h', item.offsetHeight]] as const) element.style.setProperty(name, `${size}px`);
      element.setAttribute('data-slides', '');
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(element);
    return () => observer.disconnect();
  }, [list, chosen, value]);
}
