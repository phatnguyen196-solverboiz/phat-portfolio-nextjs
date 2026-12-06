'use client';

import { useState } from 'react';
import { PhaseSpace } from '@/components/lab/phase-space';
import { RlcResonance } from '@/components/lab/rlc-resonance';
import { SpectrumAnalyzer } from '@/components/lab/spectrum-analyzer';

const INSTRUMENTS = [
  {
    id: 'spectrum',
    channel: 'CH1',
    name: 'Spectrum analyzer',
    summary: 'A synthetic ESP32-style ADC stream at 1 kS/s: triggered scope trace, 512-point FFT with Hann or rectangular windowing, harmonic markers and a scrolling spectrogram.',
  },
  {
    id: 'rlc',
    channel: 'CH2',
    name: 'RLC resonance',
    summary: 'Series RLC network analyzer: Bode magnitude and phase of the capacitor voltage, measured −3 dB band and the analytic step response for each damping regime.',
  },
  {
    id: 'phase',
    channel: 'CH3',
    name: 'Phase space',
    summary: 'Damped, driven pendulum integrated with RK4. The phosphor trace shows the orbit in (θ, ω); amber Poincaré points sampled once per drive period reveal periodic orbits, period doubling and the strange attractor.',
  },
] as const;

type InstrumentId = (typeof INSTRUMENTS)[number]['id'];

export function PhysicsLab() {
  const [active, setActive] = useState<InstrumentId>('spectrum');
  const current = INSTRUMENTS.find((item) => item.id === active) ?? INSTRUMENTS[0];

  return (
    <div className="bench">
      <div className="bench-head">
        <div className="bench-tabs" role="tablist" aria-label="Signal Bench instruments">
          {INSTRUMENTS.map((item) => (
            <button
              key={item.id}
              id={`bench-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={item.id === active}
              aria-controls="bench-panel"
              className="bench-tab"
              onClick={() => setActive(item.id)}
            >
              <span className="bench-tab-channel">{item.channel}</span>
              {item.name}
            </button>
          ))}
        </div>
        <span className="bench-live" aria-hidden="true"><span />Live · computed in your browser</span>
      </div>
      <p className="bench-summary">{current.summary}</p>
      <div id="bench-panel" role="tabpanel" aria-labelledby={`bench-tab-${active}`} className="bench-panel">
        {active === 'spectrum' && <SpectrumAnalyzer />}
        {active === 'rlc' && <RlcResonance />}
        {active === 'phase' && <PhaseSpace />}
      </div>
    </div>
  );
}
