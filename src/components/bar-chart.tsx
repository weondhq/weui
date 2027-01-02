'use client';
import { useId, useState, type ComponentProps, type KeyboardEvent } from 'react';
import { ChartLegend, useHidden, type ChartSeries } from './area-chart.js';
import { CHART_COLORS, plain, ticks, useWidth } from './chart-parts.js';
import { colorVars } from './color-vars.js';
import { cx } from './cx.js';

export interface BarChartProps extends Omit<ComponentProps<'figure'>, 'children' | 'onSelect'> {
  /** What the chart shows, in one sentence. Screen readers say it. */
  label: string;
  /** What stands below the bars. */
  labels: readonly string[];
  /** One or more rows of values: `name`, `values`, and if needed `color`. */
  series: readonly Omit<ChartSeries, 'dashed'>[];
  /** The look: bars side by side, on top of each other, or made of small blocks. @default 'grouped' */
  variant?: 'grouped' | 'stacked' | 'blocks';
  /** Height in pixels. @default 260 */
  height?: number;
  /** Writes a value, for example with a unit. */
  format?: (value: number) => string;
  /** Names of the series above the chart. Pressing one hides it. @default false */
  legend?: boolean;
  /** Gets the place of the group that was pressed. The group stays marked. */
  onSelect?: (index: number | null) => void;
}

/** Compares numbers. The others step back while the pointer is on one, and pressing a group marks it. */
export function BarChart({ label, labels, series, variant = 'grouped', height = 260, format = plain, legend = false, onSelect, className, ...props }: BarChartProps) {
  const id = useId();
  const [frame, width] = useWidth<HTMLDivElement>();
  const [at, setAt] = useState<number | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [hidden, toggle] = useHidden();
  const named = series.map((entry, index) => ({ ...entry, color: entry.color ?? CHART_COLORS[index % CHART_COLORS.length]! }));
  const shown = named.filter(({ name }) => !hidden.has(name));
  const isStacked = variant !== 'grouped';
  const sums = labels.map((_, index) => (isStacked ? shown.reduce((sum, { values }) => sum + Math.max(0, values[index] ?? 0), 0) : Math.max(0, ...shown.map(({ values }) => values[index] ?? 0))));
  const steps = ticks(Math.max(0, ...sums));
  const top = steps.at(-1)!;
  const left = 44;
  const bottom = height - 26;
  const slot = Math.max(4, (width - left) / labels.length);
  const heightOf = (value: number) => (value / top) * (bottom - 10);
  const group = Math.min(slot * 0.72, isStacked ? 44 : 22 * shown.length);
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor((width - left) / 58))));
  const choose = (index: number | null) => {
    const next = index === chosen ? null : index;
    setChosen(next);
    onSelect?.(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowRight: (at ?? -1) + 1, ArrowLeft: (at ?? labels.length) - 1 }[event.key];
    if (event.key === 'Enter' && at !== null) choose(at);
    if (next === undefined) return;
    event.preventDefault();
    setAt(Math.min(labels.length - 1, Math.max(0, next)));
  };
  const marked = at ?? chosen;
  return (
    <figure className={cx('wui-chart', className)} {...props}>
      {legend && <ChartLegend series={named} hidden={hidden} onToggle={(name) => toggle(name, named.length)} />}
      <div ref={frame} className="wui-chart-frame" style={{ height }} tabIndex={0} role="group" aria-label={label} aria-describedby={`${id}-now`} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={onKeyDown}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {steps.map((value) => <g key={value} className="wui-chart-line"><line x1={left} x2={width} y1={bottom - heightOf(value)} y2={bottom - heightOf(value)} /><text x={left - 10} y={bottom - heightOf(value)} dy="0.35em" textAnchor="end">{format(value)}</text></g>)}
          {labels.map((name, index) => {
            const start = left + slot * index + (slot - group) / 2;
            let y = bottom;
            return (
              <g key={index} className="wui-chart-group" data-dim={(marked !== null && marked !== index) || undefined} onPointerEnter={() => setAt(index)} onPointerDown={() => choose(index)}>
                <rect className="wui-chart-hit" x={left + slot * index} y={0} width={slot} height={height} />
                {shown.map(({ name: row, values, color }, order) => {
                  const size = Math.max(values[index] ? 2 : 0, heightOf(Math.max(0, values[index] ?? 0))); // Nothing is drawn below the line, and a stack never gets higher than the chart.
                  const each = isStacked ? group : group / shown.length;
                  const x = isStacked ? start : start + each * order;
                  y -= isStacked ? size : 0;
                  const place = isStacked ? y : bottom - size;
                  const delay = { ...colorVars(color), animationDelay: `${index * 28}ms` };
                  if (variant !== 'blocks') return <rect key={row} className="wui-chart-bar" x={x + (isStacked ? 0 : 1)} y={place + (isStacked && order ? 0 : 0)} width={Math.max(1, each - (isStacked ? 0 : 2))} height={Math.max(0, size - (isStacked && order < shown.length - 1 ? 1.5 : 0))} style={delay} />;
                  const count = Math.round(size / 9);
                  return <g key={row} style={delay} className="wui-chart-blocks">{Array.from({ length: count }, (_, block) => <rect key={block} x={x} y={place + size - (block + 1) * 9 + 1} width={each} height={7} style={{ animationDelay: `${index * 28 + block * 22}ms` }} />)}</g>;
                })}
                {index % every === 0 && <text x={left + slot * (index + 0.5)} y={height - 6} textAnchor="middle">{name}</text>}
              </g>
            );
          })}
        </svg>
        <div id={`${id}-now`} className="wui-chart-tip" role="status" data-show={at !== null || undefined} style={{ '--x': `${left + slot * ((at ?? labels.length / 2) + 0.5)}px`, '--wide': `${width}px`, '--side': at !== null && at > labels.length / 2 ? -1 : 0 } as ComponentProps<'div'>['style']}>
          {at !== null && <><strong>{labels[at]}</strong>{shown.map(({ name, values, color }) => <span key={name} style={colorVars(color)}><i aria-hidden="true" />{name}<b>{format(values[at] ?? 0)}</b></span>)}</>}
        </div>
      </div>
    </figure>
  );
}
