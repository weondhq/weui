'use client';
import { Children, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, GripIcon } from '../assets/icons.js';
import type { ButtonVariant } from './button.js';
import { cx } from './cx.js';

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const isCalm = (element: Element | null) => matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(element?.closest('[data-motion="off"]'));
const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

export interface NumberTickerProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The number. When it changes, only the digits that differ roll. */
  value: number;
  /** Writes the number, for example with a unit. */
  format?: (value: number) => string;
}

/** A number whose digits roll to their new place. */
export function NumberTicker({ value, format = (n) => n.toLocaleString('en-US'), className, ...props }: NumberTickerProps) {
  const text = format(value);
  return (
    <span className={cx('wui-ticker', className)} role="img" aria-label={text} {...props}>
      {[...text].map((char, index) => {
        // Counted from the end, so that a new digit at the front moves nothing.
        const key = text.length - index;
        return /\d/.test(char)
          ? <span key={key} aria-hidden="true"><span style={vars({ '--digit': Number(char) })}>{'0123456789'.split('').map((digit) => <span key={digit}>{digit}</span>)}</span></span>
          : <span key={`${key}${char}`} aria-hidden="true" className="wui-ticker-sign">{char}</span>;
      })}
    </span>
  );
}

const MORPHS = {
  menu: [['M4 7h16', 'M5.5 5.5l13 13'], ['M4 12h16', 'M12 12h0'], ['M4 17h16', 'M5.500 18.500l13-13']],
  plus: [['M12 5v14', 'M12 12v0'], ['M5 12h14', 'M5 12h14']],
  chevron: [['M6 9.500l6 6', 'M6 14.500l6-6'], ['M12 15.500l6-6', 'M12 8.500l6 6']],
  play: [['M8 5v14', 'M8 5v14'], ['M8 5l11 7', 'M16 5v14'], ['M8 19l11-7', 'M16 5v14']],
  arrow: [['M5 12h14', 'M4.500 12.500l5 5'], ['M13 6l6 6', 'M9.500 17.500l5-5'], ['M13 18l6-6', 'M14.500 12.500l5-5.500']],
} as const;

export interface AnimatedIconProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** What it turns from and into: menu and cross, plus and minus, down and up, play and pause, or arrow and check. */
  name: 'menu' | 'plus' | 'chevron' | 'play' | 'arrow';
  /** Whether it shows its second shape. */
  active: boolean;
  /** Width and height in pixels. @default 20 */
  size?: number;
}

/** An icon that turns into another one, line by line. */
export function AnimatedIcon({ name, active, size = 20, className, ...props }: AnimatedIconProps) {
  return (
    <svg className={cx('wui-morph', className)} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      {MORPHS[name].map((shapes, index) => {
        const d = shapes[active ? 1 : 0];
        return <path key={index} d={d} style={{ d: `path("${d}")` } as CSSProperties} />;
      })}
    </svg>
  );
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
export interface AnimatedTextProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** One text, or several that take turns. */
  text: string | readonly string[];
  /** The look: typed letter by letter, words that rise, or letters that sort themselves. @default 'type' */
  variant?: 'type' | 'rise' | 'scramble';
  /** Milliseconds that a text stays before the next one. @default 2200 */
  hold?: number;
}

/** A text that comes in with a movement, and changes when there are several. */
export function AnimatedText({ text, variant = 'type', hold = 2200, className, ...props }: AnimatedTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const texts = typeof text === 'string' ? [text] : text;
  const [turn, setTurn] = useState(0);
  const [length, setLength] = useState(texts[0]!.length);
  const current = texts[turn % texts.length]!;
  useEffect(() => {
    if (isCalm(root.current)) return setLength(current.length);
    let at = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => { if (texts.length > 1) timer = setTimeout(() => setTurn((n) => n + 1), hold); };
    if (variant === 'rise') { next(); return () => clearTimeout(timer); }
    setLength(0);
    const step = () => {
      at += 1;
      setLength(at);
      if (at < current.length) timer = setTimeout(step, variant === 'type' ? 38 + (at * 31) % 45 : 34);
      else next();
    };
    timer = setTimeout(step, 120);
    return () => clearTimeout(timer);
    // `texts` is often a new list with the same content.
  }, [current, variant, hold, texts.length]);
  return (
    <span ref={root} className={cx('wui-text', className)} data-variant={variant} role="text" aria-label={current} {...props}>
      {variant === 'rise'
        ? current.split(' ').map((word, index) => <span key={`${turn} ${index}`} aria-hidden="true"><span style={{ animationDelay: `${index * 70}ms` }}>{word}</span>{' '}</span>)
        : <span aria-hidden="true">{current.slice(0, length)}{variant === 'scramble' && <i>{[...current.slice(length, length + 6)].map((char, index) => (char === ' ' ? ' ' : LETTERS[(length * 7 + index * 13) % LETTERS.length]))}</i>}{variant === 'type' && <b />}</span>}
    </span>
  );
}

export interface TiltCardProps extends ComponentProps<'div'> {
  /** The most it leans, in degrees. @default 9 */
  strength?: number;
}

/** Leans toward the pointer. Children with `data-depth` stand above the card. */
export function TiltCard({ strength = 9, className, style, children, ...props }: TiltCardProps) {
  const card = useRef<HTMLDivElement>(null);
  const lean = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || isCalm(card.current)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.current!.style.transform = `rotateX(${(-y * 2 * strength).toFixed(2)}deg) rotateY(${(x * 2 * strength).toFixed(2)}deg)`;
  };
  return (
    <div className={cx('wui-tilt', className)} style={style} onPointerMove={lean} onPointerLeave={() => { card.current!.style.transform = ''; }} {...props}>
      <div ref={card}>{children}</div>
    </div>
  );
}

export interface DockProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** What the dock is for. Only for screen readers. */
  label: string;
  /** `label` and `icon` of every place, and `href` or `onSelect`. `active` puts a mark below it. */
  items: readonly { label: string; icon: ReactNode; href?: string; onSelect?: () => void; active?: boolean }[];
}

/** A row of icons that grow under the pointer. */
export function Dock({ label, items, className, ...props }: DockProps) {
  const list = useRef<HTMLUListElement>(null);
  const grow = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || isCalm(list.current)) return;
    for (const item of list.current!.children as unknown as HTMLElement[]) {
      const box = item.getBoundingClientRect();
      item.style.setProperty('--grow', Math.exp(-(((event.clientX - box.left - box.width / 2) / 62) ** 2)).toFixed(3));
    }
  };
  return (
    <nav className={cx('wui-dock', className)} aria-label={label} {...props}>
      <ul ref={list} onPointerMove={grow} onPointerLeave={() => { for (const item of list.current!.children as unknown as HTMLElement[]) item.style.removeProperty('--grow'); }}>
        {items.map(({ label: name, icon, href, onSelect, active }) => (
          <li key={name}>
            {href ? <a href={href} aria-label={name} aria-current={active ? 'page' : undefined}>{icon}</a> : <button type="button" aria-label={name} aria-current={active || undefined} onClick={onSelect}>{icon}</button>}
            <span aria-hidden="true">{name}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export interface CarouselProps extends Omit<ComponentProps<'section'>, 'children'> {
  /** What it shows. Only for screen readers. */
  label: string;
  /** One element per slide. */
  children: ReactNode;
  /** How many slides stand side by side where there is room. @default 1 */
  perView?: number;
}

/** Slides that are swiped, scrolled or stepped through. */
export function Carousel({ label, children, perView = 1, className, style, ...props }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const [at, setAt] = useState(0);
  const last = Math.max(0, slides.length - perView);
  const go = (index: number) => {
    const element = track.current!;
    const slide = element.children[clamp(index, 0, slides.length - 1)] as HTMLElement;
    element.scrollTo({ left: slide.offsetLeft, behavior: isCalm(element) ? 'instant' : 'smooth' });
  };
  return (
    <section className={cx('wui-carousel', className)} aria-label={label} aria-roledescription="carousel" style={{ ...vars({ '--per-view': perView }), ...style }} {...props}>
      <div ref={track} tabIndex={0} role="group" aria-label={`${label}, ${slides.length} slides`} onScroll={(event) => { const { scrollLeft, children: all } = event.currentTarget; setAt([...all].reduce((best, slide, index) => (Math.abs((slide as HTMLElement).offsetLeft - scrollLeft) < Math.abs((all[best] as HTMLElement).offsetLeft - scrollLeft) ? index : best), 0)); }}>
        {slides.map((slide, index) => <div key={index} role="group" aria-label={`${index + 1} of ${slides.length}`}>{slide}</div>)}
      </div>
      <footer>
        <button type="button" aria-label="Previous slide" disabled={at === 0} onClick={() => go(at - 1)}><ChevronLeftIcon size={16} /></button>
        <span>{Array.from({ length: last + 1 }, (_, index) => <button key={index} type="button" aria-label={`Slide ${index + 1}`} aria-current={index === Math.min(at, last) || undefined} onClick={() => go(index)} />)}</span>
        <button type="button" aria-label="Next slide" disabled={at >= last} onClick={() => go(at + 1)}><ChevronRightIcon size={16} /></button>
      </footer>
    </section>
  );
}

export interface ImageComparisonProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Shows at the left, such as an image. */
  before: ReactNode;
  /** Shows at the right, in the same size. */
  after: ReactNode;
  /** Names of both sides. @default ['Before', 'After'] */
  labels?: readonly [string, string];
  /** Where the border stands at the start, from 0 to 100. @default 50 */
  start?: number;
}

/** Two states of the same picture, with a border to drag. */
export function ImageComparison({ before, after, labels = ['Before', 'After'], start = 50, className, style, ...props }: ImageComparisonProps) {
  const [at, setAt] = useState(start);
  return (
    <div className={cx('wui-compare', className)} style={{ ...vars({ '--at': `${at}%` }), ...style }} {...props}>
      <div>{after}</div>
      <div>{before}</div>
      <span aria-hidden="true">{labels[0]}</span>
      <span aria-hidden="true">{labels[1]}</span>
      <input type="range" min={0} max={100} step={0.5} value={at} aria-label={`${labels[0]} and ${labels[1]}`} onChange={(event) => setAt(event.target.valueAsNumber)} />
      <i aria-hidden="true"><ChevronLeftIcon size={13} /><ChevronRightIcon size={13} /></i>
    </div>
  );
}

export interface SortableListProps<T> {
  /** What is sorted. Only for screen readers. */
  label: string;
  /** The rows. */
  items: readonly T[];
  /** Gets the list in its new order. */
  onChange: (items: T[]) => void;
  /** A text that only this item has. */
  getKey: (item: T) => string;
  /** Draws one row, without the handle. */
  children: (item: T, index: number) => ReactNode;
  className?: string;
}

/** Rows that can be dragged into another order. With the focus on a handle, the arrow keys move its row. */
export function SortableList<T>({ label, items, onChange, getKey, children, className }: SortableListProps<T>) {
  const list = useRef<HTMLUListElement>(null);
  const [held, setHeld] = useState<{ key: string; from: number; to: number; y: number; start: number; heights: number[] } | null>(null);
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  const hold = (event: PointerEvent, key: string, from: number) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld({ key, from, to: from, y: 0, start: event.clientY, heights: [...list.current!.children].map((row) => (row as HTMLElement).offsetHeight + 8) });
  };
  const drag = (event: PointerEvent) => {
    if (!held) return;
    const y = event.clientY - held.start;
    let to = held.from;
    let rest = Math.abs(y);
    const step = Math.sign(y);
    while (step && held.heights[to + step] !== undefined && rest > held.heights[to + step]! / 2) {
      rest -= held.heights[to + step]!;
      to += step;
    }
    setHeld({ ...held, y, to });
  };
  const drop = () => {
    if (held && held.to !== held.from) move(held.from, held.to);
    setHeld(null);
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const to = index + ({ ArrowUp: -1, ArrowDown: 1 }[event.key] ?? 0);
    if (to === index || to < 0 || to >= items.length) return;
    event.preventDefault();
    move(index, to);
    requestAnimationFrame(() => (list.current?.children[to]?.querySelector('button') as HTMLElement | null)?.focus());
  };
  return (
    <ul ref={list} className={cx('wui-sortable', className)} aria-label={label} data-held={held ? '' : undefined}>
      {items.map((item, index) => {
        const key = getKey(item);
        const isHeld = held?.key === key;
        const shift = !held || isHeld ? 0 : index > held.from && index <= held.to ? -held.heights[held.from]! : index < held.from && index >= held.to ? held.heights[held.from]! : 0;
        return (
          <li key={key} data-held={isHeld || undefined} style={held ? { transform: `translateY(${isHeld ? held.y : shift}px)` } : undefined}>
            <button type="button" aria-label={`Move row ${index + 1} of ${items.length}`} onPointerDown={(event) => hold(event, key, index)} onPointerMove={drag} onPointerUp={drop} onPointerCancel={() => setHeld(null)} onKeyDown={(event) => onKeyDown(event, index)}><GripIcon size={16} /></button>
            <div>{children(item, index)}</div>
          </li>
        );
      })}
    </ul>
  );
}

export interface SlideToConfirmProps {
  /** What the slide does, such as "Slide to deploy". */
  children: ReactNode;
  /** Runs when the handle reaches the end. */
  onConfirm: () => void;
  /** Shows when it is done. @default 'Done' */
  doneLabel?: ReactNode;
  className?: string;
}

/** Asks for a movement that nobody makes by accident. Enter works too. */
export function SlideToConfirm({ children, onConfirm, doneLabel = 'Done', className }: SlideToConfirmProps) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<number>(null);
  const [share, setShare] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const finish = () => {
    setShare(1);
    setIsDone(true);
    onConfirm();
  };
  const slide = (event: PointerEvent) => {
    if (start.current === null || isDone) return;
    setShare(clamp((event.clientX - start.current) / (track.current!.offsetWidth - 48)));
  };
  const letGo = () => {
    if (start.current === null || isDone) return;
    start.current = null;
    if (share > 0.92) finish();
    else setShare(0);
  };
  return (
    <div ref={track} className={cx('wui-slide', className)} data-done={isDone || undefined} data-held={(share > 0 && share < 1) || undefined} style={vars({ '--share': share })}>
      <span>{isDone ? doneLabel : children}</span>
      <button type="button" aria-label={typeof children === 'string' ? children : 'Confirm'} disabled={isDone} onPointerDown={(event) => { start.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={slide} onPointerUp={letGo} onPointerCancel={letGo} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); finish(); } }}>{isDone ? <CheckIcon size={18} /> : <ArrowRightIcon size={18} />}</button>
    </div>
  );
}

export interface HoldButtonProps extends Omit<ComponentProps<'button'>, 'onSelect'> {
  /** Runs when the button was held long enough. */
  onConfirm: () => void;
  /** Milliseconds it has to be held. @default 1200 */
  duration?: number;
  /** The same as for `Button`. @default 'danger' */
  variant?: ButtonVariant;
}

/** A button that fills while it is held, and only then does something. */
export function HoldButton({ onConfirm, duration = 1200, variant = 'danger', className, style, children, ...props }: HoldButtonProps) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isHeld, setIsHeld] = useState(false);
  const letGo = () => {
    clearTimeout(timer.current);
    setIsHeld(false);
  };
  const hold = () => {
    if (isHeld) return;
    setIsHeld(true);
    timer.current = setTimeout(() => { letGo(); onConfirm(); }, duration);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button type="button" className={cx('wui-button', 'wui-hold', className)} data-variant={variant} data-size="medium" data-held={isHeld || undefined} style={{ ...vars({ '--time': `${duration}ms` }), ...style }} onPointerDown={(event) => { if (event.button === 0) hold(); }} onPointerUp={letGo} onPointerLeave={letGo} onPointerCancel={letGo} onBlur={letGo} onKeyDown={(event) => { if (event.key !== ' ' && event.key !== 'Enter') return; event.preventDefault(); if (!event.repeat) hold(); }} onKeyUp={letGo} {...props}>
      <span>{children}</span>
    </button>
  );
}

export interface MarqueeProps extends ComponentProps<'div'> {
  /** What passes by. */
  children: ReactNode;
  /** Seconds for one round. @default 24 */
  duration?: number;
  /** Where it moves to. @default 'left' */
  direction?: 'left' | 'right';
}

/** A band that passes by without an end, such as logos. It stops under the pointer. */
export function Marquee({ children, duration = 24, direction = 'left', className, style, ...props }: MarqueeProps) {
  return (
    <div className={cx('wui-marquee', className)} data-direction={direction} style={{ ...vars({ '--time': `${duration}s` }), ...style }} {...props}>
      <div>{children}</div>
      <div aria-hidden="true" inert>{children}</div>
    </div>
  );
}

const CONFETTI = ['#4f46ff', '#8fa0ff', '#ff7f5c', '#ffffff', '#2a1fb8'];
export interface ConfettiOptions {
  /** The element it comes from. Without one, it starts in the middle of the window. */
  from?: Element | null;
  /** How many squares fly. @default 90 */
  count?: number;
  /** Any CSS colors. */
  colors?: readonly string[];
}

/** Throws small squares into the air. */
export function confetti({ from, count = 90, colors = CONFETTI }: ConfettiOptions = {}) {
  if (isCalm(from ?? document.documentElement)) return;
  const box = from?.getBoundingClientRect() ?? { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const canvas = document.body.appendChild(document.createElement('canvas'));
  canvas.setAttribute('popover', 'manual');
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', margin: '0', padding: '0', border: '0', background: 'none', pointerEvents: 'none' });
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  canvas.showPopover();
  const context = canvas.getContext('2d')!;
  const pieces = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2;
    const speed = 380 + Math.random() * 620;
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 4 + Math.floor(Math.random() * 3) * 3, color: colors[Math.floor(Math.random() * colors.length)]!, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 9 };
  });
  let last = performance.now();
  const started = last;
  const draw = (now: number) => {
    const step = Math.min(0.03, (now - last) / 1000);
    last = now;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.globalAlpha = clamp(2.4 - (now - started) / 900);
    for (const piece of pieces) {
      piece.vx *= 1 - 1.6 * step;
      piece.vy = piece.vy * (1 - 1.1 * step) + 1500 * step;
      piece.x += piece.vx * step;
      piece.y += piece.vy * step;
      piece.turn += piece.spin * step;
      context.setTransform(Math.cos(piece.turn), Math.sin(piece.turn), -Math.sin(piece.turn), Math.cos(piece.turn), piece.x, piece.y);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size);
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    if (now - started < 2200) requestAnimationFrame(draw);
    else canvas.remove();
  };
  requestAnimationFrame(draw);
}
