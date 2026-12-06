'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useAnimatedCanvas, useReducedMotion, type FrameInfo } from '@/components/lab/use-animated-canvas';
import {
  add,
  beamForIncidence,
  cauchyIndex,
  deviationDeg,
  equilateralPrism,
  scale,
  sub,
  traceThroughPolygon,
  vec,
  wavelengthToRgb,
  type Vec2,
} from '@/lib/optics';

const WAVELENGTHS = Array.from({ length: 22 }, (_, i) => 400 + (i * 300) / 21);
const RGB = WAVELENGTHS.map((nm) => wavelengthToRgb(nm));
const MIN_INCIDENCE = 34;
const MAX_INCIDENCE = 84;
const INTRO_SECONDS = 1.6;

function polylineLength(points: Vec2[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  return total;
}

function strokePartial(ctx: CanvasRenderingContext2D, points: Vec2[], budget: number) {
  if (points.length < 2 || budget <= 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  let remaining = budget;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (seg >= remaining) {
      const t = remaining / seg;
      ctx.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
      break;
    }
    ctx.lineTo(b.x, b.y);
    remaining -= seg;
  }
  ctx.stroke();
}

function drawOpticalTable(ctx: CanvasRenderingContext2D, width: number, height: number, horizon: number) {
  const rows = 9;
  for (let r = 0; r < rows; r += 1) {
    const depth = r / (rows - 1);
    const y = horizon + Math.pow(depth, 1.7) * (height - horizon + 12);
    const spacing = 18 + depth * 46;
    const radius = 0.6 + depth * 1.9;
    const alpha = 0.05 + depth * 0.16;
    ctx.fillStyle = `rgba(120, 190, 230, ${alpha})`;
    const offset = (width / 2) % spacing;
    for (let x = offset; x < width; x += spacing) {
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.4, radius * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function PrismHero() {
  const reducedMotion = useReducedMotion();
  const hudRef = useRef<HTMLDivElement | null>(null);
  const incidenceRef = useRef(60);
  const targetRef = useRef<number | null>(null);
  const lastHudRef = useRef(0);

  useEffect(() => {
    const hero = hudRef.current?.closest('.hero');
    if (!(hero instanceof HTMLElement)) return undefined;
    function onMove(event: PointerEvent) {
      const rect = hero!.getBoundingClientRect();
      const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      targetRef.current = MAX_INCIDENCE - y * (MAX_INCIDENCE - MIN_INCIDENCE) * 0.85 - x * 6;
    }
    function onLeave() {
      targetRef.current = null;
    }
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const draw = useCallback(({ ctx, width, height, dt, time }: FrameInfo) => {
    const narrow = width < 560;
    const target = targetRef.current ?? 60 + 13 * Math.sin(time * 0.42);
    const clampedTarget = Math.min(MAX_INCIDENCE, Math.max(MIN_INCIDENCE, target));
    incidenceRef.current += (clampedTarget - incidenceRef.current) * (dt > 0 ? 1 - Math.exp(-5 * dt) : 1);
    const incidence = incidenceRef.current;
    const intro = reducedMotion ? 1 : Math.min(1, time / INTRO_SECONDS);

    // Backdrop
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#030c18';
    ctx.fillRect(0, 0, width, height);

    const side = narrow ? Math.min(height * 0.56, width * 0.4) : Math.min(height * 0.56, width * 0.34);
    const center = vec(narrow ? width * 0.6 : width * 0.66, height * (narrow ? 0.43 : 0.5));
    const prism = equilateralPrism(center, side);

    const halo = ctx.createRadialGradient(center.x, center.y, side * 0.1, center.x, center.y, side * 1.9);
    halo.addColorStop(0, 'rgba(40, 120, 190, 0.22)');
    halo.addColorStop(1, 'rgba(3, 12, 24, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);
    drawOpticalTable(ctx, width, height, center.y + side * 0.36);

    // Rays
    const reach = Math.hypot(width, height) * 1.6;
    const beam = beamForIncidence(prism, incidence, reach);
    const backX = beam.incoming.x > 0 ? beam.entry.x / beam.incoming.x : Infinity;
    const backY = beam.incoming.y < 0 ? (height - beam.entry.y) / -beam.incoming.y : Infinity;
    const backDistance = Math.min(backX, backY, reach) + 24;
    const incidentPath = [sub(beam.entry, scale(beam.incoming, backDistance)), beam.entry];
    const introIncident = Math.min(1, intro / 0.45);
    const introSpread = Math.max(0, (intro - 0.45) / 0.55);

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const incidentBudget = backDistance * introIncident;
    ctx.strokeStyle = 'rgba(190, 235, 255, 0.10)';
    ctx.lineWidth = 9;
    strokePartial(ctx, incidentPath, incidentBudget);
    ctx.strokeStyle = 'rgba(225, 246, 255, 0.28)';
    ctx.lineWidth = 3.2;
    strokePartial(ctx, incidentPath, incidentBudget);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.3;
    strokePartial(ctx, incidentPath, incidentBudget);

    let redDeviation = 0;
    let violetDeviation = 0;
    let clean = 0;
    let reflected = 0;
    const exitPoints: Array<{ p: Vec2; rgb: [number, number, number] }> = [];

    if (introSpread > 0) {
      WAVELENGTHS.forEach((nm, i) => {
        const preEntry = sub(beam.entry, scale(beam.incoming, 2));
        const path = traceThroughPolygon(preEntry, beam.incoming, prism, cauchyIndex(nm), nm, 3);
        const points = path.points;
        const [r, g, b] = RGB[i];
        const inner = points.slice(1);
        const full = path.exitDirection ? [...inner, add(inner[inner.length - 1], scale(path.exitDirection, reach))] : inner;
        const totalLen = polylineLength(full);
        const budget = totalLen * introSpread;

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.07)`;
        ctx.lineWidth = narrow ? 7 : 11;
        strokePartial(ctx, full, budget);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.30)`;
        ctx.lineWidth = narrow ? 1.8 : 2.4;
        strokePartial(ctx, full, budget);

        if (path.exitDirection) {
          exitPoints.push({ p: inner[inner.length - 1], rgb: RGB[i] });
          if (path.totalInternalReflections === 0) {
            const deviation = deviationDeg(beam.incoming, path.exitDirection);
            if (clean === 0) violetDeviation = deviation;
            redDeviation = deviation;
            clean += 1;
          } else {
            reflected += 1;
          }
        } else {
          reflected += 1;
        }
      });
    }

    // Prism glass
    ctx.globalCompositeOperation = 'source-over';
    const glass = ctx.createLinearGradient(prism[2].x, prism[0].y, prism[1].x, prism[1].y);
    glass.addColorStop(0, 'rgba(160, 225, 255, 0.10)');
    glass.addColorStop(0.55, 'rgba(120, 200, 255, 0.04)');
    glass.addColorStop(1, 'rgba(200, 240, 255, 0.13)');
    ctx.beginPath();
    ctx.moveTo(prism[0].x, prism[0].y);
    ctx.lineTo(prism[1].x, prism[1].y);
    ctx.lineTo(prism[2].x, prism[2].y);
    ctx.closePath();
    ctx.fillStyle = glass;
    ctx.fill();

    const edge = ctx.createLinearGradient(prism[2].x, prism[2].y, prism[0].x, prism[0].y);
    edge.addColorStop(0, 'rgba(117, 228, 255, 0.35)');
    edge.addColorStop(1, 'rgba(230, 250, 255, 0.85)');
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner bevel highlight
    const inset = equilateralPrism(add(center, vec(0, side * 0.02)), side * 0.86);
    ctx.beginPath();
    ctx.moveTo(inset[2].x, inset[2].y);
    ctx.lineTo(inset[0].x, inset[0].y);
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Soft caustic glow on the table under the prism
    const tableGlow = ctx.createRadialGradient(center.x, prism[1].y + 4, 0, center.x, prism[1].y + 4, side * 0.7);
    tableGlow.addColorStop(0, 'rgba(117, 228, 255, 0.14)');
    tableGlow.addColorStop(1, 'rgba(117, 228, 255, 0)');
    ctx.save();
    ctx.translate(center.x, prism[1].y + 4);
    ctx.scale(1, 0.18);
    ctx.translate(-center.x, -(prism[1].y + 4));
    ctx.fillStyle = tableGlow;
    ctx.beginPath();
    ctx.arc(center.x, prism[1].y + 4, side * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Exit sparkles
    ctx.globalCompositeOperation = 'lighter';
    for (const { p, rgb } of exitPoints) {
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7);
      glow.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.35)`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - 7, p.y - 7, 14, 14);
    }
    const entryGlow = ctx.createRadialGradient(beam.entry.x, beam.entry.y, 0, beam.entry.x, beam.entry.y, 16);
    entryGlow.addColorStop(0, `rgba(255, 255, 255, ${0.55 * introIncident})`);
    entryGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = entryGlow;
    ctx.fillRect(beam.entry.x - 16, beam.entry.y - 16, 32, 32);
    ctx.globalCompositeOperation = 'source-over';

    // HUD (throttled DOM text, no React re-render)
    const hud = hudRef.current;
    const now = performance.now();
    if (hud && (now - lastHudRef.current > 120 || dt === 0)) {
      lastHudRef.current = now;
      const spread = Math.abs(violetDeviation - redDeviation);
      const ready = introSpread > 0;
      const rows = hud.querySelectorAll<HTMLElement>('[data-hud]');
      rows.forEach((row) => {
        const key = row.dataset.hud;
        if (key === 'incidence') row.textContent = `${incidence.toFixed(1)}°`;
        if (key === 'deviation') {
          row.textContent = !ready ? '—' : clean > 1 ? `${redDeviation.toFixed(1)}° – ${violetDeviation.toFixed(1)}°` : 'TIR';
        }
        if (key === 'spread') {
          row.textContent = !ready ? '—' : clean > 1 ? `${spread.toFixed(2)}°` : reflected > 0 ? 'internal' : '—';
        }
      });
    }
  }, [reducedMotion]);

  const canvasRef = useAnimatedCanvas(draw, { animate: !reducedMotion, redrawKey: reducedMotion, maxPixelRatio: 1.75 });

  return (
    <>
      <canvas ref={canvasRef} className="prism-canvas" aria-hidden="true" />
      <div ref={hudRef} className="prism-hud" aria-hidden="true">
        <span className="prism-hud-title">SF11 flint · Snell + Cauchy</span>
        <dl>
          <div><dt>Incidence</dt><dd data-hud="incidence">60.0°</dd></div>
          <div><dt>Deviation</dt><dd data-hud="deviation">—</dd></div>
          <div><dt>Dispersion</dt><dd data-hud="spread">—</dd></div>
        </dl>
      </div>
    </>
  );
}
