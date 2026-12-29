import { useEffect, useRef, type RefObject } from 'react';

export type Rgb = readonly [red: number, green: number, blue: number];
export interface Frame {
  gl: WebGLRenderingContext;
  /** Size in device pixels. */
  width: number;
  height: number;
  /** Device pixels per CSS pixel. */
  scale: number;
  /** Seconds since the start. Stands still when motion is off. */
  time: number;
  /** Where the pointer is, in device pixels from the lower left, and how much it counts from 0 to 1. */
  pointer: { x: number; y: number; force: number };
  /** The last press, and the seconds since then. */
  press: { x: number; y: number; age: number };
  uniform: (name: string) => WebGLUniformLocation | null;
}

const CORNERS = new Float32Array([-1, -1, 3, -1, -1, 3]);
const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

/** Turns any CSS color into numbers from 0 to 1. */
export function toRgb(color: string): Rgb {
  const [r = 0, g = 0, b = 0] = (/^#([\da-f]{6})$/i.exec(color)?.[1]?.match(/../g)?.map((part) => parseInt(part, 16)) ?? color.match(/[\d.]+/g)?.map(Number) ?? []);
  return [r / 255, g / 255, b / 255];
}

/**
 * Draws a shader over the whole canvas. It rests while the canvas is out of sight, draws a single picture when motion is
 * off, and leaves the canvas empty where the browser has no WebGL.
 */
export function useShader(canvas: RefObject<HTMLCanvasElement | null>, fragment: string, draw: (frame: Frame) => void, options: { scale?: number; speed?: number; isInteractive?: boolean }) {
  const latest = useRef({ draw, ...options });
  latest.current = { draw, ...options };
  const redraw = useRef<() => void>(undefined);

  useEffect(() => {
    const element = canvas.current;
    const area = element?.parentElement;
    const gl = element?.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!element || !area || !gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, CORNERS, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const places = new Map<string, WebGLUniformLocation | null>();
    const uniform = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    };

    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, force: 0, wanted: 0 };
    const press = { x: 0, y: 0, at: -1e9 };
    let isVisible = false;
    let request = 0;
    let time = 0;
    let last = 0;
    const isStill = () => calm.matches || Boolean(element.closest('[data-motion="off"]'));

    const render = (now: number) => {
      request = 0;
      if (!element.isConnected) return;
      const step = Math.min(0.05, (now - last) / 1000);
      last = now;
      const still = isStill();
      if (!still) time += step * (latest.current.speed ?? 1);
      pointer.force += (pointer.wanted - pointer.force) * Math.min(1, step * 7);
      const scale = latest.current.scale ?? Math.min(2, devicePixelRatio);
      const width = Math.max(1, Math.round(area.clientWidth * scale));
      const height = Math.max(1, Math.round(area.clientHeight * scale));
      if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
        gl.viewport(0, 0, width, height);
      }
      latest.current.draw({ gl, width, height, scale, time, uniform, pointer: { x: pointer.x * scale, y: pointer.y * scale, force: still ? 0 : pointer.force }, press: { x: press.x * scale, y: press.y * scale, age: (now - press.at) / 1000 } });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (isVisible && !still) request = requestAnimationFrame(render);
    };
    const wake = () => {
      if (request) return;
      last = performance.now();
      request = requestAnimationFrame(render);
    };
    redraw.current = wake;

    const place = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      return { x: event.clientX - box.left, y: box.bottom - event.clientY };
    };
    const onMove = (event: PointerEvent) => {
      if (latest.current.isInteractive === false) return;
      Object.assign(pointer, place(event), { wanted: 1 });
      wake();
    };
    const onLeave = () => { pointer.wanted = 0; };
    const onDown = (event: PointerEvent) => {
      if (latest.current.isInteractive === false) return;
      Object.assign(press, place(event), { at: performance.now() });
      wake();
    };
    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerleave', onLeave);
    area.addEventListener('pointerdown', onDown);
    const seen = new IntersectionObserver(([entry]) => {
      isVisible = entry!.isIntersecting;
      if (isVisible) wake();
    });
    seen.observe(element);
    const sized = new ResizeObserver(wake);
    sized.observe(area);
    // The theme and the motion setting are attributes somewhere above.
    const settings = new MutationObserver(wake);
    settings.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion', 'style'], subtree: true });
    calm.addEventListener('change', wake);
    return () => {
      cancelAnimationFrame(request);
      seen.disconnect();
      sized.disconnect();
      settings.disconnect();
      calm.removeEventListener('change', wake);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
      area.removeEventListener('pointerdown', onDown);
      // Browsers keep only a few drawing contexts, so one that has left the page is given back.
      setTimeout(() => { if (!element.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext(); });
    };
  }, [canvas, fragment]);

  // New colors and shapes show even when nothing moves.
  useEffect(() => redraw.current?.());
}
