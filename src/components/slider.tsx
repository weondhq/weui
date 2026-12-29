'use client';
import { useState, type ComponentProps } from 'react';
import { cx } from './cx.js';
import { useField } from './field.js';

export interface SliderProps extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'> {
  /** The value, when you keep it yourself. */
  value?: number;
  /** The value at the start, when the slider keeps it. */
  defaultValue?: number;
  /** Gets the new value while it moves. */
  onChange?: (value: number) => void;
  /** The lower end. @default 0 */
  min?: number;
  /** The upper end. @default 100 */
  max?: number;
  /** The look: one line, or small blocks that light up. @default 'line' */
  variant?: 'line' | 'blocks';
  /** Shows the value next to the slider, written this way. */
  format?: (value: number) => string;
}

/** A value between two ends, where the exact number matters less. */
export function Slider({ value, defaultValue, onChange, min = 0, max = 100, variant = 'line', format, className, style, ...props }: SliderProps) {
  const [own, setOwn] = useState(defaultValue ?? min);
  const current = value ?? own;
  const field = useField(props);
  return (
    <span className={cx('wui-slider', className)} data-variant={variant} style={style}>
      <span>
        {variant === 'line'
          ? <i aria-hidden="true"><i style={{ width: `${((current - min) / (max - min || 1)) * 100}%` }} /></i>
          : <i aria-hidden="true">{Array.from({ length: 24 }, (_, index) => <b key={index} data-on={(index + 0.5) / 24 <= (current - min) / (max - min || 1) || undefined} />)}</i>}
        <input
          type="range"
          min={min}
          max={max}
          value={current}
          aria-valuetext={format?.(current)}
          onChange={(event) => {
            const next = event.target.valueAsNumber;
            setOwn(next);
            onChange?.(next);
          }}
          {...field}
        />
      </span>
      {format && <output>{format(current)}</output>}
    </span>
  );
}
