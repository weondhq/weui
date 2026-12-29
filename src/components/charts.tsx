import type { ComponentProps } from 'react';
import { cx } from './cx.js';

const BLOCKS = 24;

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What is measured. */
  label: string;
  /** How much is used. */
  value: number;
  /** The limit. @default 100 */
  max?: number;
  /** The look: small blocks, one line, a ring with the share in it, or a field of dots. @default 'segments' */
  variant?: 'segments' | 'bar' | 'ring' | 'dots';
  /** Writes both numbers, for example with a unit. */
  format?: (value: number) => string;
}

/** How much of a limit is used. It turns amber at 80% and red at the limit. */
export function Progress({ label, value, max = 100, variant = 'segments', format = (n) => n.toLocaleString('en-US'), className, ...props }: ProgressProps) {
  const share = max > 0 ? Math.max(0, value / max) : 0;
  // A little use shows one block, and only the full limit fills all of them.
  const filled = value <= 0 ? 0 : share >= 1 ? BLOCKS : Math.min(BLOCKS - 1, Math.max(1, Math.round(share * BLOCKS)));
  const text = `${format(value)} of ${format(max)}`;
  const meter = { role: 'meter', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': Math.min(value, max), 'aria-valuetext': text };
  return (
    <div className={cx('wui-progress', className)} data-variant={variant} data-level={share >= 1 ? 'full' : share >= 0.8 ? 'high' : undefined} {...props}>
      <div><span>{label}</span><span>{text}</span></div>
      {variant === 'segments' && <div {...meter}>{Array.from({ length: BLOCKS }, (_, index) => <i key={index} data-on={index < filled || undefined} style={{ transitionDelay: `${index * 12}ms` }} />)}</div>}
      {variant === 'bar' && <div {...meter}><i style={{ width: `${Math.min(1, share) * 100}%` }} /></div>}
      {variant === 'dots' && <div {...meter}>{Array.from({ length: 160 }, (_, index) => <i key={index} data-on={index < Math.round(Math.min(1, share) * 160) || undefined} style={{ animationDelay: `${index * 4}ms` }} />)}</div>}
      {variant === 'ring' && (
        <div {...meter}>
          <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" /><circle cx="22" cy="22" r="19" pathLength="1" strokeDasharray={`${Math.min(1, share)} 1`} /></svg>
          <span>{Math.round(share * 100)}%</span>
        </div>
      )}
    </div>
  );
}

export interface Bar {
  value: number;
  /** Shows when the pointer rests on the bar. */
  label?: string;
  /** @default 'neutral' */
  tone?: 'neutral' | 'strong' | 'busy' | 'bad';
}

export interface SparkBarsProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the chart says, in one sentence. Screen readers say it. */
  label: string;
  /** From the oldest to the newest. */
  bars: readonly Bar[];
  /** Height in pixels. @default 40 */
  height?: number;
}

/** A few values next to each other, such as the last ten builds. */
export function SparkBars({ label, bars, height = 40, className, style, ...props }: SparkBarsProps) {
  const top = Math.max(1, ...bars.map(({ value }) => value));
  return (
    <div className={cx('wui-spark-bars', className)} role="img" aria-label={label} style={{ height, ...style }} {...props}>
      {bars.map(({ value, label: title, tone = 'neutral' }, index) => <i key={index} title={title} data-tone={tone} style={{ height: `${Math.max(4, (value / top) * 100)}%`, animationDelay: `${index * 30}ms` }} />)}
    </div>
  );
}

export interface SparklineProps extends Omit<ComponentProps<'svg'>, 'values'> {
  /** What the line says, in one sentence. Screen readers say it. */
  label: string;
  /** From the oldest to the newest. */
  values: readonly number[];
  /** Width in pixels. @default 120 */
  width?: number;
  /** Height in pixels. @default 32 */
  height?: number;
}

/** The way a number went, without axes. */
export function Sparkline({ label, values, width = 120, height = 32, className, ...props }: SparklineProps) {
  const top = Math.max(...values, 0);
  const low = Math.min(...values, top);
  const line = values
    .map((value, index) => `${((index / Math.max(1, values.length - 1)) * width).toFixed(1)} ${(height - 1.5 - ((value - low) / (top - low || 1)) * (height - 3)).toFixed(1)}`)
    .join('L');
  return (
    <svg className={cx('wui-sparkline', className)} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} {...props}>
      {values.length > 1 && <><path className="wui-sparkline-area" d={`M0 ${height}L${line}L${width} ${height}Z`} /><path d={`M${line}`} pathLength="1" /></>}
    </svg>
  );
}
