import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  beamForIncidence,
  cauchyIndex,
  deviationDeg,
  equilateralPrism,
  minimumDeviationDeg,
  normalize,
  refract,
  traceThroughPolygon,
  vec,
  wavelengthToRgb,
} from '../../lib/optics.ts';

const close = (actual, expected, tol, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg}: expected ${expected} ± ${tol}, got ${actual}`);

test('Cauchy flint index falls with wavelength across the visible band', () => {
  const violet = cauchyIndex(400);
  const red = cauchyIndex(700);
  assert.ok(violet > red);
  close(violet, 1.843, 0.002, 'n(400 nm)');
  close(red, 1.780, 0.002, 'n(700 nm)');
});

test('refract obeys Snell and reports total internal reflection', () => {
  const normal = vec(0, -1);
  const incidence = (40 * Math.PI) / 180;
  const dir = vec(Math.sin(incidence), Math.cos(incidence));
  const out = refract(dir, normal, 1 / 1.5);
  assert.ok(out);
  close(Math.sin(incidence), 1.5 * out.x, 1e-9, 'n1 sin i = n2 sin t');

  const critical = Math.asin(1 / 1.5);
  const beyond = vec(Math.sin(critical + 0.01), Math.cos(critical + 0.01));
  assert.equal(refract(beyond, normal, 1.5), null);
  const below = vec(Math.sin(critical - 0.01), Math.cos(critical - 0.01));
  assert.ok(refract(below, normal, 1.5));
});

test('beam hits the left face from below-left at the requested incidence', () => {
  const prism = equilateralPrism(vec(500, 300), 200);
  const beam = beamForIncidence(prism, 55, 400);
  assert.ok(beam.incoming.x > 0 && beam.incoming.y < 0, 'travels right and up');
  assert.ok(beam.source.x < beam.entry.x && beam.source.y > beam.entry.y, 'source below-left');
  const faceNormal = normalize(vec(-Math.sqrt(3) / 2, -0.5));
  const cosI = -(beam.incoming.x * faceNormal.x + beam.incoming.y * faceNormal.y);
  close((Math.acos(cosI) * 180) / Math.PI, 55, 1e-6, 'incidence angle');
});

test('traced deviation reaches the closed-form minimum deviation', () => {
  const prism = equilateralPrism(vec(0, 0), 10);
  const n = cauchyIndex(589);
  let best = Infinity;
  for (let i = 40; i <= 89; i += 0.05) {
    const beam = beamForIncidence(prism, i, 50);
    const path = traceThroughPolygon(beam.source, beam.incoming, prism, n, 589);
    if (path.exitDirection && path.totalInternalReflections === 0) {
      best = Math.min(best, deviationDeg(beam.incoming, path.exitDirection));
    }
  }
  close(best, minimumDeviationDeg(n, Math.PI / 3), 0.05, 'minimum deviation');
});

test('violet deviates more than red and small incidence triggers TIR', () => {
  const prism = equilateralPrism(vec(0, 0), 10);
  const beam = beamForIncidence(prism, 68, 50);
  const violet = traceThroughPolygon(beam.source, beam.incoming, prism, cauchyIndex(410), 410);
  const red = traceThroughPolygon(beam.source, beam.incoming, prism, cauchyIndex(690), 690);
  assert.ok(violet.exitDirection && red.exitDirection);
  assert.ok(deviationDeg(beam.incoming, violet.exitDirection) > deviationDeg(beam.incoming, red.exitDirection));

  const steep = beamForIncidence(prism, 20, 50);
  const trapped = traceThroughPolygon(steep.source, steep.incoming, prism, cauchyIndex(410), 410);
  assert.ok(trapped.totalInternalReflections >= 1);
});

test('wavelength colours map to the expected hues', () => {
  const [r1, , b1] = wavelengthToRgb(450);
  assert.ok(b1 > r1);
  const [r2, g2, b2] = wavelengthToRgb(650);
  assert.ok(r2 > g2 && r2 > b2);
});
