'use client';
import { useState } from 'react';
import { cx } from './cx.js';
import { useField } from './field.js';

export interface CodeInputProps {
  /** How many characters the code has. @default 6 */
  length?: number;
  /** The code, when you keep it yourself. */
  value?: string;
  /** Gets the code while it is typed. */
  onChange?: (code: string) => void;
  /** Gets the code when all characters are there. */
  onComplete?: (code: string) => void;
  /** What the code is for. Leave it out inside of a `Field`. */
  label?: string;
  /** Digits only, or also letters. @default 'digits' */
  characters?: 'digits' | 'all';
  /** Whether it can be used. @default false */
  disabled?: boolean;
  className?: string;
}

/** A code from an email or an app. It is one field, so pasting and filling in from the phone work. */
export function CodeInput({ length = 6, value, onChange, onComplete, label, characters = 'digits', disabled, className }: CodeInputProps) {
  const [own, setOwn] = useState('');
  const code = value ?? own;
  const field = useField<{ id?: string; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling' }>({});
  return (
    <span className={cx('wui-code-input', className)}>
      <input
        {...field}
        value={code}
        aria-label={label}
        disabled={disabled}
        maxLength={length}
        inputMode={characters === 'digits' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        spellCheck={false}
        onChange={(event) => {
          const next = event.target.value.replace(characters === 'digits' ? /\D/g : /[^a-z\d]/gi, '').slice(0, length).toUpperCase();
          setOwn(next);
          onChange?.(next);
          if (next.length === length && next !== code) onComplete?.(next);
        }}
      />
      {Array.from({ length }, (_, index) => <span key={index} aria-hidden="true" data-next={index === Math.min(code.length, length - 1) || undefined}>{code[index]}</span>)}
    </span>
  );
}
