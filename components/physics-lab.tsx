'use client';

import { useEffect, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';

const GRAVITY = 9.81;
const MAX_SAMPLES = 150;

type SimState = { theta: number; omega: number; samples: number[] };

function createInitialState(angleDeg: number): SimState {
  const theta = (angleDeg * Math.PI) / 180;
  return { theta, omega: 0, samples: Array<number>(MAX_SAMPLES).fill(theta) };
}

export function PhysicsLab() {
  const [length, setLength] = useState(1.5);
  const [initialDeg, setInitialDeg] = useState(35);
  const [damping, setDamping] = useState(0.03);
  const [running, setRunning] = useState(true);
  const [sim, setSim] = useState<SimState>(() => createInitialState(35));

  const stateRef = useRef<SimState>(createInitialState(35));
  const paramsRef = useRef({ length, damping });

  useEffect(() => {
    paramsRef.current = { length, damping };
  }, [length, damping]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const id = window.setTimeout(() => setRunning(false), 0);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!running) return undefined;

    let frameId = 0;
    let lastTime = performance.now();

    function step(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { length: len, damping: zeta } = paramsRef.current;
      const w0 = Math.sqrt(GRAVITY / len);
      const current = stateRef.current;
      const accel = (th: number, om: number) => -(GRAVITY / len) * Math.sin(th) - 2 * zeta * w0 * om;

      const k1Th = current.omega;
      const k1Om = accel(current.theta, current.omega);
      const midTh = current.theta + 0.5 * dt * k1Th;
      const midOm = current.omega + 0.5 * dt * k1Om;
      const k2Om = accel(midTh, midOm);

      const nextTheta = current.theta + dt * midOm;
      const nextOmega = current.omega + dt * k2Om;
      const nextSamples = [...current.samples.slice(1), nextTheta];

      stateRef.current = { theta: nextTheta, omega: nextOmega, samples: nextSamples };
      setSim(stateRef.current);

      frameId = requestAnimationFrame(step);
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [running]);

  function resetSimulation(nextAngleDeg = initialDeg) {
    const fresh = createInitialState(nextAngleDeg);
    stateRef.current = fresh;
    setSim(fresh);
  }

  const pivotX = 140;
  const pivotY = 28;
  const rodPx = 72 + ((length - 0.5) / 2.5) * 92;
  const bobX = pivotX + rodPx * Math.sin(sim.theta);
  const bobY = pivotY + rodPx * Math.cos(sim.theta);

  const arcRadius = 38;
  const arcEndX = pivotX + arcRadius * Math.sin(sim.theta);
  const arcEndY = pivotY + arcRadius * Math.cos(sim.theta);
  const sweepFlag = sim.theta >= 0 ? 0 : 1;

  const plotWidth = 360;
  const midY = 90;
  const maxRad = (78 * Math.PI) / 180;
  const wavePoints = sim.samples
    .map((val, idx) => {
      const x = (idx / (MAX_SAMPLES - 1)) * plotWidth;
      const clamped = Math.max(-maxRad, Math.min(maxRad, val));
      const y = midY - (clamped / maxRad) * (midY - 18);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const thetaDeg = ((sim.theta * 180) / Math.PI).toFixed(1);
  const period = (2 * Math.PI * Math.sqrt(length / GRAVITY)).toFixed(2);
  const omegaStr = sim.omega.toFixed(2);

  return (
    <div className="lab-card">
      <div className="lab-visuals">
        <div className="lab-stage">
          <svg
            className="lab-svg"
            viewBox="0 0 280 240"
            role="img"
            aria-label={`Mô phỏng con lắc đơn với góc lệch hiện tại ${thetaDeg} độ`}
          >
            <defs>
              <radialGradient id="lab-bob-glow" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="var(--neon)" />
                <stop offset="100%" stopColor="var(--accent)" />
              </radialGradient>
            </defs>
            <line x1="60" y1={pivotY} x2="220" y2={pivotY} className="lab-support" />
            <line x1={pivotX} y1={pivotY} x2={pivotX} y2="218" className="lab-equilibrium" />
            {Math.abs(sim.theta) > 0.02 && (
              <path
                d={`M ${pivotX} ${pivotY + arcRadius} A ${arcRadius} ${arcRadius} 0 0 ${sweepFlag} ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
                className="lab-arc"
              />
            )}
            <line x1={pivotX} y1={pivotY} x2={bobX} y2={bobY} className="lab-rod" />
            <circle cx={pivotX} cy={pivotY} r="4.5" className="lab-pivot" />
            <circle cx={bobX} cy={bobY} r="13" fill="url(#lab-bob-glow)" className="lab-bob" />
          </svg>
        </div>

        <div className="lab-chart">
          <div className="lab-chart-header">
            <span>Đồ thị góc lệch θ(t)</span>
            <span className="lab-mono">rad / mẫu gần nhất</span>
          </div>
          <svg className="lab-wave-svg" viewBox="0 0 360 180" aria-hidden="true">
            <line x1="0" y1="45" x2="360" y2="45" className="lab-grid" />
            <line x1="0" y1="90" x2="360" y2="90" className="lab-zero-axis" />
            <line x1="0" y1="135" x2="360" y2="135" className="lab-grid" />
            <polyline points={wavePoints} className="lab-wave-line" />
          </svg>
          <div className="lab-telemetry">
            <div className="lab-metric">
              <span className="lab-metric-label">Chu kỳ lý thuyết T</span>
              <strong className="lab-mono">{period} s</strong>
            </div>
            <div className="lab-metric">
              <span className="lab-metric-label">Góc θ(t)</span>
              <strong className="lab-mono">{thetaDeg}°</strong>
            </div>
            <div className="lab-metric">
              <span className="lab-metric-label">Vận tốc góc ω</span>
              <strong className="lab-mono">{omegaStr} rad/s</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="lab-controls">
        <label className="lab-slider">
          <span>
            Chiều dài dây L <strong className="lab-mono">{length.toFixed(1)} m</strong>
          </span>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={length}
            onChange={(event) => setLength(Number(event.target.value))}
          />
        </label>

        <label className="lab-slider">
          <span>
            Góc thả ban đầu θ₀ <strong className="lab-mono">{initialDeg}°</strong>
          </span>
          <input
            type="range"
            min="10"
            max="75"
            step="1"
            value={initialDeg}
            onChange={(event) => {
              const nextDeg = Number(event.target.value);
              setInitialDeg(nextDeg);
              resetSimulation(nextDeg);
            }}
          />
        </label>

        <label className="lab-slider">
          <span>
            Hệ số cản ζ <strong className="lab-mono">{damping.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min="0"
            max="0.25"
            step="0.01"
            value={damping}
            onChange={(event) => setDamping(Number(event.target.value))}
          />
        </label>

        <div className="lab-buttons">
          <Button type="button" onClick={() => setRunning((prev) => !prev)}>
            {running ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
            {running ? 'Tạm dừng' : 'Chạy mô phỏng'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => resetSimulation(initialDeg)}>
            <ResetIcon size={16} />
            Đặt lại
          </Button>
        </div>
      </div>
    </div>
  );
}
