'use client';
import { useRef, type ComponentProps, type ReactNode } from 'react';
import { ChevronDownIcon, CloseIcon, SearchIcon } from '../assets/icons.js';
import type { ControlSize } from './button.js';
import { cx } from './cx.js';
import { useField } from './field.js';
import { Kbd } from './kbd.js';

/** Line has a frame, soft a tinted area, and underline only a line below. */
export type InputKind = 'line' | 'soft' | 'underline';

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** The look: a frame, a tinted area, or a line below. @default 'line' */
  kind?: InputKind;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
  /** Stands inside, before the text: an icon or a fixed part such as `https://`. */
  before?: ReactNode;
  /** Stands inside, after the text. */
  after?: ReactNode;
}

/** One line of text. */
export function Input({ kind = 'line', size = 'medium', before, after, className, style, ...props }: InputProps) {
  const field = useField(props);
  return (
    <span className={cx('wui-input', className)} data-kind={kind} data-size={size} style={style}>
      {before && <span className="wui-input-side">{before}</span>}
      <input {...field} />
      {after && <span className="wui-input-side">{after}</span>}
    </span>
  );
}

export interface SearchInputProps extends Omit<ComponentProps<'input'>, 'size' | 'value' | 'onChange' | 'type'> {
  /** What is searched. Placeholder and name for screen readers. */
  label: string;
  /** The text in the field. */
  value: string;
  /** Gets the new text, also when the text is cleared. */
  onChange: (value: string) => void;
  /** The look: a frame, a tinted area, or a line below. @default 'line' */
  kind?: InputKind;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
  /** Keys that lead here, shown while the field is empty. */
  keys?: string | string[];
}

/** Searches a list. Escape and the cross clear it. */
export function SearchInput({ label, value, onChange, kind = 'line', size = 'medium', keys, className, style, ...props }: SearchInputProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <span className={cx('wui-input', className)} data-kind={kind} data-size={size} style={style}>
      <span className="wui-input-side"><SearchIcon /></span>
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && value) {
            event.preventDefault();
            onChange('');
          }
        }}
        {...props}
      />
      {value ? (
        <button type="button" className="wui-input-clear" aria-label="Clear" onClick={() => { onChange(''); input.current?.focus(); }}><CloseIcon size={14} /></button>
      ) : keys ? <span className="wui-input-side"><Kbd keys={keys} /></span> : null}
    </span>
  );
}

export interface TextareaProps extends ComponentProps<'textarea'> {
  /** The look: a frame, a tinted area, or a line below. @default 'line' */
  kind?: InputKind;
  /** Grows with the text, where the browser can. @default false */
  isGrowing?: boolean;
}

/** Several lines of text. */
export function Textarea({ kind = 'line', isGrowing = false, rows = 4, className, ...props }: TextareaProps) {
  return <textarea className={cx('wui-textarea', isGrowing && 'is-growing', className)} data-kind={kind} rows={rows} {...useField(props)} />;
}

export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  /** `option` elements. */
  children: ReactNode;
  /** The look: a frame, a tinted area, or a line below. @default 'line' */
  kind?: InputKind;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
}

/** One of several values. It opens the menu of the device, so it works well on phones. */
export function Select({ kind = 'line', size = 'medium', className, style, children, ...props }: SelectProps) {
  const field = useField(props);
  return (
    <span className={cx('wui-input', 'wui-select', className)} data-kind={kind} data-size={size} style={style}>
      <select {...field}>{children}</select>
      <ChevronDownIcon size={14} />
    </span>
  );
}
