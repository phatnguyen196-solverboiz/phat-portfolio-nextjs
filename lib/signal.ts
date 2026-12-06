// DSP, circuit and nonlinear-dynamics math for the Signal Bench.
// Pure, allocation-light functions so they can be unit tested with node --test.

/* ---------------------------- Spectrum analyzer --------------------------- */

export type WindowKind = 'hann' | 'rect';

export function windowCoefficients(kind: WindowKind, size: number): Float64Array {
  const w = new Float64Array(size);
  for (let i = 0; i < size; i += 1) {
    w[i] = kind === 'hann' ? 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1)) : 1;
  }
  return w;
}

/** In-place iterative radix-2 Cooley–Tukey FFT. Length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (n !== im.length || n === 0 || (n & (n - 1)) !== 0) {
    throw new Error('FFT length must be a non-zero power of two');
  }

  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }

  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    for (let start = 0; start < n; start += len) {
      let curRe = 1;
      let curIm = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const a = start + k;
        const b = a + len / 2;
        const tRe = re[b] * curRe - im[b] * curIm;
        const tIm = re[b] * curIm + im[b] * curRe;
        re[b] = re[a] - tRe;
        im[b] = im[a] - tIm;
        re[a] += tRe;
        im[a] += tIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
}

/**
 * Single-sided amplitude spectrum (same units as the input) for bins 0..N/2,
 * corrected for the window's coherent gain.
 */
export function amplitudeSpectrum(samples: ArrayLike<number>, window: Float64Array): Float64Array {
  const n = window.length;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  let gain = 0;
  for (let i = 0; i < n; i += 1) {
    re[i] = samples[i] * window[i];
    gain += window[i];
  }
  fft(re, im);
  const half = n / 2;
  const out = new Float64Array(half + 1);
  for (let k = 0; k <= half; k += 1) {
    const mag = Math.hypot(re[k], im[k]) / gain;
    out[k] = k === 0 || k === half ? mag : 2 * mag;
  }
  return out;
}

export type SignalParams = {
  frequencyHz: number;
  amplitude: number;
  distortion: number; // 0..1, scales 2nd/3rd harmonic content
  noise: number; // RMS of additive white noise
  mainsHum: boolean; // 50 Hz interference
};

export function signalSample(t: number, p: SignalParams, gaussian: number): number {
  const w = 2 * Math.PI * p.frequencyHz * t;
  const h2 = 0.5 * p.distortion;
  const h3 = 0.33 * p.distortion;
  let v = p.amplitude * (Math.sin(w) + h2 * Math.sin(2 * w + 0.4) + h3 * Math.sin(3 * w + 1.1));
  if (p.mainsHum) v += 0.35 * Math.sin(2 * Math.PI * 50 * t);
  return v + p.noise * gaussian;
}

/** Box–Muller standard normal sample from a uniform RNG. */
export function gaussian(rng: () => number = Math.random): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Deterministic RNG for tests and reproducible demos. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parabolic interpolation around the strongest non-DC bin. */
export function peakFrequency(spectrum: Float64Array, sampleRate: number): { hz: number; amplitude: number; bin: number } {
  const fftSize = (spectrum.length - 1) * 2;
  let bin = 1;
  for (let k = 2; k < spectrum.length - 1; k += 1) {
    if (spectrum[k] > spectrum[bin]) bin = k;
  }
  const a = spectrum[bin - 1];
  const b = spectrum[bin];
  const c = spectrum[bin + 1] ?? 0;
  const denom = a - 2 * b + c;
  const offset = denom !== 0 ? (0.5 * (a - c)) / denom : 0;
  return { hz: ((bin + offset) * sampleRate) / fftSize, amplitude: b, bin };
}

function bandPeak(spectrum: Float64Array, centerBin: number, span = 2): number {
  let best = 0;
  for (let k = Math.max(1, centerBin - span); k <= Math.min(spectrum.length - 1, centerBin + span); k += 1) {
    best = Math.max(best, spectrum[k]);
  }
  return best;
}

/** Total harmonic distortion (2nd..5th) relative to the fundamental, in percent. */
export function thdPercent(spectrum: Float64Array, fundamentalHz: number, sampleRate: number): number {
  const fftSize = (spectrum.length - 1) * 2;
  const binHz = sampleRate / fftSize;
  const fundamental = bandPeak(spectrum, Math.round(fundamentalHz / binHz));
  if (fundamental <= 0) return 0;
  let harmonics = 0;
  for (let h = 2; h <= 5; h += 1) {
    const bin = Math.round((h * fundamentalHz) / binHz);
    if (bin >= spectrum.length - 1) break;
    harmonics += bandPeak(spectrum, bin) ** 2;
  }
  return (100 * Math.sqrt(harmonics)) / fundamental;
}

export function toDb(amplitude: number, floor = -90): number {
  return amplitude > 0 ? Math.max(floor, 20 * Math.log10(amplitude)) : floor;
}

/* ------------------------------ Series RLC -------------------------------- */

export type RlcParams = { resistance: number; inductance: number; capacitance: number };

export type RlcMetrics = {
  resonanceHz: number;
  omega0: number;
  q: number;
  zeta: number;
  bandwidthHz: number;
  regime: 'underdamped' | 'critically damped' | 'overdamped';
};

export function rlcMetrics({ resistance, inductance, capacitance }: RlcParams): RlcMetrics {
  const omega0 = 1 / Math.sqrt(inductance * capacitance);
  const q = (1 / resistance) * Math.sqrt(inductance / capacitance);
  const zeta = 1 / (2 * q);
  const regime = Math.abs(zeta - 1) < 1e-3 ? 'critically damped' : zeta < 1 ? 'underdamped' : 'overdamped';
  return {
    omega0,
    resonanceHz: omega0 / (2 * Math.PI),
    q,
    zeta,
    bandwidthHz: resistance / (2 * Math.PI * inductance),
    regime,
  };
}

/** |Vc / Vin| of a series RLC driven at `frequencyHz`. */
export function capacitorGain(p: RlcParams, frequencyHz: number): number {
  const w = 2 * Math.PI * frequencyHz;
  const real = 1 - w * w * p.inductance * p.capacitance;
  const imag = w * p.resistance * p.capacitance;
  return 1 / Math.hypot(real, imag);
}

/** Capacitor voltage for a unit step input, starting from rest. */
export function capacitorStepResponse(p: RlcParams, t: number): number {
  if (t <= 0) return 0;
  const { omega0: w0, zeta } = rlcMetrics(p);
  if (Math.abs(zeta - 1) < 1e-3) {
    return 1 - (1 + w0 * t) * Math.exp(-w0 * t);
  }
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  const root = w0 * Math.sqrt(zeta * zeta - 1);
  const s1 = -zeta * w0 + root;
  const s2 = -zeta * w0 - root;
  return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
}

/* --------------------------- Driven pendulum ------------------------------ */

// Dimensionless damped, driven pendulum: θ'' + θ'/q + sin θ = F cos(ωD t)
export type DrivenPendulumParams = { q: number; drive: number; driveFrequency: number };
export type PendulumState = { t: number; theta: number; omega: number };

function pendulumAccel(t: number, theta: number, omega: number, p: DrivenPendulumParams): number {
  return -omega / p.q - Math.sin(theta) + p.drive * Math.cos(p.driveFrequency * t);
}

export function stepDrivenPendulum(s: PendulumState, dt: number, p: DrivenPendulumParams): PendulumState {
  const { t, theta, omega } = s;
  const k1t = omega;
  const k1o = pendulumAccel(t, theta, omega, p);
  const k2t = omega + 0.5 * dt * k1o;
  const k2o = pendulumAccel(t + 0.5 * dt, theta + 0.5 * dt * k1t, omega + 0.5 * dt * k1o, p);
  const k3t = omega + 0.5 * dt * k2o;
  const k3o = pendulumAccel(t + 0.5 * dt, theta + 0.5 * dt * k2t, omega + 0.5 * dt * k2o, p);
  const k4t = omega + dt * k3o;
  const k4o = pendulumAccel(t + dt, theta + dt * k3t, omega + dt * k3o, p);
  return {
    t: t + dt,
    theta: theta + (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t),
    omega: omega + (dt / 6) * (k1o + 2 * k2o + 2 * k3o + k4o),
  };
}

/** Wraps an angle to (-π, π]. */
export function wrapAngle(theta: number): number {
  return Math.atan2(Math.sin(theta), Math.cos(theta));
}

/** Energy per unit m·g·L of the undriven pendulum: ω²/2 + (1 − cos θ). */
export function pendulumEnergy(s: PendulumState): number {
  return 0.5 * s.omega * s.omega + (1 - Math.cos(s.theta));
}
