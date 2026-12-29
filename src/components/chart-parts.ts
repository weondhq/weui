import { useEffect, useRef, useState } from 'react';
import type { ColorName } from '../colors/scales.js';

/** What the charts take when no color is named. Neighbors differ in brightness too, not only in color. */
export const CHART_COLORS: readonly ColorName[] = ['purple', 'coral', 'teal', 'amber', 'sky', 'pink', 'lime', 'violet', 'cyan', 'orange'];
export const plain = (value: number) => value.toLocaleString('en-US');

/** The width of an element. Starts with a guess, so that a server can draw too. */
export function useWidth<T extends HTMLElement>(guess = 640) {
  const element = useRef<T>(null);
  const [width, setWidth] = useState(guess);
  useEffect(() => {
    if (!element.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(80, Math.round(entry!.contentRect.width))));
    observer.observe(element.current);
    return () => observer.disconnect();
  }, []);
  return [element, width] as const;
}

/** Round numbers from zero to a little above the largest value. */
export function ticks(top: number, wanted = 4) {
  if (top <= 0) return [0, 1];
  const rough = top / wanted;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((size) => size >= rough)!;
  return Array.from({ length: Math.ceil(top / step - 1e-9) + 1 }, (_, index) => +(index * step).toPrecision(12));
}

export type Point = readonly [x: number, y: number];
const n = (value: number) => +value.toFixed(1);
/** A line through all points. Smooth never rises above or falls below them. */
export function linePath(points: readonly Point[], curve: 'smooth' | 'straight' | 'step') {
  if (points.length === 0) return '';
  let path = `M${n(points[0]![0])} ${n(points[0]![1])}`;
  if (curve !== 'smooth' || points.length < 3) {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i]!;
      const half = (points[i - 1]![0] + x) / 2;
      path += curve === 'step' ? `H${n(half)}V${n(y)}H${n(x)}` : `L${n(x)} ${n(y)}`;
    }
    return path;
  }
  const slope = points.slice(1).map(([x, y], i) => (y - points[i]![1]) / (x - points[i]![0] || 1));
  const tangent = points.map((_, i) => {
    const before = slope[i - 1];
    const after = slope[i];
    if (before === undefined) return after!;
    if (after === undefined) return before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    const third = (x1 - x0) / 3;
    path += `C${n(x0 + third)} ${n(y0 + tangent[i - 1]! * third)} ${n(x1 - third)} ${n(y1 - tangent[i]! * third)} ${n(x1)} ${n(y1)}`;
  }
  return path;
}
