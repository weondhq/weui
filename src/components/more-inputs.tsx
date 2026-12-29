'use client';
import { useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { CloseIcon, EyeIcon, EyeOffIcon, MinusIcon, PlusIcon, StarIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { useField } from './field.js';
import { Input, type InputProps } from './input.js';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export interface NumberInputProps {
  /** The number, when you keep it yourself. */
  value?: number;
  /** The number at the start, when the field keeps it. @default 0 */
  defaultValue?: number;
  /** Gets the new number. */
  onChange?: (value: number) => void;
  /** The smallest number. */
  min?: number;
  /** The largest number. */
  max?: number;
  /** How much one press changes. With Shift it is ten times as much. @default 1 */
  step?: number;
  /** Names it for screen readers. Leave it out inside of a `Field`. */
  label?: string;
  className?: string;
}

/** A number with buttons for less and more. */
export function NumberInput({ value, defaultValue = 0, onChange, min = -Infinity, max = Infinity, step = 1, label, className }: NumberInputProps) {
  const [own, setOwn] = useState(defaultValue);
  const [typed, setTyped] = useState<string>();
  const [way, setWay] = useState(0);
  const current = value ?? own;
  const field = useField<{ id?: string; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: ComponentProps<'input'>['aria-invalid'] }>({});
  const set = (next: number) => {
    const fitting = +clamp(next, min, max).toPrecision(12);
    setWay(Math.sign(fitting - current));
    setOwn(fitting);
    setTyped(undefined);
    if (fitting !== current) onChange?.(fitting);
  };
  const finish = () => {
    if (typed === undefined) return;
    const next = Number(typed.trim().replace(',', '.'));
    // What is not a number leaves the old one in place.
    if (typed.trim() && Number.isFinite(next)) set(next);
    else setTyped(undefined);
  };
  const button = (sign: 1 | -1, icon: ReactNode) => <button type="button" tabIndex={-1} aria-label={sign > 0 ? 'More' : 'Less'} disabled={sign > 0 ? current >= max : current <= min} onClick={(event) => set(current + sign * step * (event.shiftKey ? 10 : 1))}>{icon}</button>;
  return (
    <span className={cx('wui-number', className)}>
      {button(-1, <MinusIcon size={14} />)}
      <span>
        <input {...field} role="spinbutton" aria-label={label} aria-valuenow={current} aria-valuemin={min === -Infinity ? undefined : min} aria-valuemax={max === Infinity ? undefined : max} inputMode="decimal" value={typed ?? current} onChange={(event) => setTyped(event.target.value)} onBlur={finish} onKeyDown={(event) => {
          const sign = { ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (sign) { event.preventDefault(); set(current + sign * step * (event.shiftKey ? 10 : 1)); }
          if (event.key === 'Enter') finish();
        }} />
        {/* The same number again, so that it can roll. */}
        {typed === undefined && <b key={current} data-way={way || undefined} aria-hidden="true">{current}</b>}
      </span>
      {button(1, <PlusIcon size={14} />)}
    </span>
  );
}

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'after' | 'value' | 'defaultValue' | 'onChange'> {
  /** The password, when you keep it yourself. */
  value?: string;
  /** Gets the password while it is typed. */
  onChange?: (value: string) => void;
  /** Shows how strong the password is. For new passwords, not for signing in. @default false */
  showStrength?: boolean;
}

const RULES: [string, RegExp][] = [['12 characters', /.{12,}/], ['a number', /\d/], ['small and capital letters', /(?=.*\p{Ll})(?=.*\p{Lu})/u], ['a symbol', /[^\p{L}\d\s]/u]];

/** A password that can be shown, with a word on how strong it is. */
export function PasswordInput({ value, onChange, showStrength = false, ...props }: PasswordInputProps) {
  const [own, setOwn] = useState('');
  const [isShown, setIsShown] = useState(false);
  const current = value ?? own;
  const missing = RULES.filter(([, rule]) => !rule.test(current)).map(([name]) => name);
  const level = current ? RULES.length - missing.length : 0;
  return (
    <span className="wui-password">
      <Input {...props} type={isShown ? 'text' : 'password'} value={current} onChange={(event) => { setOwn(event.target.value); onChange?.(event.target.value); }} after={<button type="button" aria-label={isShown ? 'Hide the password' : 'Show the password'} aria-pressed={isShown} onClick={() => setIsShown(!isShown)}>{isShown ? <EyeOffIcon /> : <EyeIcon />}</button>} />
      {showStrength && <span className="wui-password-strength" data-level={level}><span aria-hidden="true">{RULES.map(([name], index) => <i key={name} data-on={index < level || undefined} />)}</span><small role="status">{!current ? `Use at least ${RULES[0]![0]}` : missing.length ? `Still needs ${missing[0]}` : 'Strong password'}</small></span>}
    </span>
  );
}

export interface TagInputProps {
  /** The tags. */
  value: readonly string[];
  /** Gets the new list. */
  onChange: (value: string[]) => void;
  /** Shows while there are no tags. */
  placeholder?: string;
  /** Names it for screen readers. Leave it out inside of a `Field`. */
  label?: string;
  className?: string;
}

/** Several short texts in one field. Enter and a comma add one, Backspace takes the last one away. */
export function TagInput({ value, onChange, placeholder, label, className }: TagInputProps) {
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const field = useField<{ id?: string; required?: boolean; 'aria-describedby'?: string }>({});
  const add = (raw: string) => {
    const tags = raw.split(',').map((tag) => tag.trim()).filter((tag, index, all) => tag && !value.includes(tag) && all.indexOf(tag) === index);
    if (tags.length) onChange([...value, ...tags]);
    setText('');
  };
  return (
    <span className={cx('wui-tags', className)} onClick={() => input.current?.focus()}>
      {value.map((tag) => <span key={tag}>{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((other) => other !== tag))}><CloseIcon size={11} strokeWidth={2.4} /></button></span>)}
      <input {...field} required={undefined} ref={input} aria-label={label} placeholder={value.length ? undefined : placeholder} value={text} onChange={(event) => (event.target.value.includes(',') ? add(event.target.value) : setText(event.target.value))} onBlur={() => add(text)} onKeyDown={(event) => {
        if (event.key === 'Enter' && text && !event.nativeEvent.isComposing) { event.preventDefault(); add(text); }
        if (event.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
      }} />
    </span>
  );
}

export interface RatingProps {
  /** The rating, when you keep it yourself. */
  value?: number;
  /** The rating at the start, when the stars keep it. @default 0 */
  defaultValue?: number;
  /** Gets the new rating. Without it, the stars only show one. */
  onChange?: (value: number) => void;
  /** How many there are. @default 5 */
  max?: number;
  /** What is rated. Only for screen readers. @default 'Rating' */
  label?: string;
  /** Width of one star in pixels. @default 24 */
  size?: number;
  className?: string;
}

/** Stars to give or to show. Shown ones can be filled in part. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, label = 'Rating', size = 24, className }: RatingProps) {
  const [own, setOwn] = useState(defaultValue);
  const [hover, setHover] = useState<number>();
  const current = value ?? own;
  const shown = hover ?? current;
  const stars = (index: number) => <span className="wui-star" style={{ '--part': clamp(shown - index, 0, 1) } as ComponentProps<'span'>['style']}><StarIcon size={size} /><StarIcon size={size} /></span>;
  if (!onChange) return <span className={cx('wui-rating', className)} role="img" aria-label={`${label}: ${current} of ${max}`}>{Array.from({ length: max }, (_, index) => <span key={index}>{stars(index)}</span>)}</span>;
  return (
    <span className={cx('wui-rating', className)} role="radiogroup" aria-label={label} onPointerLeave={() => setHover(undefined)}>
      {Array.from({ length: max }, (_, index) => (
        <button key={index} type="button" role="radio" aria-checked={current === index + 1} aria-label={`${index + 1} of ${max}`} tabIndex={index === Math.max(0, Math.ceil(current) - 1) ? 0 : -1} onPointerEnter={() => setHover(index + 1)} onClick={() => { const next = current === index + 1 ? 0 : index + 1; setOwn(next); onChange(next); }} onKeyDown={(event) => {
          const move = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
          if (!move) return;
          event.preventDefault();
          const next = clamp(current + move, 1, max);
          setOwn(next);
          onChange(next);
          (event.currentTarget.parentElement!.children[next - 1] as HTMLElement).focus();
        }}>{stars(index)}</button>
      ))}
    </span>
  );
}

export interface ToggleProps extends Omit<ComponentProps<'button'>, 'onChange'> {
  /** Whether it is on, when you keep it yourself. */
  pressed?: boolean;
  /** Gets the new state. */
  onChange?: (pressed: boolean) => void;
  /** Stands before the label. */
  icon?: ReactNode;
}

/** A button that stays pressed, such as bold or favorite. */
export function Toggle({ pressed, onChange, onClick, icon, className, children, ...props }: ToggleProps) {
  const [own, setOwn] = useState(false);
  const isOn = pressed ?? own;
  return <button type="button" className={cx('wui-toggle', className)} aria-pressed={isOn} {...props} onClick={(event) => { onClick?.(event); setOwn(!isOn); onChange?.(!isOn); }}>{icon}{children}</button>;
}
