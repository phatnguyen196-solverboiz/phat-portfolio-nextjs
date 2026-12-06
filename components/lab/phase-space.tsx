'use client';

import { useCallback, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { stepDrivenPendulum, wrapAngle, type DrivenPendulumParams, type PendulumState } from '@/lib/signal';
import { PHOSPHOR, clearScreen, drawGraticule, ensureLayer, glowStroke, label, type Rect } from './scope';
import { useAnimatedCanvas, useReducedMotion, type FrameInfo } from './use-animated-canvas';

const DRIVE_FREQUENCY = 2 / 3;
const DRIVE_PERIOD = (2 * Math.PI) / DRIVE_FREQUENCY;
const STEPS_PER_PERIOD = 960;
const SUBSTEP = DRIVE_PERIOD / STEPS_PER_PERIOD; // Poincaré samples land exactly on t = nT
const SIM_SPEED = 4; // simulated time units per second
const OMEGA_RANGE = 3.4;
const TRANSIENT_PERIODS = 8;
const PRESEED_PERIODS = 90;
const INITIAL: PendulumState = { t: 0, theta: 0.2, omega: 0 };

const PRESETS = [
  { id: 'periodic', label: 'Periodic', q: 2, drive: 0.9 },
  { id: 'doubling', label: 'Period-2', q: 2, drive: 1.07 },
  { id: 'chaotic', label: 'Chaotic', q: 2, drive: 1.5 },
] as const;

type Layer = { canvas: HTMLCanvasElement | null; w: number; h: number };

export function PhaseSpace() {
  const reducedMotion = useReducedMotion();
  const [running, setRunning] = useState(true);
  const [q, setQ] = useState(2);
  const [drive, setDrive] = useState(1.5);
  const [clearToken, setClearToken] = useState(0);
  const [stats, setStats] = useState({ theta: 0.2, omega: 0, periods: 0, poincare: 0 });

  const stateRef = useRef<PendulumState>({ ...INITIAL });
  const stepCountRef = useRef(0);
  const poincareCountRef = useRef(0);
  const trailRef = useRef<Array<{ x: number; y: number }>>([]);
  const traceLayer = useRef<Layer>({ canvas: null, w: 0, h: 0 });
  const dotLayer = useRef<Layer>({ canvas: null, w: 0, h: 0 });
  const keyRef = useRef('');
  const lastStatsRef = useRef(0);

  const draw = useCallback(({ ctx, width, height, dt }: FrameInfo) => {
    const params: DrivenPendulumParams = { q, drive, driveFrequency: DRIVE_FREQUENCY };
    const key = `${q}|${drive}|${clearToken}`;
    const dpr = ctx.getTransform().a || 1;
    const stacked = width < 620;
    const pad = 14;

    const swing: Rect = stacked
      ? { x: pad, y: pad + 12, w: width - pad * 2, h: height * 0.38 - pad }
      : { x: pad, y: pad + 12, w: width * 0.36 - pad * 1.5, h: height - pad * 2 - 12 };
    const phase: Rect = stacked
      ? { x: pad + 26, y: swing.y + swing.h + 30, w: width - pad * 2 - 26, h: height - (swing.y + swing.h + 30) - pad - 14 }
      : { x: swing.x + swing.w + pad + 30, y: pad + 12, w: width - (swing.x + swing.w + pad + 30) - pad, h: height - pad * 2 - 26 };

    const trace = ensureLayer(traceLayer.current, phase.w, phase.h, dpr);
    const dots = ensureLayer(dotLayer.current, phase.w, phase.h, dpr);
    if (!trace || !dots) return;

    const xOfTheta = (theta: number) => ((theta + Math.PI) / (2 * Math.PI)) * phase.w;
    const yOfOmega = (omega: number) => phase.h / 2 - (Math.max(-OMEGA_RANGE, Math.min(OMEGA_RANGE, omega)) / OMEGA_RANGE) * (phase.h / 2);

    const plotSection = (s: PendulumState) => {
      poincareCountRef.current += 1;
      dots.globalCompositeOperation = 'lighter';
      const px = xOfTheta(wrapAngle(s.theta));
      const py = yOfOmega(s.omega);
      const g = dots.createRadialGradient(px, py, 0, px, py, 3.2);
      g.addColorStop(0, 'rgba(255, 214, 150, 0.95)');
      g.addColorStop(1, 'rgba(255, 180, 90, 0)');
      dots.fillStyle = g;
      dots.fillRect(px - 3.2, py - 3.2, 6.4, 6.4);
    };

    if (key !== keyRef.current) {
      keyRef.current = key;
      poincareCountRef.current = 0;
      trailRef.current = [];
      for (const layerCtx of [trace, dots]) {
        layerCtx.globalCompositeOperation = 'source-over';
        layerCtx.clearRect(0, 0, phase.w, phase.h);
      }
      trace.fillStyle = '#03101a';
      trace.fillRect(0, 0, phase.w, phase.h);

      // Skip the transient, then pre-seed the Poincaré section so the attractor is visible immediately.
      let warm: PendulumState = { ...INITIAL };
      for (let i = 0; i < TRANSIENT_PERIODS * STEPS_PER_PERIOD; i += 1) warm = stepDrivenPendulum(warm, SUBSTEP, params);
      for (let period = 0; period < PRESEED_PERIODS; period += 1) {
        for (let i = 0; i < STEPS_PER_PERIOD; i += 1) warm = stepDrivenPendulum(warm, SUBSTEP, params);
        plotSection(warm);
      }
      stateRef.current = warm;
      stepCountRef.current = 0;
    }

    // Advance the simulation, painting each substep into the persistent phosphor layer.
    if (dt > 0) {
      trace.globalCompositeOperation = 'source-over';
      trace.fillStyle = 'rgba(3, 16, 26, 0.045)';
      trace.fillRect(0, 0, phase.w, phase.h);
      trace.globalCompositeOperation = 'lighter';
      trace.lineCap = 'round';
      trace.strokeStyle = 'rgba(127, 233, 255, 0.55)';
      trace.lineWidth = 1.1;

      const steps = Math.max(1, Math.round((dt * SIM_SPEED) / SUBSTEP));
      let s = stateRef.current;
      trace.beginPath();
      for (let i = 0; i < steps; i += 1) {
        const prev = s;
        s = stepDrivenPendulum(s, SUBSTEP, params);
        const a = wrapAngle(prev.theta);
        const b = wrapAngle(s.theta);
        if (Math.abs(b - a) < Math.PI) {
          trace.moveTo(xOfTheta(a), yOfOmega(prev.omega));
          trace.lineTo(xOfTheta(b), yOfOmega(s.omega));
        }
        stepCountRef.current += 1;
        if (stepCountRef.current % STEPS_PER_PERIOD === 0) plotSection(s);
      }
      trace.stroke();
      stateRef.current = s;
    }

    const s = stateRef.current;
    clearScreen(ctx, width, height);

    // --- Pendulum view
    ctx.strokeStyle = 'rgba(127, 233, 255, 0.16)';
    ctx.strokeRect(swing.x + 0.5, swing.y + 0.5, swing.w - 1, swing.h - 1);
    const pivot = { x: swing.x + swing.w / 2, y: swing.y + swing.h * (stacked ? 0.5 : 0.42) };
    const rod = Math.min(swing.w, swing.h) * (stacked ? 0.4 : 0.36);
    const bob = { x: pivot.x + rod * Math.sin(s.theta), y: pivot.y + rod * Math.cos(s.theta) };

    const trail = trailRef.current;
    if (dt > 0) {
      trail.push({ ...bob });
      if (trail.length > 70) trail.shift();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i < trail.length; i += 1) {
      ctx.strokeStyle = `rgba(127, 233, 255, ${(i / trail.length) * 0.4})`;
      ctx.lineWidth = 1 + (i / trail.length) * 2;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }
    ctx.restore();

    // Drive phase ring around the pivot
    const drivePhase = DRIVE_FREQUENCY * s.t;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 200, 120, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 200, 120, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 16, -Math.PI / 2, -Math.PI / 2 + ((drivePhase % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(bob.x, bob.y);
    ctx.strokeStyle = 'rgba(220, 245, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(bob.x, bob.y, 0, bob.x, bob.y, 22);
    halo.addColorStop(0, 'rgba(127, 233, 255, 0.75)');
    halo.addColorStop(1, 'rgba(127, 233, 255, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(bob.x - 22, bob.y - 22, 44, 44);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bob.x, bob.y, 7, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, 'θ″ + θ′/q + sin θ = F cos(2t/3)', swing.x, swing.y - 8);

    // --- Phase portrait
    drawGraticule(ctx, phase, 8, 8, 4);
    ctx.drawImage(traceLayer.current.canvas!, phase.x, phase.y, phase.w, phase.h);
    ctx.drawImage(dotLayer.current.canvas!, phase.x, phase.y, phase.w, phase.h);
    const hx = phase.x + xOfTheta(wrapAngle(s.theta));
    const hy = phase.y + yOfOmega(s.omega);
    ctx.beginPath();
    ctx.arc(hx, hy, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy, 7, 0, Math.PI * 2);
    glowStroke(ctx, PHOSPHOR, 1);
    label(ctx, 'Phase space  ω vs θ  ·  amber = Poincaré section (t = nT)', phase.x, phase.y - 8);
    label(ctx, '−π', phase.x, phase.y + phase.h + 10, 'left');
    label(ctx, '0', phase.x + phase.w / 2, phase.y + phase.h + 10, 'center');
    label(ctx, 'π', phase.x + phase.w, phase.y + phase.h + 10, 'right');
    label(ctx, `+${OMEGA_RANGE}`, phase.x - 6, phase.y + 6, 'right');
    label(ctx, `−${OMEGA_RANGE}`, phase.x - 6, phase.y + phase.h - 6, 'right');

    const now = performance.now();
    if (now - lastStatsRef.current > 200 || dt === 0) {
      lastStatsRef.current = now;
      setStats({
        theta: wrapAngle(s.theta),
        omega: s.omega,
        periods: Math.floor(s.t / DRIVE_PERIOD),
        poincare: poincareCountRef.current,
      });
    }
  }, [clearToken, drive, q]);

  const active = running && !reducedMotion;
  const canvasRef = useAnimatedCanvas(draw, { animate: active, redrawKey: `${q}|${drive}|${clearToken}` });
  const presetId = PRESETS.find((p) => p.q === q && p.drive === drive)?.id;

  return (
    <>
      <div className="bench-screen">
        <canvas
          ref={canvasRef}
          className="bench-canvas bench-canvas-tall"
          role="img"
          aria-label={`Driven damped pendulum phase portrait with drive ${drive.toFixed(2)} and quality ${q.toFixed(1)}`}
        />
      </div>
      <dl className="bench-readouts">
        <div><dt>Angle θ</dt><dd>{((stats.theta * 180) / Math.PI).toFixed(1)}°</dd></div>
        <div><dt>Angular velocity ω</dt><dd>{stats.omega.toFixed(2)}</dd></div>
        <div><dt>Drive periods</dt><dd>{stats.periods}</dd></div>
        <div><dt>Poincaré points</dt><dd>{stats.poincare}</dd></div>
      </dl>
      <div className="bench-controls">
        <label className="lab-slider">
          <span>Drive amplitude F <strong className="lab-mono">{drive.toFixed(2)}</strong></span>
          <input type="range" min="0" max="1.6" step="0.01" value={drive} onChange={(e) => setDrive(Number(e.target.value))} />
        </label>
        <label className="lab-slider">
          <span>Quality q <strong className="lab-mono">{q.toFixed(1)}</strong></span>
          <input type="range" min="1" max="4" step="0.1" value={q} onChange={(e) => setQ(Number(e.target.value))} />
        </label>
        <div className="bench-toggles bench-toggles-wide">
          <div className="bench-segment" role="group" aria-label="Dynamics presets">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" aria-pressed={presetId === p.id} onClick={() => { setQ(p.q); setDrive(p.drive); }}>
                {p.label}
              </button>
            ))}
          </div>
          <Button type="button" variant="secondary" onClick={() => setRunning((v) => !v)} disabled={reducedMotion}>
            {active ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
            {active ? 'Pause' : 'Run'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => setClearToken((n) => n + 1)}>
            <ResetIcon size={15} />
            Restart
          </Button>
        </div>
      </div>
    </>
  );
}
