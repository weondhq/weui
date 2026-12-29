'use client';
import { cloneElement, useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { CheckIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { useFloating, type Anchor } from './floating.js';

export interface MenuItem {
  label: ReactNode;
  icon?: ReactNode;
  /** Quiet text at the right end, such as a shortcut. */
  hint?: ReactNode;
  /** Makes the item a link. */
  href?: string;
  onSelect?: () => void;
  /** Shows a check. For menus that choose one of several values. */
  isChecked?: boolean;
  /** Red, for what deletes something. */
  isDangerous?: boolean;
  disabled?: boolean;
}

/** An item, or `'line'` for a line between two groups. */
export type MenuEntry = MenuItem | 'line';

const itemsIn = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled, [aria-disabled="true"])')];

function MenuList({ id, label, items, align, anchor, startAt, owner, onClose }: { id: string; label: string; items: readonly MenuEntry[]; align: 'start' | 'end'; anchor: () => Anchor | undefined; startAt: 'first' | 'last' | 'list'; owner?: () => Element | undefined; onClose: (giveFocusBack: boolean) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  useFloating(list, true, anchor, align);

  useEffect(() => {
    const entries = itemsIn(list.current!);
    (startAt === 'list' ? list.current : startAt === 'last' ? entries.at(-1) : entries[0])?.focus({ preventScroll: true });
  }, [startAt]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      // The button that opened the menu closes it by itself.
      if (!list.current?.contains(target) && !owner?.()?.contains(target)) onClose(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  });

  const onKeyDown = (event: KeyboardEvent) => {
    const entries = itemsIn(list.current!);
    const at = entries.indexOf(document.activeElement as HTMLElement);
    let next: HTMLElement | undefined;
    if (event.key === 'ArrowDown') next = entries[(at + 1) % entries.length];
    else if (event.key === 'ArrowUp') next = entries[(at <= 0 ? entries.length : at) - 1];
    else if (event.key === 'Home') next = entries[0];
    else if (event.key === 'End') next = entries.at(-1);
    else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
      return;
    } else if (event.key === 'Tab') {
      onClose(true);
      return;
    } else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const isNew = event.timeStamp - typed.current.at > 600;
      typed.current = { text: (isNew ? '' : typed.current.text) + event.key.toLowerCase(), at: event.timeStamp };
      next = [...entries.slice(at + (isNew ? 1 : 0)), ...entries].find((entry) => entry.textContent?.toLowerCase().startsWith(typed.current.text));
    } else return;
    event.preventDefault();
    next?.focus();
  };

  return (
    <div ref={list} id={id} popover="manual" className={cx('wui-menu')} role="menu" aria-label={label} tabIndex={-1} onKeyDown={onKeyDown}>
      {items.map((item, index) => {
        if (item === 'line') return <hr key={index} />;
        const content = (
          <>
            {item.icon}
            <span>{item.label}</span>
            {item.hint && <small>{item.hint}</small>}
            {item.isChecked && <CheckIcon size={14} className="wui-menu-check" />}
          </>
        );
        const shared = {
          tabIndex: -1,
          'data-danger': item.isDangerous || undefined,
          ...(item.isChecked === undefined ? { role: 'menuitem' } : { role: 'menuitemradio', 'aria-checked': item.isChecked }),
          onClick: () => {
            onClose(true);
            item.onSelect?.();
          },
        };
        return item.href && !item.disabled
          ? <a key={index} href={item.href} {...shared}>{content}</a>
          : <button key={index} type="button" disabled={item.disabled} {...shared}>{content}</button>;
      })}
    </div>
  );
}

export interface MenuProps {
  /** The button that opens the menu, such as `Button` or `IconButton`. */
  trigger: ReactElement<ComponentProps<'button'>>;
  /** What the menu is for. Only for screen readers. */
  label: string;
  /** `label` and `onSelect` or `href`, and if needed `icon`, `hint`, `isChecked`, `isDangerous` and `disabled`. `'line'` draws a line. */
  items: readonly MenuEntry[];
  /** The edge of the button that the menu lines up with. @default 'start' */
  align?: 'start' | 'end';
}

/** Actions behind a button. Arrow keys, Home, End and the first letters work. */
export function Menu({ trigger, label, items, align = 'start' }: MenuProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const [startAt, setStartAt] = useState<'first' | 'last' | 'list' | null>(null);
  const isOpen = startAt !== null;
  const button = () => root.current?.querySelector('button') ?? undefined;
  return (
    <span className={cx('wui-menu-root')} ref={root}>
      {cloneElement(trigger, {
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? id : undefined,
        onClick: (event) => {
          trigger.props.onClick?.(event);
          // A click made with the keyboard has no detail.
          setStartAt(isOpen ? null : event.detail === 0 ? 'first' : 'list');
        },
        onKeyDown: (event) => {
          trigger.props.onKeyDown?.(event);
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          setStartAt(event.key === 'ArrowUp' ? 'last' : 'first');
        },
      })}
      {startAt && (
        <MenuList
          id={id}
          label={label}
          items={items}
          align={align}
          startAt={startAt}
          owner={button}
          anchor={() => button()?.getBoundingClientRect()}
          onClose={(giveFocusBack) => {
            setStartAt(null);
            if (giveFocusBack) button()?.focus();
          }}
        />
      )}
    </span>
  );
}

export interface ContextMenuProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the menu is for. Only for screen readers. */
  label: string;
  /** The same as for `Menu`. */
  items: readonly MenuEntry[];
  /** The area that has the menu. */
  children: ReactNode;
}

/** The same menu on a right click. A second right click opens the menu of the browser. */
export function ContextMenu({ label, items, children, className, ...props }: ContextMenuProps) {
  const id = useId();
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className={cx(className)}
      {...props}
      onContextMenu={(event) => {
        if (point) return setPoint(null);
        event.preventDefault();
        setPoint({ x: event.clientX, y: event.clientY });
      }}
    >
      {children}
      {point && <MenuList id={id} label={label} items={items} align="start" startAt="list" anchor={() => ({ top: point.y, bottom: point.y, left: point.x, right: point.x })} onClose={() => setPoint(null)} />}
    </div>
  );
}
