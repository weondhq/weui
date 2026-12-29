'use client';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { CloseIcon } from '../assets/icons.js';
import { Button, IconButton } from './button.js';
import { cx } from './cx.js';

export interface ToastOptions {
  /** What happened, in a few words. */
  title: ReactNode;
  /** What it means, or what to do now. */
  detail?: ReactNode;
  /** Decides the color of the mark. @default 'neutral' */
  tone?: 'neutral' | 'good' | 'warning' | 'bad';
  /** One button, such as "Undo". */
  action?: { label: string; onSelect: () => void };
  /** Milliseconds until it goes away. Problems stay until they are closed. @default 6000 */
  duration?: number;
}

interface Entry extends ToastOptions {
  id: number;
}

let entries: readonly Entry[] = [];
let lastId = 0;
const listeners = new Set<() => void>();
const NONE: readonly Entry[] = [];
const change = (next: readonly Entry[]) => {
  entries = next;
  listeners.forEach((listener) => listener());
};

/** Shows a notice from anywhere in the code. Returns a function that closes it. */
export function toast(options: ToastOptions | string): () => void {
  const entry = { ...(typeof options === 'string' ? { title: options } : options), id: ++lastId };
  change([...entries, entry].slice(-4));
  return () => change(entries.filter(({ id }) => id !== entry.id));
}

function Toast({ entry }: { entry: Entry }) {
  const { title, detail, tone = 'neutral', action, duration = tone === 'bad' ? Infinity : 6000 } = entry;
  const left = useRef(duration);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const close = () => change(entries.filter(({ id }) => id !== entry.id));
  const run = () => {
    clearTimeout(timer.current);
    if (left.current === Infinity) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(close, left.current);
  };
  const pause = () => {
    // The pointer and the focus can both stop it, but the time counts once.
    if (timer.current === undefined) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    left.current = Math.max(1500, left.current - (Date.now() - startedAt.current));
  };
  // The time runs once per notice.
  useEffect(() => {
    run();
    return () => clearTimeout(timer.current);
  }, []);
  return (
    <div className="wui-toast" data-tone={tone} role={tone === 'bad' ? 'alert' : 'status'} onPointerEnter={pause} onPointerLeave={run} onFocus={pause} onBlur={run}>
      <i aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {detail && <p>{detail}</p>}
        {action && <Button variant="outline" size="small" onClick={() => { close(); action.onSelect(); }}>{action.label}</Button>}
      </div>
      <IconButton label="Close" size="small" icon={<CloseIcon size={14} />} onClick={close} />
    </div>
  );
}

/** The corner where notices appear. Put it into the page once. */
export function Toaster() {
  const current = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => entries,
    () => NONE,
  );
  return (
    <section className={cx('wui-toaster')} aria-label="Notices">
      {current.map((entry) => <Toast key={entry.id} entry={entry} />)}
    </section>
  );
}
