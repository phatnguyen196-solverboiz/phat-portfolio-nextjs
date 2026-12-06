'use client';

import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

export type FrameInfo = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dt: number;
  time: number;
};

type Options = {
  /** Keep requesting frames while true; when false the canvas redraws only on resize or `redrawKey` changes. */
  animate: boolean;
  /** Any change forces one redraw (parameter edits while paused). */
  redrawKey?: unknown;
  maxPixelRatio?: number;
};

/**
 * Owns a canvas: sizing to its box at device pixel ratio, pausing while off-screen
 * or in a hidden tab, and calling `draw` with CSS-pixel coordinates.
 */
export function useAnimatedCanvas(
  draw: (frame: FrameInfo) => void,
  { animate, redrawKey, maxPixelRatio = 2 }: Options,
): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  const animateRef = useRef(animate);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  useEffect(() => {
    animateRef.current = animate;
    wakeRef.current();
  }, [animate]);

  useEffect(() => {
    wakeRef.current();
  }, [redrawKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    let width = 0;
    let height = 0;
    let frameId = 0;
    let visible = true;
    let last = performance.now();
    let time = 0;
    let pendingStill = true;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pendingStill = true;
      schedule();
    }

    function tick(now: number) {
      frameId = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const running = animateRef.current && visible && !document.hidden;
      if (running) time += dt;
      if (running || pendingStill) {
        pendingStill = false;
        drawRef.current({ ctx: ctx!, width, height, dt: running ? dt : 0, time });
      }
      if (running) schedule();
    }

    function schedule() {
      if (frameId) return;
      last = Math.min(last, performance.now());
      frameId = requestAnimationFrame(tick);
    }

    wakeRef.current = () => {
      pendingStill = true;
      last = performance.now();
      schedule();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wakeRef.current();
    });
    intersection.observe(canvas);
    const onVisibility = () => { if (!document.hidden) wakeRef.current(); };
    document.addEventListener('visibilitychange', onVisibility);
    resize();

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      wakeRef.current = () => {};
    };
  }, [maxPixelRatio]);

  return canvasRef;
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(update: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}
