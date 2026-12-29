'use client';
import { useRef, type ComponentProps } from 'react';
import { cx } from './cx.js';
import { toRgb, useShader, type Rgb } from './gl.js';

const FRAGMENT = `
precision highp float;
uniform vec2 size, grid, pointer;
uniform vec3 press;
uniform float cell, force, square;
uniform sampler2D light;
uniform vec4 colors[5];
void main() {
  vec2 at = gl_FragCoord.xy / cell;
  vec2 i = floor(at);
  if (i.x >= grid.x || i.y >= grid.y) discard;
  float value = texture2D(light, (i + 0.5) / grid).r;
  vec2 center = (i + 0.5) * cell;
  float near = length(center - pointer) / cell;
  value += force * 0.75 * exp(-near * near / 14.0);
  float ring = length(center - press.xy) / cell - press.z * 26.0;
  value += exp(-ring * ring / 5.0) * max(0.0, 1.0 - press.z * 1.1);
  float level = value < 0.07 ? 0.0 : value < 0.26 ? 1.0 : value < 0.48 ? 2.0 : value < 0.72 ? 3.0 : 4.0;
  vec4 color = level < 1.0 ? colors[0] : level < 2.0 ? colors[1] : level < 3.0 ? colors[2] : level < 4.0 ? colors[3] : colors[4];
  float radius = level < 1.0 ? 0.13 : level < 2.0 ? 0.33 : 0.34 + 0.06 * (level - 2.0);
  vec2 from = abs(fract(at) - 0.5);
  float distance = square > 0.5 ? max(from.x, from.y) : length(from);
  float edge = 0.75 / cell;
  float alpha = 1.0 - smoothstep(radius - edge, radius + edge, distance);
  if (level > 0.5 && level < 1.5) alpha *= smoothstep(radius - 0.12 - edge, radius - 0.12 + edge, distance);
  gl_FragColor = vec4(color.rgb, 1.0) * alpha * color.a;
}`;

type Draw = (x: number, y: number, time: number, ratio: number) => number;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The balls of a cloud, from the back to the front, on a stage that is 1.5 wide and 1 high. */
const BALLS = [[0.62, 0.36, 0.27], [1.0, 0.5, 0.24], [0.33, 0.58, 0.22], [1.2, 0.68, 0.18], [0.6, 0.66, 0.24], [0.92, 0.7, 0.2]] as const;
/** Land as ovals: how far east and north, how wide and high. */
const LAND = [[-1.7, 0.85, 0.62, 0.42], [-1.05, -0.3, 0.32, 0.6], [0.3, 0.1, 0.42, 0.62], [0.35, 0.9, 0.45, 0.25], [1.5, 0.8, 0.95, 0.42], [1.4, 0.3, 0.3, 0.3], [2.35, -0.45, 0.34, 0.24], [-0.75, 1.25, 0.25, 0.2]] as const;
/** Light comes from the upper left. */
const shade = (dx: number, dy: number) => clamp(0.14 + 0.98 * (-dx * 0.5 - dy * 0.62 + Math.sqrt(1 - dx * dx - dy * dy) * 0.4));

const SHAPES: Record<'cloud' | 'gate' | 'globe' | 'waves', Draw> = {
  cloud: (x, y, time, ratio) => {
    // As large as it fits.
    const size = Math.max(1.5 / ratio, 1);
    const px = 0.75 + (x - 0.5) * ratio * size;
    const py = 0.53 + (y - 0.5) * size + Math.sin(time * 0.9) * 0.014;
    if (py > 0.88) return 0;
    let value = 0;
    for (const [cx, cy, radius] of BALLS) {
      const dx = (px - cx) / radius;
      const dy = (py - cy) / radius;
      if (dx * dx + dy * dy < 1) value = Math.max(0.1, shade(dx, dy));
    }
    return value;
  },
  gate: (x, y, time, ratio) => {
    const px = Math.abs((x - 0.5) * ratio);
    const distance = y < 0.55 ? Math.hypot(px, (0.55 - y) * 1.0) : px;
    if (distance < 0.15) return 1;
    const wave = Math.cos((distance - time * 0.05) * 52);
    return wave > 0.1 ? clamp((wave - 0.1) * (1.15 - distance * 1.5)) : 0;
  },
  globe: (x, y, time, ratio) => {
    const px = (x - 0.5) * ratio / 0.43;
    const py = (y - 0.5) / 0.43;
    const inside = 1 - px * px - py * py;
    if (inside < 0) return 0;
    const z = Math.sqrt(inside);
    const turn = Math.atan2(px, z) + time * 0.35;
    const lat = Math.asin(clamp(py * 0.5 + 0.5) * 2 - 1);
    const isLand = LAND.some(([long, north, wide, high]) => {
      const away = (((turn - long) % 6.283) + 9.425) % 6.283 - 3.1416;
      return (away * Math.cos(lat) / wide) ** 2 + ((lat + north) / high) ** 2 < 1 + Math.sin(turn * 9 + lat * 7) * 0.28;
    });
    return clamp((isLand ? 0.55 : 0.1) + (z * 0.45 - px * 0.18 - py * 0.22) * (isLand ? 0.9 : 0.18));
  },
  waves: (x, y, time) => {
    const top = 0.52 + Math.sin(x * 7 + time * 0.8) * 0.14 + Math.sin(x * 15 - time * 0.5) * 0.06;
    return y < top ? 0 : clamp(0.9 - (y - top) * 2.1);
  },
};

/** Draws letters into cells. */
function textMask(text: string, columns: number, rows: number, font: string) {
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.font = `700 100px ${font}`;
  const measured = context.measureText(text);
  const height = measured.actualBoundingBoxAscent + measured.actualBoundingBoxDescent;
  const factor = Math.min((columns * 0.92) / measured.width, (rows * 0.82) / height);
  context.font = `700 ${100 * factor}px ${font}`;
  context.textAlign = 'center';
  context.fillStyle = '#fff';
  context.fillText(text, columns / 2, rows / 2 + ((measured.actualBoundingBoxAscent - measured.actualBoundingBoxDescent) * factor) / 2);
  return context.getImageData(0, 0, columns, rows).data;
}

export interface DotMatrixProps extends ComponentProps<'div'> {
  /** What the dots show. Without a shape, they only follow the pointer. */
  shape?: 'cloud' | 'gate' | 'globe' | 'waves';
  /** Shows this text instead of a shape. A few letters or digits work best. */
  text?: string;
  /** Your own picture: how bright a place is, from 0 to 1. `x` and `y` run from 0 to 1, from the upper left. */
  draw?: (x: number, y: number, time: number, ratio: number) => number;
  /** Distance between two dots in pixels. @default 14 */
  gap?: number;
  /** Round dots or small squares. @default 'dot' */
  mark?: 'dot' | 'square';
  /** 0 stands still. @default 1 */
  speed?: number;
  /** Whether dots light up under the pointer, and a press sends a ring. @default true */
  interactive?: boolean;
  /** What the picture shows, for screen readers. Leave it out when it is only decoration. */
  label?: string;
}

/** A picture made of dots, from white to small rings. It moves, and the dots light up under the pointer. */
export function DotMatrix({ shape, text, draw, gap = 14, mark = 'dot', speed = 1, interactive = true, label, className, children, ...props }: DotMatrixProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const probes = useRef<HTMLSpanElement>(null);
  const cells = useRef<{ key: string; data: Uint8Array; mask?: Uint8ClampedArray; texture?: WebGLTexture }>({ key: '', data: new Uint8Array() });
  useShader(canvas, FRAGMENT, ({ gl, width, height, scale, time, pointer, press, uniform }) => {
    const cell = Math.max(2, gap * scale);
    const columns = Math.max(1, Math.floor(width / cell));
    const rows = Math.max(1, Math.floor(height / cell));
    const store = cells.current;
    if (!store.texture) {
      store.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, store.texture);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.NEAREST);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    }
    const key = `${columns} ${rows} ${text ?? ''}`;
    if (store.key !== key) {
      store.key = key;
      store.data = new Uint8Array(columns * rows);
      store.mask = text ? textMask(text, columns, rows, getComputedStyle(canvas.current!).fontFamily) : undefined;
    }
    const light = draw ?? (shape && SHAPES[shape]);
    const ratio = columns / rows;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column + 0.5) / columns;
        const y = (row + 0.5) / rows;
        const value = store.mask
          ? (store.mask[(row * columns + column) * 4 + 3]! / 255) * (0.72 + 0.28 * Math.sin(x * 9 - time * 1.6 + y * 3))
          : light ? light(x, y, time, ratio) : 0;
        store.data[(rows - 1 - row) * columns + column] = Math.round(clamp(value) * 255);
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, columns, rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, store.data);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniform('grid'), columns, rows);
    gl.uniform1f(uniform('cell'), cell);
    gl.uniform1f(uniform('square'), mark === 'square' ? 1 : 0);
    gl.uniform1f(uniform('force'), pointer.force);
    gl.uniform2f(uniform('pointer'), pointer.x, pointer.y);
    gl.uniform3f(uniform('press'), press.x, press.y, Math.min(9, press.age));
    // The stylesheet knows the theme, so it is asked for the colors.
    const colors = [...probes.current!.children].map((probe, index): [...Rgb, number] => [...toRgb(getComputedStyle(probe).backgroundColor), index === 0 ? 0.55 : 1]);
    gl.uniform4fv(uniform('colors'), colors.flat());
  }, { speed, isInteractive: interactive });
  return (
    <div className={cx('wui-surface', 'wui-dots', className)} {...(label ? { role: 'img', 'aria-label': label } : {})} {...props}>
      <canvas ref={canvas} aria-hidden="true" />
      <span ref={probes} aria-hidden="true"><i /><i /><i /><i /><i /></span>
      {children}
    </div>
  );
}
