'use client';
import { useRef, type ComponentProps } from 'react';
import { cx } from './cx.js';
import { toRgb, useShader } from './gl.js';

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec2 pointer;
uniform vec3 press;
uniform float time, force, grain, zoom, unit, seed;
uniform vec3 colors[5];
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float waves(vec2 p) { return noise(p) * 0.6 + noise(p * 2.1 + 7.3) * 0.27 + noise(p * 4.3 - 3.1) * 0.13; }
void main() {
  vec2 cell = gl_FragCoord.xy;
  vec2 p = cell * unit;
  vec2 away = p - pointer * unit;
  p += away * exp(-dot(away, away) * 9.0) * force * 0.9;
  float ring = length(p - press.xy * unit) - press.z * 0.9;
  p += normalize(p - press.xy * unit + 0.0001) * exp(-ring * ring * 60.0) * 0.12 * max(0.0, 1.0 - press.z * 0.8);
  // Long bands from the lower left to the upper right.
  vec2 q = mat2(0.62, -0.78, 0.78, 0.62) * p * zoom * vec2(0.75, 2.4) + seed * vec2(7.31, 3.17);
  q += (vec2(waves(q * 0.8 + time * 0.05), waves(q * 0.8 + 5.2 - time * 0.04)) - 0.5) * 2.3;
  float value = smoothstep(0.24, 0.78, waves(q + time * 0.03));
  value += (hash(cell + 0.5) - 0.5) * grain;
  vec3 color = value < 0.2 ? colors[0] : value < 0.38 ? colors[1] : value < 0.58 ? colors[2] : value < 0.84 ? colors[3] : colors[4];
  color *= hash(cell * 1.7 + 11.0) > 0.985 ? 0.72 : 1.0;
  gl_FragColor = vec4(color, 1.0);
}`;

/** The colors of Weond, from the darkest to the one that shines through. */
const COLORS = ['#2a1fb8', '#4f46ff', '#4f46ff', '#8fa0ff', '#ff7f5c'] as const;

export interface DitherBackgroundProps extends ComponentProps<'div'> {
  /** Five hex colors, from low to high. The first two cover the most. */
  colors?: readonly [string, string, string, string, string];
  /** Size of one square in pixels. @default 4 */
  pixel?: number;
  /** How rough the borders between the colors are, from 0 to 1. @default 0.35 */
  grain?: number;
  /** How close the picture is. More shows more bands. @default 1 */
  zoom?: number;
  /** Another number shows another place of the same picture. @default 0 */
  seed?: number;
  /** 0 stands still, 1 flows slowly. @default 1 */
  speed?: number;
  /** Whether the bands give way to the pointer, and a press sends a wave. @default true */
  interactive?: boolean;
}

/** Bands of color made of small squares. They flow, and they give way to the pointer. Put content on top as children. */
export function DitherBackground({ colors = COLORS, pixel = 4, grain = 0.35, zoom = 1, seed = 0, speed = 1, interactive = true, className, children, ...props }: DitherBackgroundProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useShader(canvas, FRAGMENT, ({ gl, width, height, scale, time, pointer, press, uniform }) => {
    gl.uniform2f(uniform('size'), width, height);
    // One unit is 300 CSS pixels, so the bands have the same size in a small and in a large area.
    gl.uniform1f(uniform('unit'), 1 / (300 * scale));
    gl.uniform1f(uniform('time'), time * 3);
    gl.uniform1f(uniform('grain'), grain);
    gl.uniform1f(uniform('zoom'), zoom);
    gl.uniform1f(uniform('seed'), seed);
    gl.uniform1f(uniform('force'), pointer.force);
    gl.uniform2f(uniform('pointer'), pointer.x, pointer.y);
    gl.uniform3f(uniform('press'), press.x, press.y, Math.min(9, press.age));
    gl.uniform3fv(uniform('colors'), colors.flatMap((color) => [...toRgb(color)]));
  }, { scale: 1 / pixel, speed, isInteractive: interactive });
  return (
    <div className={cx('wui-surface', className)} {...props}>
      <canvas ref={canvas} aria-hidden="true" style={{ background: colors[1] }} />
      {children}
    </div>
  );
}
