'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { capacitorGain, capacitorStepResponse, rlcMetrics, toDb, type RlcParams } from '@/lib/signal';
import {
  PHOSPHOR,
  clearScreen,
  drawGraticule,
  formatHz,
  glowStroke,
  label,
  logPosition,
  logScale,
  type Rect,
} from './scope';
import { useAnimatedCanvas, useReducedMotion, type FrameInfo } from './use-animated-canvas';

const F_MIN = 10;
const F_MAX = 100_000;
const DB_TOP = 40;
const DB_BOTTOM = -60;
const SWEEP_POINTS = 480;
const AMBER = '#ffc878';

const R_RANGE = [1, 1000] as const;
const L_RANGE = [0.001, 0.1] as const;
const C_RANGE = [1e-7, 1e-5] as const;

function phaseDeg(p: RlcParams, f: number): number {
  const w = 2 * Math.PI * f;
  return (-Math.atan2(w * p.resistance * p.capacitance, 1 - w * w * p.inductance * p.capacitance) * 180) / Math.PI;
}

function formatOhm(r: number) {
  return r >= 1000 ? `${(r / 1000).toFixed(2)} kΩ` : `${r.toFixed(r < 10 ? 1 : 0)} Ω`;
}

export function RlcResonance() {
  const reducedMotion = useReducedMotion();
  const [rPos, setRPos] = useState(logPosition(40, ...R_RANGE));
  const [lPos, setLPos] = useState(logPosition(0.01, ...L_RANGE));
  const [cPos, setCPos] = useState(logPosition(1e-6, ...C_RANGE));

  const params: RlcParams = useMemo(() => ({
    resistance: logScale(rPos, ...R_RANGE),
    inductance: logScale(lPos, ...L_RANGE),
    capacitance: logScale(cPos, ...C_RANGE),
  }), [rPos, lPos, cPos]);
  const metrics = useMemo(() => rlcMetrics(params), [params]);

  // Bode sweep and measured half-power band, recomputed only when parameters change.
  const sweep = useMemo(() => {
    const freqs = new Float64Array(SWEEP_POINTS);
    const gains = new Float64Array(SWEEP_POINTS);
    let peakIndex = 0;
    for (let i = 0; i < SWEEP_POINTS; i += 1) {
      freqs[i] = logScale(i / (SWEEP_POINTS - 1), F_MIN, F_MAX);
      gains[i] = capacitorGain(params, freqs[i]);
      if (gains[i] > gains[peakIndex]) peakIndex = i;
    }
    const halfPower = gains[peakIndex] / Math.SQRT2;
    let lo = peakIndex;
    let hi = peakIndex;
    while (lo > 0 && gains[lo] >= halfPower) lo -= 1;
    while (hi < SWEEP_POINTS - 1 && gains[hi] >= halfPower) hi += 1;
    const resonant = gains[peakIndex] > 1.0001 && lo > 0;
    return { freqs, gains, peakIndex, band: resonant ? [freqs[lo], freqs[hi]] as const : null };
  }, [params]);

  const overshoot = metrics.zeta < 1 ? 100 * Math.exp((-metrics.zeta * Math.PI) / Math.sqrt(1 - metrics.zeta ** 2)) : 0;
  const changedAtRef = useRef(0);
  const keyRef = useRef('');

  const draw = useCallback(({ ctx, width, height, time }: FrameInfo) => {
    const key = `${params.resistance}|${params.inductance}|${params.capacitance}`;
    if (key !== keyRef.current) {
      keyRef.current = key;
      changedAtRef.current = time;
    }

    clearScreen(ctx, width, height);
    const pad = 14;
    const left = pad + 34;
    const right = pad + 38;
    const bode: Rect = { x: left, y: pad + 14, w: width - left - right, h: (height - pad * 2) * 0.54 - 14 };
    const step: Rect = { x: left, y: bode.y + bode.h + 38, w: width - left - right, h: height - (bode.y + bode.h + 38) - pad - 12 };

    // --- Bode magnitude + phase
    drawGraticule(ctx, bode, 4, 10, 6);
    const xOfF = (f: number) => bode.x + logPosition(f, F_MIN, F_MAX) * bode.w;
    const yOfDb = (db: number) => bode.y + ((DB_TOP - Math.min(DB_TOP, Math.max(DB_BOTTOM, db))) / (DB_TOP - DB_BOTTOM)) * bode.h;
    const yOfPhase = (deg: number) => bode.y + (-deg / 180) * bode.h;

    if (sweep.band) {
      const x0 = xOfF(sweep.band[0]);
      const x1 = xOfF(sweep.band[1]);
      ctx.fillStyle = 'rgba(127, 233, 255, 0.08)';
      ctx.fillRect(x0, bode.y, Math.max(1, x1 - x0), bode.h);
    }

    ctx.beginPath();
    for (let i = 0; i < SWEEP_POINTS; i += 1) {
      const p = phaseDeg(params, sweep.freqs[i]);
      const x = xOfF(sweep.freqs[i]);
      if (i === 0) ctx.moveTo(x, yOfPhase(p));
      else ctx.lineTo(x, yOfPhase(p));
    }
    ctx.save();
    ctx.setLineDash([4, 4]);
    glowStroke(ctx, AMBER, 1);
    ctx.restore();

    ctx.beginPath();
    for (let i = 0; i < SWEEP_POINTS; i += 1) {
      const x = xOfF(sweep.freqs[i]);
      const y = yOfDb(toDb(sweep.gains[i], -200));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    glowStroke(ctx, PHOSPHOR, 1.6);

    // f0 marker
    const f0x = xOfF(Math.min(F_MAX, Math.max(F_MIN, metrics.resonanceHz)));
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(f0x, bode.y);
    ctx.lineTo(f0x, bode.y + bode.h);
    ctx.stroke();
    ctx.restore();
    label(ctx, `f₀ ${formatHz(metrics.resonanceHz)}`, Math.min(f0x + 5, bode.x + bode.w - 90), bode.y + 10, 'left', '#ffffff');

    // Animated sweep cursor, like a network analyzer
    const u = reducedMotion ? logPosition(metrics.resonanceHz, F_MIN, F_MAX) : (time * 0.09) % 1;
    const idx = Math.min(SWEEP_POINTS - 1, Math.max(0, Math.round(u * (SWEEP_POINTS - 1))));
    const cx = xOfF(sweep.freqs[idx]);
    const cdb = toDb(sweep.gains[idx], -200);
    const cy = yOfDb(cdb);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 12);
    glow.addColorStop(0, 'rgba(127, 233, 255, 0.9)');
    glow.addColorStop(1, 'rgba(127, 233, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 12, cy - 12, 24, 24);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
    ctx.fill();
    const cursorText = `${formatHz(sweep.freqs[idx])}  ${cdb.toFixed(1)} dB  ${phaseDeg(params, sweep.freqs[idx]).toFixed(0)}°`;
    label(ctx, cursorText, cx > bode.x + bode.w * 0.62 ? cx - 8 : cx + 8, Math.max(bode.y + 24, cy - 14), cx > bode.x + bode.w * 0.62 ? 'right' : 'left', '#e8fbff');

    // Axes labels
    for (const [d, text] of ['10 Hz', '100 Hz', '1 kHz', '10 kHz', '100 kHz'].entries()) {
      label(ctx, text, bode.x + (d / 4) * bode.w, bode.y + bode.h + 10, d === 0 ? 'left' : d === 4 ? 'right' : 'center');
    }
    for (let db = DB_TOP; db >= DB_BOTTOM; db -= 20) label(ctx, `${db}`, bode.x - 6, yOfDb(db), 'right');
    for (const deg of [0, -90, -180]) label(ctx, `${deg}°`, bode.x + bode.w + 6, yOfPhase(deg), 'left', 'rgba(255, 206, 140, 0.8)');
    label(ctx, '|Vc / Vin|  dB', bode.x, bode.y - 8);
    label(ctx, 'phase ∠ (dashed)', bode.x + bode.w, bode.y - 8, 'right', 'rgba(255, 206, 140, 0.85)');

    // --- Step response, redrawn progressively after every parameter change
    const { omega0: w0, zeta } = metrics;
    const settle = zeta < 1 ? 4.6 / (zeta * w0) : 4.6 / Math.abs(-zeta * w0 + w0 * Math.sqrt(zeta * zeta - 1));
    const period = zeta < 1 ? (2 * Math.PI) / (w0 * Math.sqrt(1 - zeta * zeta)) : Infinity;
    const span = Math.min(settle * 1.25, period * 10);
    const yMax = Math.max(1.25, 1 + overshoot / 100 + 0.1);
    drawGraticule(ctx, step, 10, 4, 4);
    const yOfV = (v: number) => step.y + step.h - (v / yMax) * step.h;

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.moveTo(step.x, yOfV(1));
    ctx.lineTo(step.x + step.w, yOfV(1));
    ctx.stroke();
    ctx.restore();

    const progress = reducedMotion ? 1 : Math.min(1, (time - changedAtRef.current) / 1.4);
    const samples = Math.max(2, Math.round(step.w * progress));
    ctx.beginPath();
    for (let i = 0; i < samples; i += 1) {
      const t = (i / step.w) * span;
      const x = step.x + i;
      const y = yOfV(Math.min(yMax, capacitorStepResponse(params, t)));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    glowStroke(ctx, PHOSPHOR, 1.6);
    label(ctx, 'Step response  Vc(t)', step.x, step.y - 8);
    label(ctx, `${(span / 10 * 1000).toFixed(span < 0.01 ? 2 : 1)} ms/div`, step.x + step.w, step.y - 8, 'right');
    label(ctx, '1.0', step.x - 6, yOfV(1), 'right');
    label(ctx, '0', step.x - 6, yOfV(0), 'right');
  }, [metrics, overshoot, params, reducedMotion, sweep]);

  const canvasRef = useAnimatedCanvas(draw, { animate: !reducedMotion, redrawKey: params });

  function preset(kind: 'resonant' | 'critical' | 'over') {
    const { inductance, capacitance } = params;
    const critical = 2 * Math.sqrt(inductance / capacitance);
    const target = kind === 'resonant' ? critical / 25 : kind === 'critical' ? critical : critical * 4;
    setRPos(Math.min(1, Math.max(0, logPosition(target, ...R_RANGE))));
  }

  return (
    <>
      <div className="bench-screen">
        <canvas
          ref={canvasRef}
          className="bench-canvas bench-canvas-tall"
          role="img"
          aria-label={`Series RLC response: resonance ${formatHz(metrics.resonanceHz)}, Q ${metrics.q.toFixed(2)}, ${metrics.regime}`}
        />
      </div>
      <dl className="bench-readouts">
        <div><dt>Resonance f₀</dt><dd>{formatHz(metrics.resonanceHz)}</dd></div>
        <div><dt>Quality factor Q</dt><dd>{metrics.q.toFixed(2)}</dd></div>
        <div><dt>Damping ζ</dt><dd>{metrics.zeta.toFixed(3)} · {metrics.regime}</dd></div>
        <div><dt>−3 dB band</dt><dd>{sweep.band ? `${formatHz(sweep.band[1] - sweep.band[0])}` : 'no peak'}</dd></div>
        <div><dt>Overshoot</dt><dd>{overshoot.toFixed(1)} %</dd></div>
      </dl>
      <div className="bench-controls">
        <label className="lab-slider">
          <span>Resistance R <strong className="lab-mono">{formatOhm(params.resistance)}</strong></span>
          <input type="range" min="0" max="1" step="0.001" value={rPos} onChange={(e) => setRPos(Number(e.target.value))} />
        </label>
        <label className="lab-slider">
          <span>Inductance L <strong className="lab-mono">{(params.inductance * 1000).toFixed(1)} mH</strong></span>
          <input type="range" min="0" max="1" step="0.001" value={lPos} onChange={(e) => setLPos(Number(e.target.value))} />
        </label>
        <label className="lab-slider">
          <span>Capacitance C <strong className="lab-mono">{(params.capacitance * 1e6).toFixed(2)} µF</strong></span>
          <input type="range" min="0" max="1" step="0.001" value={cPos} onChange={(e) => setCPos(Number(e.target.value))} />
        </label>
        <div className="bench-toggles">
          <div className="bench-segment" role="group" aria-label="Damping presets">
            <button type="button" aria-pressed={metrics.zeta < 0.1} onClick={() => preset('resonant')}>High Q</button>
            <button type="button" aria-pressed={metrics.regime === 'critically damped'} onClick={() => preset('critical')}>Critical</button>
            <button type="button" aria-pressed={metrics.zeta > 1.5} onClick={() => preset('over')}>Overdamped</button>
          </div>
        </div>
      </div>
    </>
  );
}
