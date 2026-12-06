'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  amplitudeSpectrum,
  gaussian,
  peakFrequency,
  signalSample,
  thdPercent,
  toDb,
  windowCoefficients,
  type SignalParams,
  type WindowKind,
} from '@/lib/signal';
import {
  PHOSPHOR,
  clearScreen,
  drawGraticule,
  ensureLayer,
  formatHz,
  glowStroke,
  label,
  type Rect,
} from './scope';
import { useAnimatedCanvas, useReducedMotion, type FrameInfo } from './use-animated-canvas';

const FS = 1000;
const N = 512;
const DB_MIN = -80;
const DB_MAX = 6;

const COLORMAP: Array<[number, [number, number, number]]> = [
  [0, [3, 16, 26]],
  [0.25, [10, 52, 102]],
  [0.5, [27, 127, 194]],
  [0.72, [63, 208, 255]],
  [0.9, [184, 245, 255]],
  [1, [255, 255, 255]],
];

function colormap(t: number): string {
  const v = Math.min(1, Math.max(0, t));
  for (let i = 1; i < COLORMAP.length; i += 1) {
    const [p1, c1] = COLORMAP[i];
    const [p0, c0] = COLORMAP[i - 1];
    if (v <= p1) {
      const k = (v - p0) / (p1 - p0);
      return `rgb(${Math.round(c0[0] + (c1[0] - c0[0]) * k)}, ${Math.round(c0[1] + (c1[1] - c0[1]) * k)}, ${Math.round(c0[2] + (c1[2] - c0[2]) * k)})`;
    }
  }
  return 'rgb(255,255,255)';
}

type Readout = { peakHz: number; peakDb: number; thd: number; floorDb: number };

export function SpectrumAnalyzer() {
  const reducedMotion = useReducedMotion();
  const [running, setRunning] = useState(true);
  const [frequency, setFrequency] = useState(60);
  const [distortion, setDistortion] = useState(0.25);
  const [noise, setNoise] = useState(0.05);
  const [mainsHum, setMainsHum] = useState(false);
  const [windowKind, setWindowKind] = useState<WindowKind>('hann');
  const [readout, setReadout] = useState<Readout>({ peakHz: 60, peakDb: 0, thd: 0, floorDb: DB_MIN });

  const params: SignalParams = useMemo(
    () => ({ frequencyHz: frequency, amplitude: 0.9, distortion, noise, mainsHum }),
    [frequency, distortion, noise, mainsHum],
  );
  const fftWindow = useMemo(() => windowCoefficients(windowKind, N), [windowKind]);

  const bufferRef = useRef<Float64Array>(new Float64Array(N));
  const headRef = useRef(0);
  const clockRef = useRef(0);
  const primedRef = useRef(false);
  const waterfallRef = useRef<{ canvas: HTMLCanvasElement | null; w: number; h: number }>({ canvas: null, w: 0, h: 0 });
  const lastReadoutRef = useRef(0);
  const ordered = useRef(new Float64Array(N));

  const pushSamples = useCallback((count: number) => {
    const buf = bufferRef.current;
    for (let i = 0; i < count; i += 1) {
      buf[headRef.current] = signalSample(clockRef.current, params, gaussian());
      headRef.current = (headRef.current + 1) % N;
      clockRef.current += 1 / FS;
    }
  }, [params]);

  const draw = useCallback(({ ctx, width, height, dt }: FrameInfo) => {
    if (!primedRef.current) {
      pushSamples(N);
      primedRef.current = true;
    }
    if (dt > 0) pushSamples(Math.max(1, Math.round(FS * dt * 0.5)));

    const buf = bufferRef.current;
    const seq = ordered.current;
    for (let i = 0; i < N; i += 1) seq[i] = buf[(headRef.current + i) % N];
    const spectrum = amplitudeSpectrum(seq, fftWindow);
    const peak = peakFrequency(spectrum, FS);

    clearScreen(ctx, width, height);
    const pad = 14;
    const gap = 26;
    const usable = height - pad * 2 - gap * 2;
    const scope: Rect = { x: pad, y: pad + 12, w: width - pad * 2, h: usable * 0.34 - 12 };
    const spec: Rect = { x: pad, y: scope.y + scope.h + gap, w: width - pad * 2, h: usable * 0.4 };
    const fall: Rect = { x: pad, y: spec.y + spec.h + gap, w: width - pad * 2, h: height - (spec.y + spec.h + gap) - pad };

    // --- Time domain with rising-edge trigger
    drawGraticule(ctx, scope, 10, 4, 2);
    const cycles = 3;
    const span = Math.round(Math.min(380, Math.max(60, (cycles * FS) / frequency)));
    let trigger = N - span - 1;
    for (let i = N - span - 1; i > Math.max(1, N - span - 1 - Math.ceil(FS / frequency) - 2); i -= 1) {
      if (seq[i - 1] < 0 && seq[i] >= 0) { trigger = i; break; }
    }
    ctx.beginPath();
    for (let i = 0; i < span; i += 1) {
      const v = seq[Math.min(N - 1, trigger + i)];
      const x = scope.x + (i / (span - 1)) * scope.w;
      const y = scope.y + scope.h / 2 - (v / 2) * (scope.h / 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    glowStroke(ctx, PHOSPHOR, 1.5);
    const compact = width < 560;
    label(ctx, compact ? 'CH1 · 1 kS/s' : 'CH1  ADC · 1 kS/s', scope.x, scope.y - 8);
    label(ctx, compact ? `${((span / FS) * 1000 / 10).toFixed(1)} ms/div · trig ↑` : `${((span / FS) * 1000 / 10).toFixed(1)} ms/div · 0.5 V/div · trig ↑`, scope.x + scope.w, scope.y - 8, 'right');

    // --- Spectrum (dBFS)
    drawGraticule(ctx, spec, 10, 4, 4);
    const half = spectrum.length;
    const xOf = (k: number) => spec.x + (k / (half - 1)) * spec.w;
    const yOf = (db: number) => spec.y + spec.h - ((db - DB_MIN) / (DB_MAX - DB_MIN)) * spec.h;
    ctx.beginPath();
    ctx.moveTo(spec.x, spec.y + spec.h);
    for (let k = 0; k < half; k += 1) ctx.lineTo(xOf(k), yOf(toDb(spectrum[k], DB_MIN)));
    ctx.lineTo(spec.x + spec.w, spec.y + spec.h);
    ctx.closePath();
    const fill = ctx.createLinearGradient(0, spec.y, 0, spec.y + spec.h);
    fill.addColorStop(0, 'rgba(127, 233, 255, 0.32)');
    fill.addColorStop(1, 'rgba(127, 233, 255, 0.02)');
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.beginPath();
    for (let k = 0; k < half; k += 1) {
      const x = xOf(k);
      const y = yOf(toDb(spectrum[k], DB_MIN));
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    glowStroke(ctx, PHOSPHOR, 1.2);

    // Harmonic markers
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(255, 196, 120, 0.45)';
    for (let h = 2; h <= 5; h += 1) {
      const f = h * frequency;
      if (f >= FS / 2) break;
      const x = spec.x + (f / (FS / 2)) * spec.w;
      ctx.beginPath();
      ctx.moveTo(x, spec.y);
      ctx.lineTo(x, spec.y + spec.h);
      ctx.stroke();
      label(ctx, `${h}f`, x + 3, spec.y + spec.h - 8, 'left', 'rgba(255, 206, 140, 0.8)');
    }
    ctx.restore();

    const peakDb = toDb(peak.amplitude, DB_MIN);
    const px = spec.x + (peak.hz / (FS / 2)) * spec.w;
    const py = yOf(peakDb);
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(px, py - 9);
    ctx.lineTo(px + 5, py - 15);
    ctx.lineTo(px - 5, py - 15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    label(ctx, `${peak.hz.toFixed(1)} Hz  ${peakDb.toFixed(1)} dBFS`, Math.min(px + 10, spec.x + spec.w - 140), Math.max(spec.y + 12, py - 20), 'left', '#e8fbff');
    label(ctx, compact ? `FFT ${N} · ${windowKind === 'hann' ? 'Hann' : 'Rect'}` : `FFT ${N} · ${windowKind === 'hann' ? 'Hann' : 'Rectangular'} · ${(FS / N).toFixed(2)} Hz/bin`, spec.x, spec.y - 8);
    label(ctx, compact ? '0 – 500 Hz' : '0 – 500 Hz · 20 dB/div', spec.x + spec.w, spec.y - 8, 'right');

    // --- Waterfall (offscreen, scrolls one CSS pixel per frame)
    const dpr = ctx.getTransform().a || 1;
    const layer = waterfallRef.current;
    const fctx = ensureLayer(layer, fall.w, fall.h, dpr);
    if (fctx && layer.canvas) {
      if (dt > 0 || layer.canvas.dataset.primed !== '1') {
        fctx.save();
        fctx.setTransform(1, 0, 0, 1, 0, 0);
        fctx.drawImage(layer.canvas, 0, 0, layer.w, layer.h - Math.round(dpr), 0, Math.round(dpr), layer.w, layer.h - Math.round(dpr));
        fctx.restore();
        const columns = Math.ceil(fall.w / 2);
        for (let c = 0; c < columns; c += 1) {
          const k = Math.min(half - 1, Math.floor((c / columns) * half));
          const t = (toDb(spectrum[k], DB_MIN) - DB_MIN) / (DB_MAX - DB_MIN);
          fctx.fillStyle = colormap(t * 1.08);
          fctx.fillRect(c * 2, 0, 2, 1);
        }
        layer.canvas.dataset.primed = '1';
      }
      ctx.drawImage(layer.canvas, fall.x, fall.y, fall.w, fall.h);
    }
    ctx.strokeStyle = 'rgba(127, 233, 255, 0.22)';
    ctx.strokeRect(fall.x + 0.5, fall.y + 0.5, fall.w - 1, fall.h - 1);
    label(ctx, 'Spectrogram · time ↓', fall.x, fall.y - 8);

    // Throttled React readout for the metric cards
    const now = performance.now();
    if (now - lastReadoutRef.current > 160 || dt === 0) {
      lastReadoutRef.current = now;
      const sorted = Array.from(spectrum).map((a) => toDb(a, DB_MIN)).sort((a, b) => a - b);
      setReadout({
        peakHz: peak.hz,
        peakDb,
        thd: thdPercent(spectrum, frequency, FS),
        floorDb: sorted[Math.floor(sorted.length / 2)],
      });
    }
  }, [frequency, pushSamples, fftWindow, windowKind]);

  const active = running && !reducedMotion;
  const canvasRef = useAnimatedCanvas(draw, { animate: active, redrawKey: `${frequency}-${distortion}-${noise}-${mainsHum}-${windowKind}` });

  return (
    <>
      <div className="bench-screen">
        <canvas
          ref={canvasRef}
          className="bench-canvas bench-canvas-tall"
          role="img"
          aria-label={`Spectrum analyzer showing a ${frequency} Hz tone with ${Math.round(distortion * 100)}% harmonic distortion`}
        />
      </div>
      <dl className="bench-readouts">
        <div><dt>Peak</dt><dd>{formatHz(readout.peakHz)}</dd></div>
        <div><dt>Level</dt><dd>{readout.peakDb.toFixed(1)} dBFS</dd></div>
        <div><dt>THD (2–5f)</dt><dd>{readout.thd.toFixed(1)} %</dd></div>
        <div><dt>Noise floor</dt><dd>{readout.floorDb.toFixed(0)} dBFS</dd></div>
      </dl>
      <div className="bench-controls">
        <label className="lab-slider">
          <span>Tone <strong className="lab-mono">{frequency} Hz</strong></span>
          <input type="range" min="5" max="240" step="1" value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} />
        </label>
        <label className="lab-slider">
          <span>Harmonic distortion <strong className="lab-mono">{Math.round(distortion * 100)} %</strong></span>
          <input type="range" min="0" max="1" step="0.01" value={distortion} onChange={(e) => setDistortion(Number(e.target.value))} />
        </label>
        <label className="lab-slider">
          <span>Noise RMS <strong className="lab-mono">{noise.toFixed(2)} V</strong></span>
          <input type="range" min="0" max="0.5" step="0.01" value={noise} onChange={(e) => setNoise(Number(e.target.value))} />
        </label>
        <div className="bench-toggles">
          <div className="bench-segment" role="group" aria-label="FFT window">
            {(['hann', 'rect'] as const).map((kind) => (
              <button key={kind} type="button" aria-pressed={windowKind === kind} onClick={() => setWindowKind(kind)}>
                {kind === 'hann' ? 'Hann' : 'Rect'}
              </button>
            ))}
          </div>
          <button type="button" className="bench-chip" aria-pressed={mainsHum} onClick={() => setMainsHum((v) => !v)}>
            50 Hz hum
          </button>
          <Button type="button" variant="secondary" onClick={() => setRunning((v) => !v)} disabled={reducedMotion}>
            {active ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
            {active ? 'Hold' : 'Run'}
          </Button>
        </div>
      </div>
    </>
  );
}
