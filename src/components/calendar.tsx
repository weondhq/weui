'use client';
import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '../assets/icons.js';
import { Button, IconButton } from './button.js';
import { cx } from './cx.js';
import { Popover } from './popover.js';

const DAY = 86_400_000;
const utc = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day));
const iso = (date: Date) => date.toISOString().slice(0, 10);
const from = (text: string) => new Date(`${text}T00:00:00Z`);
const write = (date: Date, options: Intl.DateTimeFormatOptions) => date.toLocaleDateString('en-US', { timeZone: 'UTC', ...options });

const never = () => () => {};
/** The day where the person is. A server cannot know it, so there it is missing until the page runs. */
const useToday = () => useSyncExternalStore(never, () => { const now = new Date(); return iso(utc(now.getFullYear(), now.getMonth(), now.getDate())); }, () => undefined);

export interface CalendarProps {
  /** The chosen day as `2026-12-29`, or two of them in a list for a range. */
  value?: string | readonly [from: string, to?: string];
  /** Gets the chosen day, or a list with one or two days for a range. */
  onChange?: (value: string | readonly [from: string, to?: string]) => void;
  /** Chooses a first and a last day. @default false */
  range?: boolean;
  /** The first day that can be chosen, as `2026-12-29`. */
  min?: string;
  /** The last day that can be chosen. */
  max?: string;
  /** The month at the start, as `2026-12`. The month of the value is the default. */
  month?: string;
  className?: string;
}

/** One month of days. Arrow keys move by day and week, Page Up and Page Down by month. */
export function Calendar({ value, onChange, range = false, min, max, month, className }: CalendarProps) {
  const chosen = typeof value === 'string' ? [value, value] : [value?.[0], value?.[1] ?? value?.[0]];
  const today = useToday();
  const isOut = (day: string) => (min !== undefined && day < min) || (max !== undefined && day > max);
  /** The keyboard only stands on days that can be chosen. */
  const inside = (day: string) => (min !== undefined && day < min ? min : max !== undefined && day > max ? max : day);
  const [moved, setFocus] = useState<string>();
  const focus = moved ?? inside(chosen[0] ?? (month ? `${month}-01` : (today ?? '2000-01-01')));
  const [hover, setHover] = useState<string>();
  const [side, setSide] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const shown = from(focus);
  const [year, index] = [shown.getUTCFullYear(), shown.getUTCMonth()];
  const first = utc(year, index, 1);
  // Weeks begin on Monday.
  const start = new Date(first.getTime() - ((first.getUTCDay() + 6) % 7) * DAY);
  const isOpen = range && Array.isArray(value) && value.length === 1;
  const [low, high] = isOpen && hover ? [value[0], hover].sort() : chosen;
  const go = (months: number) => {
    const target = utc(year, index + months, 1);
    const last = utc(year, index + months + 1, 0).getUTCDate();
    setSide(Math.sign(months));
    setFocus(inside(iso(utc(target.getUTCFullYear(), target.getUTCMonth(), Math.min(shown.getUTCDate(), last)))));
  };
  const choose = (day: string) => {
    if (isOut(day)) return;
    setFocus(day);
    if (!range) onChange?.(day);
    else if (isOpen) onChange?.([value[0]!, day].sort() as [string, string]);
    else onChange?.([day]);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const days = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (days) setFocus(inside(iso(new Date(shown.getTime() + days * DAY))));
    else if (event.key === 'PageUp') go(-1);
    else if (event.key === 'PageDown') go(1);
    else return;
    event.preventDefault();
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
  };
  return (
    <div className={cx('wui-calendar', className)} style={focus === '2000-01-01' && !today ? { visibility: 'hidden' } : undefined}>
      <header>
        <strong aria-live="polite">{write(first, { month: 'long', year: 'numeric' })}</strong>
        <IconButton size="small" label="Previous month" icon={<ChevronLeftIcon size={14} />} onClick={() => go(-1)} />
        <IconButton size="small" label="Next month" icon={<ChevronRightIcon size={14} />} onClick={() => go(1)} />
      </header>
      <div className="wui-calendar-names" aria-hidden="true">{Array.from({ length: 7 }, (_, day) => <span key={day}>{write(new Date(start.getTime() + day * DAY), { weekday: 'short' }).slice(0, 2)}</span>)}</div>
      <div ref={grid} key={`${year} ${index}`} className="wui-calendar-days" data-side={side || undefined} onKeyDown={onKeyDown} onPointerLeave={() => setHover(undefined)}>
        {Array.from({ length: 42 }, (_, place) => {
          const date = new Date(start.getTime() + place * DAY);
          const day = iso(date);
          const isEnd = day === low || day === high;
          return (
            <button key={day} type="button" tabIndex={day === focus ? 0 : -1} aria-label={write(date, { weekday: 'long', month: 'long', day: 'numeric' })} aria-pressed={isEnd} aria-current={day === today ? 'date' : undefined} disabled={isOut(day)} data-out={date.getUTCMonth() !== index || undefined} data-within={(low && high && day > low && day < high) || undefined} data-end={isEnd && low !== high ? (day === low ? 'from' : 'to') : undefined} onClick={() => choose(day)} onPointerEnter={() => setHover(day)}>
              {date.getUTCDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface DatePickerProps extends CalendarProps {
  /** What the button says while nothing is chosen. @default 'Choose a date' */
  placeholder?: string;
}

/** A button that shows the chosen day and opens a calendar. */
export function DatePicker({ value, onChange, range = false, placeholder = 'Choose a date', ...props }: DatePickerProps) {
  const [low, high] = typeof value === 'string' ? [value] : (value ?? []);
  const short = (day: string) => write(from(day), { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <Popover label={placeholder} trigger={<Button variant="outline" icon={<CalendarIcon />}>{low ? `${short(low)}${range ? ` to ${high ? short(high) : '…'}` : ''}` : placeholder}</Button>}>
      {(close) => <Calendar value={value} range={range} {...props} onChange={(next) => { onChange?.(next); if (typeof next === 'string' || next.length === 2) close(); }} />}
    </Popover>
  );
}
