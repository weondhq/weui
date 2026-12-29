'use client';
import { useId, useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from 'react';
import type { ColorName } from '../colors/scales.js';
import { CHART_COLORS, linePath, plain, ticks, useWidth, type Point } from './chart-parts.js';
import { colorVars } from './color-vars.js';
import { cx } from './cx.js';

export interface ChartSeries {
  name: string;
  /** One value per label. */
  values: readonly number[];
  color?: ColorName;
  /** Draws a broken line without an area, such as for the time before. */
  dashed?: boolean;
}

const AXIS = 44;
const BELOW = 26;

/** The names of the series. Pressing one hides or shows it. */
export function ChartLegend({ series, hidden, onToggle }: { series: readonly { name: string; color: ColorName }[]; hidden: ReadonlySet<string>; onToggle?: (name: string) => void }) {
  return (
    <div className="wui-chart-legend">
      {series.map(({ name, color }) => <button key={name} type="button" aria-pressed={!hidden.has(name)} style={colorVars(color)} onClick={() => onToggle?.(name)}><i aria-hidden="true" />{name}</button>)}
    </div>
  );
}
export function useHidden() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const toggle = (name: string, all: number) => setHidden((current) => {
    const next = new Set(current);
    if (!next.delete(name)) next.add(name);
    return next.size === all ? new Set() : next;
  });
  return [hidden, toggle] as const;
}

export interface AreaChartProps extends Omit<ComponentProps<'figure'>, 'children'> {
  /** What the chart shows, in one sentence. Screen readers say it. */
  label: string;
  /** What stands below, such as days or hours. */
  labels: readonly string[];
  /** One or more lines: `name`, `values`, and if needed `color` and `dashed`. */
  series: readonly ChartSeries[];
  /** The look: a tinted area, only lines, or columns of dots. @default 'area' */
  variant?: 'area' | 'line' | 'dots';
  /** How the points are joined. @default 'smooth' */
  curve?: 'smooth' | 'straight' | 'step';
  /** Height in pixels. @default 260 */
  height?: number;
  /** Writes a value, for example with a unit. */
  format?: (value: number) => string;
  /** Names of the series above the chart. Pressing one hides it. @default false */
  legend?: boolean;
  /** Numbers at the left and lines behind the chart. @default true */
  grid?: boolean;
}

/** How numbers went over time. The pointer, a finger or the arrow keys show the values of one moment. */
export function AreaChart({ label, labels, series, variant = 'area', curve = 'smooth', height = 260, format = plain, legend = false, grid = true, className, ...props }: AreaChartProps) {
  const id = useId();
  const [frame, width] = useWidth<HTMLDivElement>();
  const [at, setAt] = useState<number | null>(null);
  const [hidden, toggle] = useHidden();
  const named = series.map((entry, index) => ({ ...entry, color: entry.color ?? CHART_COLORS[index % CHART_COLORS.length]! }));
  const shown = named.filter(({ name }) => !hidden.has(name));
  const steps = ticks(Math.max(0, ...shown.flatMap(({ values }) => values)));
  const top = steps.at(-1)!;
  const left = grid ? AXIS : 0;
  const inner = Math.max(10, width - left - 8);
  const bottom = height - BELOW;
  const xOf = (index: number) => left + (labels.length < 2 ? inner / 2 : (index / (labels.length - 1)) * inner);
  const yOf = (value: number) => 10 + (1 - value / top) * (bottom - 10);
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(inner / 74))));

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setAt(Math.min(labels.length - 1, Math.max(0, Math.round(((event.clientX - box.left - left) / inner) * (labels.length - 1)))));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowRight: (at ?? -1) + 1, ArrowLeft: (at ?? labels.length) - 1, Home: 0, End: labels.length - 1 }[event.key];
    if (event.key === 'Escape') setAt(null);
    if (next === undefined) return;
    event.preventDefault();
    setAt(Math.min(labels.length - 1, Math.max(0, next)));
  };

  const size = 11;
  const columns = Math.max(1, Math.floor(inner / size));
  const rows = Math.max(1, Math.floor((bottom - 10) / size));
  /** For columns of dots: the value at any place between two points. */
  const between = (values: readonly number[], share: number) => {
    const place = share * (values.length - 1);
    const low = Math.floor(place);
    return values[low]! + ((values[Math.min(values.length - 1, low + 1)] ?? 0) - values[low]!) * (place - low);
  };

  return (
    <figure className={cx('wui-chart', className)} {...props}>
      {legend && <ChartLegend series={named} hidden={hidden} onToggle={(name) => toggle(name, named.length)} />}
      <div ref={frame} className="wui-chart-frame" style={{ height }} tabIndex={0} role="group" aria-label={label} aria-describedby={`${id}-now`} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={onKeyDown}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {grid && steps.map((value) => <g key={value} className="wui-chart-line"><line x1={left} x2={width} y1={yOf(value)} y2={yOf(value)} /><text x={left - 10} y={yOf(value)} dy="0.35em" textAnchor="end">{format(value)}</text></g>)}
          {labels.map((name, index) => index % every === 0 && <text key={index} x={xOf(index)} y={height - 6} textAnchor={index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle'}>{name}</text>)}
          {shown.map(({ name, values, color, dashed }, order) => {
            if (variant === 'dots') {
              return (
                <g key={name} style={colorVars(color)} className="wui-chart-dots">
                  {Array.from({ length: columns }, (_, column) => {
                    const filled = Math.round((between(values, columns < 2 ? 0 : column / (columns - 1)) / top) * rows);
                    const isNear = at !== null && Math.abs(column / (columns - 1 || 1) - at / (labels.length - 1 || 1)) < 0.6 / (labels.length - 1 || 1);
                    return Array.from({ length: Math.max(filled, order === 0 ? rows : 0) }, (_, row) => (
                      <circle key={`${column} ${row}`} cx={left + size / 2 + column * size} cy={bottom - size / 2 - row * size} r={row < filled ? 3.4 : 1} data-state={row >= filled ? 'empty' : row === filled - 1 ? 'top' : isNear ? 'near' : undefined} style={{ animationDelay: `${column * 9 + row * 14}ms` }} />
                    ));
                  })}
                </g>
              );
            }
            const points = values.map((value, index): Point => [xOf(index), yOf(value)]);
            const line = linePath(points, curve);
            const area = `${line}L${xOf(values.length - 1).toFixed(1)} ${bottom}L${xOf(0).toFixed(1)} ${bottom}Z`;
            return (
              <g key={name} style={colorVars(color)} data-dashed={dashed || undefined}>
                {variant === 'area' && !dashed && <path className="wui-chart-area" d={area} style={{ d: `path("${area}")` } as ComponentProps<'path'>['style']} />}
                <path className="wui-chart-stroke" d={line} pathLength={dashed ? undefined : 1} style={{ d: `path("${line}")` } as ComponentProps<'path'>['style']} />
              </g>
            );
          })}
          {at !== null && variant !== 'dots' && (
            <g className="wui-chart-cursor">
              <line x1={xOf(at)} x2={xOf(at)} y1={6} y2={bottom} />
              {shown.map(({ name, values, color }) => <circle key={name} cx={xOf(at)} cy={yOf(values[at] ?? 0)} r="4.5" style={colorVars(color)} />)}
            </g>
          )}
        </svg>
        <div id={`${id}-now`} className="wui-chart-tip" role="status" data-show={at !== null || undefined} style={{ '--x': `${at === null ? width / 2 : xOf(at)}px`, '--wide': `${width}px`, '--side': at !== null && xOf(at) > width / 2 ? -1 : 0 } as ComponentProps<'div'>['style']}>
          {at !== null && <><strong>{labels[at]}</strong>{shown.map(({ name, values, color }) => <span key={name} style={colorVars(color)}><i aria-hidden="true" />{name}<b>{format(values[at] ?? 0)}</b></span>)}</>}
        </div>
      </div>
    </figure>
  );
}
