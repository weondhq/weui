'use client';
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { CheckIcon, CloseIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { useSlide } from './use-slide.js';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  /** What is chosen. */
  label: ReactNode;
  /** One sentence below the label. */
  hint?: ReactNode;
  /** The look: a box with a text, or a card around both. @default 'default' */
  variant?: 'default' | 'card';
  /** Some, but not all, of what belongs to it is chosen. @default false */
  indeterminate?: boolean;
}

/** Yes or no, or several of many. It counts when the form is sent. */
export function Checkbox({ label, hint, variant = 'default', indeterminate = false, className, style, ...props }: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cx('wui-choice', className)} data-card={variant === 'card' || undefined} style={style}>
      <input ref={input} type="checkbox" className="wui-box" aria-describedby={hint ? id : undefined} {...props} />
      <span>{label}{hint && <small id={id}>{hint}</small>}</span>
    </label>
  );
}

export interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'role'> {
  /** What is on or off. */
  label: ReactNode;
  /** One sentence below the label. */
  hint?: ReactNode;
  /** Shows a check or a cross on the switch, for people who do not see its color. @default false */
  showIcons?: boolean;
  /** Puts the switch at the right end of the row, as in a list of settings. @default false */
  labelFirst?: boolean;
}

/** Turns something on or off at once, without a button to save it. */
export function Switch({ label, hint, showIcons = false, labelFirst = false, className, style, ...props }: SwitchProps) {
  const id = useId();
  const control = <input type="checkbox" role="switch" className="wui-switch" aria-describedby={hint ? id : undefined} {...props} />;
  return (
    <label className={cx('wui-choice', labelFirst && 'wui-choice--row', className)} style={style}>
      {showIcons ? <span className="wui-switch-icons">{control}<CloseIcon strokeWidth={2.6} /><CheckIcon strokeWidth={2.6} /></span> : control}
      <span>{label}{hint && <small id={id}>{hint}</small>}</span>
    </label>
  );
}

export interface ChoiceOption<T extends string = string> {
  value: T;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  /** The question. */
  label: ReactNode;
  /** `value` and `label`, and if needed `hint` and `disabled`. */
  options: readonly ChoiceOption<T>[];
  /** The chosen value, when you keep it yourself. */
  value?: T;
  /** The value at the start, when the group keeps it. */
  defaultValue?: T;
  /** Gets the chosen value. */
  onChange?: (value: T) => void;
  /** Name in the form. */
  name?: string;
  /** Cards give every option a frame, chips take the least room. @default 'list' */
  variant?: 'list' | 'cards' | 'chips';
  className?: string;
}

/** One of a few options that should all be seen. */
export function RadioGroup<T extends string>({ label, options, value, defaultValue, onChange, name, variant = 'list', className }: RadioGroupProps<T>) {
  const id = useId();
  return (
    <fieldset className={cx('wui-radios', className)} data-variant={variant}>
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <label className="wui-choice" key={option.value}>
            <input
              type="radio"
              className="wui-box"
              name={name ?? id}
              value={option.value}
              disabled={option.disabled}
              aria-describedby={option.hint ? `${id}-${option.value}` : undefined}
              onChange={() => onChange?.(option.value)}
              {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
            />
            <span>{option.label}{option.hint && <small id={`${id}-${option.value}`}>{option.hint}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface SegmentedControlProps<T extends string = string> {
  /** What is switched. Only for screen readers. */
  label: string;
  /** Two to five options with `value` and `label`. */
  options: readonly ChoiceOption<T>[];
  /** The chosen value, when you keep it yourself. */
  value?: T;
  /** The value at the start, when the control keeps it. */
  defaultValue?: T;
  /** Gets the chosen value. */
  onChange?: (value: T) => void;
  /** 32 or 40 pixels high. @default 'medium' */
  size?: 'small' | 'medium';
  className?: string;
}

/** Switches between a few views or values in a small space. */
export function SegmentedControl<T extends string>({ label, options, value, defaultValue, onChange, size = 'medium', className }: SegmentedControlProps<T>) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const chosen = value ?? own;
  const list = useRef<HTMLDivElement>(null);
  useSlide(list, 'label:has(:checked)', chosen);
  return (
    <div ref={list} className={cx('wui-segments', className)} role="radiogroup" aria-label={label} data-size={size}>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={id}
            value={option.value}
            checked={option.value === chosen}
            disabled={option.disabled}
            onChange={() => {
              setOwn(option.value);
              onChange?.(option.value);
            }}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
