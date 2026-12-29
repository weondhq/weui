'use client';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './cx.js';
import { useSlide } from './use-slide.js';

export interface TabItem<T extends string = string> {
  value: T;
  label: ReactNode;
  /** What shows while the tab is chosen. */
  content?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  /** What the tabs are about. Only for screen readers. */
  label: string;
  /** `value`, `label` and `content` of every tab. */
  items: readonly TabItem<T>[];
  /** The chosen tab, when you keep it yourself. */
  value?: T;
  /** The tab at the start, when the tabs keep it. The first one is the default. */
  defaultValue?: T;
  /** Gets the chosen value. */
  onChange?: (value: T) => void;
  /** The look: a line below, a box around all, or a filled mark. @default 'line' */
  variant?: 'line' | 'boxed' | 'pills';
  /** Side by side, or one below the other. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

/** Parts of one page that are read one at a time. */
export function Tabs<T extends string>({ label, items, value, defaultValue, onChange, variant = 'line', orientation = 'horizontal', className }: TabsProps<T>) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue ?? items[0]?.value);
  const chosen = items.find((item) => item.value === (value ?? own));
  useSlide(list, '[aria-selected="true"]', chosen?.value);
  const choose = (next: T) => {
    setOwn(next);
    onChange?.(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const tabs = [...list.current!.querySelectorAll<HTMLButtonElement>('button:enabled')];
    const at = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const next = { [orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight']: tabs[(at + 1) % tabs.length], [orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft']: tabs[(at || tabs.length) - 1], Home: tabs[0], End: tabs.at(-1) }[event.key];
    if (!next) return;
    event.preventDefault();
    next.focus();
    next.click();
  };
  return (
    <div className={cx('wui-tabs', className)} data-variant={variant} data-orientation={orientation}>
      <div ref={list} role="tablist" aria-orientation={orientation} aria-label={label} onKeyDown={onKeyDown}>
        {items.map((item) => {
          const isChosen = item === chosen;
          return (
            <button key={item.value} type="button" role="tab" id={`${id}-${item.value}`} aria-selected={isChosen} aria-controls={isChosen && item.content ? `${id}-panel` : undefined} tabIndex={isChosen ? 0 : -1} disabled={item.disabled} onClick={() => choose(item.value)}>
              {item.label}
            </button>
          );
        })}
      </div>
      {chosen?.content && <div key={chosen.value} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${chosen.value}`} tabIndex={0}>{chosen.content}</div>}
    </div>
  );
}
