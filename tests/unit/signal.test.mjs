import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  amplitudeSpectrum,
  capacitorGain,
  capacitorStepResponse,
  fft,
  gaussian,
  mulberry32,
  peakFrequency,
  pendulumEnergy,
  rlcMetrics,
  signalSample,
  stepDrivenPendulum,
  thdPercent,
  windowCoefficients,
} from '../../lib/signal.ts';

const close = (actual, expected, tol, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg}: expected ${expected} ± ${tol}, got ${actual}`);

test('FFT satisfies Parseval and rejects non power-of-two sizes', () => {
  const rng = mulberry32(7);
  const n = 256;
  const re = new Float64Array(n).map(() => rng() - 0.5);
  const im = new Float64Array(n);
  const timeEnergy = re.reduce((acc, v) => acc + v * v, 0);
  fft(re, im);
  let freqEnergy = 0;
  for (let k = 0; k < n; k += 1) freqEnergy += re[k] * re[k] + im[k] * im[k];
  close(freqEnergy / n, timeEnergy, 1e-9, 'Parseval');
  assert.throws(() => fft(new Float64Array(6), new Float64Array(6)));
});

test('amplitude spectrum recovers a bin-centred sine amplitude and frequency', () => {
  const fs = 1024;
  const n = 512;
  const f = 64;
  const samples = Array.from({ length: n }, (_, i) => 0.8 * Math.sin((2 * Math.PI * f * i) / fs));
  const spec = amplitudeSpectrum(samples, windowCoefficients('rect', n));
  const peak = peakFrequency(spec, fs);
  close(peak.hz, f, 0.01, 'peak frequency');
  close(peak.amplitude, 0.8, 1e-6, 'peak amplitude');
});

test('Hann window keeps amplitude near true for off-bin tones and THD tracks distortion', () => {
  const fs = 1000;
  const n = 512;
  const win = windowCoefficients('hann', n);
  const clean = Array.from({ length: n }, (_, i) => signalSample(i / fs, { frequencyHz: 37.3, amplitude: 1, distortion: 0, noise: 0, mainsHum: false }, 0));
  const cleanSpec = amplitudeSpectrum(clean, win);
  const peak = peakFrequency(cleanSpec, fs);
  close(peak.hz, 37.3, 0.4, 'interpolated peak');
  assert.ok(peak.amplitude > 0.82 && peak.amplitude <= 1.0, `Hann scalloping bounded, got ${peak.amplitude}`);
  assert.ok(thdPercent(cleanSpec, 37.3, fs) < 1.5);

  const dirty = Array.from({ length: n }, (_, i) => signalSample(i / fs, { frequencyHz: 37.3, amplitude: 1, distortion: 0.6, noise: 0, mainsHum: false }, 0));
  const thd = thdPercent(amplitudeSpectrum(dirty, win), 37.3, fs);
  // Expected sqrt(0.30² + 0.198²) ≈ 36 % before window scalloping.
  assert.ok(thd > 28 && thd < 42, `THD ${thd}`);
});

test('seeded gaussian noise has roughly unit variance', () => {
  const rng = mulberry32(42);
  let sum = 0;
  let sumSq = 0;
  const count = 20000;
  for (let i = 0; i < count; i += 1) {
    const g = gaussian(rng);
    sum += g;
    sumSq += g * g;
  }
  close(sum / count, 0, 0.03, 'mean');
  close(sumSq / count, 1, 0.05, 'variance');
});

test('series RLC resonance, Q and capacitor gain at resonance', () => {
  const p = { resistance: 20, inductance: 0.01, capacitance: 1e-6 };
  const m = rlcMetrics(p);
  close(m.resonanceHz, 1 / (2 * Math.PI * Math.sqrt(0.01 * 1e-6)), 1e-9, 'f0');
  close(m.q, 5, 1e-9, 'Q');
  assert.equal(m.regime, 'underdamped');
  close(capacitorGain(p, m.resonanceHz), m.q, 1e-9, '|Vc/Vin| at f0 equals Q');
  close(capacitorGain(p, 1), 1, 1e-4, 'unity gain at DC');
});

test('step responses settle at 1 for every damping regime', () => {
  const cases = [
    { resistance: 20, inductance: 0.01, capacitance: 1e-6 },
    { resistance: 200, inductance: 0.01, capacitance: 1e-6 },
    { resistance: 2000, inductance: 0.01, capacitance: 1e-6 },
  ];
  const regimes = cases.map((p) => rlcMetrics(p).regime);
  assert.deepEqual(regimes, ['underdamped', 'critically damped', 'overdamped']);
  for (const p of cases) {
    assert.equal(capacitorStepResponse(p, 0), 0);
    close(capacitorStepResponse(p, 0.5), 1, 1e-6, `settled ${rlcMetrics(p).regime}`);
  }
  const under = cases[0];
  const m = rlcMetrics(under);
  const peakTime = Math.PI / (m.omega0 * Math.sqrt(1 - m.zeta ** 2));
  const overshoot = Math.exp((-m.zeta * Math.PI) / Math.sqrt(1 - m.zeta ** 2));
  close(capacitorStepResponse(under, peakTime), 1 + overshoot, 1e-9, 'first overshoot');
});

test('undriven, undamped pendulum conserves energy under RK4', () => {
  let s = { t: 0, theta: 2.4, omega: 0 };
  const e0 = pendulumEnergy(s);
  for (let i = 0; i < 5000; i += 1) s = stepDrivenPendulum(s, 0.01, { q: 1e9, drive: 0, driveFrequency: 2 / 3 });
  close(pendulumEnergy(s), e0, e0 * 1e-4, 'energy drift');
});
