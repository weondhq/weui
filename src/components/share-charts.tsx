'use client';
import { useState, type ComponentProps, type ReactNode } from 'react';
import type { ColorName } from '../colors/scales.js';
import { CHART_COLORS, plain } from './chart-parts.js';
import { colorVars } from './color-vars.js';
import { cx } from './cx.js';

export interface ShareItem {
  name: string;
  value: number;
  color?: ColorName;
}

export interface DonutChartProps extends Omit<ComponentProps<'figure'>, 'children'> {
  /** What the chart shows. Stands in the middle while nothing is chosen. */
  label: string;
  /** `name` and `value` of every part, and if needed `color`. */
  items: readonly ShareItem[];
  /** The look: a ring, half a ring, or a ring of small dots. @default 'ring' */
  variant?: 'ring' | 'half' | 'dots';
  /** Width in pixels. @default 200 */
  size?: number;
  /** Writes a value, for example with a unit. */
  format?: (value: number) => string;
}

const place = (share: number, radius: number, half: boolean) => {
  const angle = (half ? Math.PI + share * Math.PI : share * 2 * Math.PI - Math.PI / 2);
  return `${(100 + Math.cos(angle) * radius).toFixed(2)} ${(100 + Math.sin(angle) * radius).toFixed(2)}`;
};

/** Parts of a whole. A part comes forward under the pointer and shows its number in the middle. */
export function DonutChart({ label, items, variant = 'ring', size = 200, format = plain, className, ...props }: DonutChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const all = items.reduce((sum, { value }) => sum + value, 0) || 1;
  const half = variant === 'half';
  let sum = 0;
  const parts = items.map((item, index) => {
    const from = sum / all;
    sum += item.value;
    return { ...item, from, to: sum / all, color: item.color ?? CHART_COLORS[index % CHART_COLORS.length]! };
  });
  const chosen = at === null ? null : parts[at]!;
  const dots = 60;
  return (
    <figure className={cx('wui-donut', className)} data-variant={variant} {...props}>
      <div style={{ width: size, height: half ? size * 0.56 : size }} onPointerLeave={() => setAt(null)}>
        <svg viewBox={half ? '0 0 200 112' : '0 0 200 200'} role="img" aria-label={`${label}: ${parts.map(({ name, from, to }) => `${name} ${Math.round((to - from) * 100)}%`).join(', ')}`}>
          {variant === 'dots'
            ? Array.from({ length: dots }, (_, index) => {
              const share = (index + 0.5) / dots;
              const part = parts.findIndex(({ to }) => share <= to);
              const [x, y] = place(share, 86, false).split(' ');
              return <circle key={index} cx={x} cy={y} r={at === part ? 5.4 : 3.8} style={{ ...colorVars(parts[part]?.color ?? 'gray'), animationDelay: `${index * 14}ms` }} data-dim={(at !== null && at !== part) || undefined} onPointerEnter={() => setAt(part)} />;
            })
            : parts.map(({ name, from, to, color }, index) => {
              const gap = parts.length > 1 ? Math.min(0.004, (to - from) / 4) : 0;
              const end = Math.min(to - gap, from + gap + 0.9999);
              return <path key={name} d={`M${place(from + gap, 84, half)}A84 84 0 ${(end - from) * (half ? 0.5 : 1) > 0.5 ? 1 : 0} 1 ${place(end, 84, half)}`} pathLength="1" style={{ ...colorVars(color), animationDelay: `${index * 90}ms` }} data-on={at === index || undefined} data-dim={(at !== null && at !== index) || undefined} onPointerEnter={() => setAt(index)} />;
            })}
        </svg>
        <span key={chosen?.name ?? ''} aria-hidden="true"><b>{chosen ? `${Math.round((chosen.to - chosen.from) * 100)}%` : format(sum)}</b>{chosen?.name ?? label}</span>
      </div>
      <ul onPointerLeave={() => setAt(null)}>
        {parts.map(({ name, value, color }, index) => <li key={name} style={colorVars(color)} data-dim={(at !== null && at !== index) || undefined} onPointerEnter={() => setAt(index)}><i aria-hidden="true" /><span>{name}</span><b>{format(value)}</b></li>)}
      </ul>
    </figure>
  );
}

export interface BarListProps extends Omit<ComponentProps<'ol'>, 'children' | 'color' | 'onSelect'> {
  /** What is listed. Only for screen readers. */
  label: string;
  /** `name` and `value` of every row, and if needed `href` and `icon`. */
  items: readonly { name: string; value: number; href?: string; icon?: ReactNode }[];
  /** Any of the thirty colors. @default 'purple' */
  color?: ColorName;
  /** Writes a value, for example with a unit. */
  format?: (value: number) => string;
  /** Gets the name of the row that was pressed, for example to filter by it. */
  onSelect?: (name: string) => void;
  /** The name of the chosen row. The others step back. */
  value?: string;
}

/** The largest entries, such as pages or countries. The length of a bar shows its share of the first one. */
export function BarList({ label, items, color = 'purple', format = plain, onSelect, value, className, style, ...props }: BarListProps) {
  const top = Math.max(1, ...items.map((item) => item.value));
  const all = items.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <ol className={cx('wui-bar-list', className)} aria-label={label} style={{ ...colorVars(color), ...style }} {...props}>
      {items.map((item, index) => {
        const content = <><i aria-hidden="true" style={{ width: `${(item.value / top) * 100}%`, animationDelay: `${index * 45}ms` }} />{item.icon}<span>{item.name}</span><small>{Math.round((item.value / all) * 100)}%</small><b>{format(item.value)}</b></>;
        const isDim = value !== undefined && value !== item.name;
        return (
          <li key={item.name} data-dim={isDim || undefined}>
            {onSelect ? <button type="button" aria-pressed={value === item.name} onClick={() => onSelect(item.name)}>{content}</button> : item.href ? <a href={item.href}>{content}</a> : <div>{content}</div>}
          </li>
        );
      })}
    </ol>
  );
}

export interface FunnelChartProps extends Omit<ComponentProps<'ol'>, 'children' | 'color'> {
  /** What the steps lead to. Only for screen readers. */
  label: string;
  /** `name` and `value` of every step, from the first to the last. */
  items: readonly { name: string; value: number }[];
  /** Any of the thirty colors. @default 'purple' */
  color?: ColorName;
  /** Writes a value, for example with a unit. */
  format?: (value: number) => string;
}

/** How many people go on from step to step, and where they leave. */
export function FunnelChart({ label, items, color = 'purple', format = plain, className, style, ...props }: FunnelChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(1, items[0]?.value ?? 1);
  return (
    <ol className={cx('wui-funnel', className)} aria-label={label} style={{ ...colorVars(color), ...style }} onPointerLeave={() => setAt(null)} {...props}>
      {items.map(({ name, value }, index) => {
        const next = items[index + 1]?.value ?? value;
        const [from, to] = [value / top, next / top].map((share) => 50 - share * 44) as [number, number];
        const shape = `polygon(0 ${from}%, 34% ${from}%, 100% ${to}%, 100% ${100 - to}%, 34% ${100 - from}%, 0 ${100 - from}%)`;
        const before = items[index - 1]?.value;
        return (
          <li key={name} data-dim={(at !== null && at !== index) || undefined} onPointerEnter={() => setAt(index)}>
            <span>{name}</span>
            <b>{format(value)}</b>
            <small>{before === undefined ? 'Start' : `${Math.round((value / before) * 100)}% went on`}</small>
            <div aria-hidden="true"><i style={{ clipPath: shape, opacity: 1 - index * (0.6 / items.length), animationDelay: `${index * 110}ms` }} /></div>
          </li>
        );
      })}
    </ol>
  );
}

export interface HeatmapProps extends Omit<ComponentProps<'figure'>, 'children' | 'color'> {
  /** What the map shows, in one sentence. Screen readers say it. */
  label: string;
  /** The rows, such as days. */
  rows: readonly string[];
  /** The columns, such as hours. Empty names leave a gap below. */
  columns: readonly string[];
  /** One list per row, with a value per column. */
  values: readonly (readonly number[])[];
  /** Any of the thirty colors. @default 'purple' */
  color?: ColorName;
  /** Writes a value, for example with a unit. */
  format?: (value: number) => string;
  /** Names the place under the pointer, from its row and column. */
  describe?: (row: number, column: number) => string;
}

/** When something happens most, such as visits by day and hour. */
export function Heatmap({ label, rows, columns, values, color = 'purple', format = plain, describe = (row, column) => `${rows[row]} ${columns[column]}`, className, style, ...props }: HeatmapProps) {
  const [at, setAt] = useState<readonly [number, number] | null>(null);
  const top = Math.max(1, ...values.flat());
  return (
    <figure className={cx('wui-heatmap', className)} style={{ ...colorVars(color), '--columns': columns.length, ...style } as ComponentProps<'figure'>['style']} role="img" aria-label={label} onPointerLeave={() => setAt(null)} {...props}>
      {rows.map((name, row) => (
        <div key={row}>
          <span>{name}</span>
          {columns.map((_, column) => {
            const share = (values[row]?.[column] ?? 0) / top;
            const level = share === 0 ? 0 : Math.min(5, Math.ceil(share * 5));
            return <i key={column} data-level={level} data-cross={(at && (at[0] === row || at[1] === column)) || undefined} style={{ animationDelay: `${(row + column) * 12}ms` }} onPointerEnter={() => setAt([row, column])} />;
          })}
        </div>
      ))}
      <div aria-hidden="true"><span />{columns.map((name, index) => <small key={index}>{name}</small>)}</div>
      <figcaption aria-hidden="true">{at ? <><b>{format(values[at[0]]?.[at[1]] ?? 0)}</b> {describe(...at)}</> : <>Less {[0, 1, 2, 3, 4, 5].map((level) => <i key={level} data-level={level} />)} More</>}</figcaption>
    </figure>
  );
}

export interface UptimeBarProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What was measured. */
  label: string;
  /** One entry per day, from the oldest to the newest: the share of time it worked, from 0 to 1, or null without a measurement. */
  days: readonly (number | null)[];
  /** Names a day, from how many days ago it was. */
  describe?: (daysAgo: number) => string;
}

/** Whether a service worked, day by day, as on a status page. */
export function UptimeBar({ label, days, describe = (ago) => (ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : `${ago} days ago`), className, ...props }: UptimeBarProps) {
  const [at, setAt] = useState<number | null>(null);
  const known = days.filter((day) => day !== null);
  const share = known.length ? known.reduce((sum, day) => sum + day, 0) / known.length : null;
  // Rounded down, because 99.999% is not 100%.
  const write = (value: number | null) => (value === null ? 'No data' : value === 1 ? '100%' : `${(Math.floor(value * 10_000 + 1e-9) / 100).toFixed(2)}%`);
  return (
    <div className={cx('wui-uptime', className)} onPointerLeave={() => setAt(null)} {...props}>
      <div><strong>{label}</strong><span>{at === null ? (share === null ? write(share) : `${write(share)} uptime`) : `${describe(days.length - 1 - at)}: ${write(days[at]!)}`}</span></div>
      <div role="img" aria-label={`${label}: ${write(share)} in ${days.length} days`}>
        {days.map((day, index) => <i key={index} data-state={day === null ? 'unknown' : day >= 0.999 ? 'good' : day >= 0.97 ? 'fair' : 'bad'} style={{ animationDelay: `${index * 7}ms` }} onPointerEnter={() => setAt(index)} />)}
      </div>
    </div>
  );
}
