// 2D geometric optics for the hero prism: Snell refraction, total internal
// reflection and Cauchy dispersion. Pure functions so they run under node --test.

export type Vec2 = { x: number; y: number };

export type Segment = { a: Vec2; b: Vec2 };

export type RayPath = {
  wavelengthNm: number;
  points: Vec2[];
  exitDirection: Vec2 | null;
  totalInternalReflections: number;
};

// Cauchy fit n(λ) = A + B / λ² (λ in µm), tuned to approximate SF11 dense flint
// across the visible band (n ≈ 1.84 at 400 nm, ≈ 1.78 at 700 nm).
export const flintGlass = { A: 1.749, B: 0.0151 } as const;

export function cauchyIndex(wavelengthNm: number, glass: { A: number; B: number } = flintGlass): number {
  const um = wavelengthNm / 1000;
  return glass.A + glass.B / (um * um);
}

export const vec = (x: number, y: number): Vec2 => ({ x, y });
export const add = (p: Vec2, q: Vec2): Vec2 => ({ x: p.x + q.x, y: p.y + q.y });
export const sub = (p: Vec2, q: Vec2): Vec2 => ({ x: p.x - q.x, y: p.y - q.y });
export const scale = (p: Vec2, s: number): Vec2 => ({ x: p.x * s, y: p.y * s });
export const dot = (p: Vec2, q: Vec2): number => p.x * q.x + p.y * q.y;

export function normalize(p: Vec2): Vec2 {
  const len = Math.hypot(p.x, p.y);
  return len > 0 ? { x: p.x / len, y: p.y / len } : { x: 0, y: 0 };
}

export function rotate(p: Vec2, radians: number): Vec2 {
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/**
 * Vector form of Snell's law. `normal` must face against `direction`
 * (dot(direction, normal) < 0). Returns null on total internal reflection.
 */
export function refract(direction: Vec2, normal: Vec2, eta: number): Vec2 | null {
  const cosI = -dot(direction, normal);
  const sinT2 = eta * eta * (1 - cosI * cosI);
  if (sinT2 > 1) return null;
  const cosT = Math.sqrt(1 - sinT2);
  return normalize(add(scale(direction, eta), scale(normal, eta * cosI - cosT)));
}

export function reflect(direction: Vec2, normal: Vec2): Vec2 {
  return sub(direction, scale(normal, 2 * dot(direction, normal)));
}

/** Distance t along the ray to the segment, or null if missed. */
export function intersectSegment(origin: Vec2, direction: Vec2, segment: Segment): number | null {
  const edge = sub(segment.b, segment.a);
  const denom = direction.x * edge.y - direction.y * edge.x;
  if (Math.abs(denom) < 1e-12) return null;
  const diff = sub(segment.a, origin);
  const t = (diff.x * edge.y - diff.y * edge.x) / denom;
  const u = (diff.x * direction.y - diff.y * direction.x) / denom;
  if (t <= 1e-9 || u < 0 || u > 1) return null;
  return t;
}

/** Equilateral prism, apex up (screen coordinates: +y points down). */
export function equilateralPrism(center: Vec2, side: number): Vec2[] {
  const h = (Math.sqrt(3) / 2) * side;
  return [
    vec(center.x, center.y - (2 / 3) * h),
    vec(center.x + side / 2, center.y + h / 3),
    vec(center.x - side / 2, center.y + h / 3),
  ];
}

function edgesOf(polygon: Vec2[]): Segment[] {
  return polygon.map((a, i) => ({ a, b: polygon[(i + 1) % polygon.length] }));
}

function outwardNormal(segment: Segment, centroid: Vec2): Vec2 {
  const edge = sub(segment.b, segment.a);
  let n = normalize(vec(edge.y, -edge.x));
  const mid = scale(add(segment.a, segment.b), 0.5);
  if (dot(n, sub(mid, centroid)) < 0) n = scale(n, -1);
  return n;
}

/**
 * Traces one monochromatic ray through a convex polygon of index n surrounded by
 * air. Up to `maxBounces` total internal reflections are followed.
 */
export function traceThroughPolygon(
  origin: Vec2,
  direction: Vec2,
  polygon: Vec2[],
  n: number,
  wavelengthNm: number,
  maxBounces = 4,
): RayPath {
  const edges = edgesOf(polygon);
  const centroid = scale(polygon.reduce((acc, p) => add(acc, p), vec(0, 0)), 1 / polygon.length);
  const points: Vec2[] = [origin];
  let pos = origin;
  let dir = normalize(direction);
  let inside = false;
  let tir = 0;

  for (let step = 0; step < maxBounces + 2; step += 1) {
    let best: { t: number; edge: Segment } | null = null;
    for (const edge of edges) {
      const t = intersectSegment(pos, dir, edge);
      if (t !== null && (!best || t < best.t)) best = { t, edge };
    }
    if (!best) {
      return { wavelengthNm, points, exitDirection: inside ? null : dir, totalInternalReflections: tir };
    }

    pos = add(pos, scale(dir, best.t));
    points.push(pos);
    const outward = outwardNormal(best.edge, centroid);

    if (!inside) {
      const refracted = refract(dir, outward, 1 / n);
      if (!refracted) return { wavelengthNm, points, exitDirection: null, totalInternalReflections: tir };
      dir = refracted;
      inside = true;
    } else {
      const inward = scale(outward, -1);
      const refracted = refract(dir, inward, n);
      if (refracted) {
        return { wavelengthNm, points, exitDirection: refracted, totalInternalReflections: tir };
      }
      dir = reflect(dir, inward);
      tir += 1;
    }
  }

  return { wavelengthNm, points, exitDirection: null, totalInternalReflections: tir };
}

/** Signed angle between two directions in degrees, in [0, 180]. */
export function deviationDeg(incoming: Vec2, outgoing: Vec2): number {
  const c = Math.max(-1, Math.min(1, dot(normalize(incoming), normalize(outgoing))));
  return (Math.acos(c) * 180) / Math.PI;
}

/** Closed form minimum deviation of a prism with apex angle A (radians). */
export function minimumDeviationDeg(n: number, apexRad: number): number {
  return ((2 * Math.asin(n * Math.sin(apexRad / 2)) - apexRad) * 180) / Math.PI;
}

export type PrismBeam = {
  entry: Vec2;
  incoming: Vec2;
  source: Vec2;
};

/**
 * Builds the incident white beam that hits the middle of the prism's left face
 * at `incidenceDeg` from its normal, arriving from below-left.
 */
export function beamForIncidence(polygon: Vec2[], incidenceDeg: number, sourceDistance: number): PrismBeam {
  const [apex, , baseLeft] = polygon;
  const face: Segment = { a: baseLeft, b: apex };
  const centroid = scale(polygon.reduce((acc, p) => add(acc, p), vec(0, 0)), 1 / polygon.length);
  const outward = outwardNormal(face, centroid);
  const entry = scale(add(face.a, face.b), 0.5);
  const inward = scale(outward, -1);
  // Positive rotation in screen space (y down) turns the inward normal so the beam rises toward the face.
  const incoming = normalize(rotate(inward, (-incidenceDeg * Math.PI) / 180));
  const source = sub(entry, scale(incoming, sourceDistance));
  return { entry, incoming, source };
}

/** Approximate visible wavelength to sRGB (0-255), after Dan Bruton's piecewise fit. */
export function wavelengthToRgb(nm: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 780) { r = 1; }

  let factor = 1;
  if (nm < 420) factor = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm > 700) factor = 0.3 + (0.7 * (780 - nm)) / 80;

  const gamma = 0.8;
  const channel = (c: number) => Math.round(255 * Math.pow(Math.max(0, c) * factor, gamma));
  return [channel(r), channel(g), channel(b)];
}
