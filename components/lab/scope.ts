// Drawing helpers shared by the Signal Bench instruments: an always-dark
// phosphor screen with a graticule, glowing traces and corner readouts.

export type Rect = { x: number; y: number; w: number; h: number };

export const SCREEN_BG = '#03101a';
export const PHOSPHOR = '#7fe9ff';
export const GRID = 'rgba(127, 233, 255, 0.09)';
export const GRID_AXIS = 'rgba(127, 233, 255, 0.22)';
export const LABEL = 'rgba(170, 214, 235, 0.72)';
export const MONO = "600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function clearScreen(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = SCREEN_BG;
  ctx.fillRect(0, 0, width, height);
  const vignette = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.2, width / 2, height / 2, Math.max(width, height) * 0.75);
  vignette.addColorStop(0, 'rgba(30, 90, 130, 0.10)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

export function drawGraticule(ctx: CanvasRenderingContext2D, r: Rect, divX: number, divY: number, axisRow = Math.round(divY / 2)) {
  ctx.save();
  ctx.lineWidth = 1;
  for (let i = 0; i <= divX; i += 1) {
    const x = Math.round(r.x + (i / divX) * r.w) + 0.5;
    ctx.strokeStyle = i === 0 || i === divX ? GRID_AXIS : GRID;
    ctx.beginPath();
    ctx.moveTo(x, r.y);
    ctx.lineTo(x, r.y + r.h);
    ctx.stroke();
  }
  for (let j = 0; j <= divY; j += 1) {
    const y = Math.round(r.y + (j / divY) * r.h) + 0.5;
    ctx.strokeStyle = j === 0 || j === divY || j === axisRow ? GRID_AXIS : GRID;
    ctx.beginPath();
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x + r.w, y);
    ctx.stroke();
  }
  // Minor ticks on the centre axis, like a real scope graticule.
  if (axisRow > 0 && axisRow < divY) {
    const y = r.y + (axisRow / divY) * r.h;
    ctx.strokeStyle = GRID_AXIS;
    for (let i = 0; i <= divX * 5; i += 1) {
      const x = Math.round(r.x + (i / (divX * 5)) * r.w) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y - 2.5);
      ctx.lineTo(x, y + 2.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Strokes the current path three times for a soft phosphor bloom. */
export function glowStroke(ctx: CanvasRenderingContext2D, color: string, width = 1.6) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.12;
  ctx.lineWidth = width * 5;
  ctx.stroke();
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = width * 2.2;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, align: CanvasTextAlign = 'left', color = LABEL) {
  ctx.save();
  ctx.font = MONO;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function formatHz(hz: number): string {
  if (hz >= 1000) return `${(hz / 1000).toFixed(hz >= 10000 ? 1 : 2)} kHz`;
  return `${hz.toFixed(hz >= 100 ? 0 : 1)} Hz`;
}

/** Maps a 0..1 slider position onto a logarithmic range. */
export function logScale(position: number, min: number, max: number): number {
  return min * Math.pow(max / min, position);
}

export function logPosition(value: number, min: number, max: number): number {
  return Math.log(value / min) / Math.log(max / min);
}

/** Lazily (re)creates an offscreen canvas matching the visible canvas' backing store. */
export function ensureLayer(
  layer: { canvas: HTMLCanvasElement | null; w: number; h: number },
  width: number,
  height: number,
  dpr: number,
): CanvasRenderingContext2D | null {
  const pw = Math.round(width * dpr);
  const ph = Math.round(height * dpr);
  if (!layer.canvas) layer.canvas = document.createElement('canvas');
  if (layer.w !== pw || layer.h !== ph) {
    layer.canvas.width = pw;
    layer.canvas.height = ph;
    layer.w = pw;
    layer.h = ph;
    const ctx = layer.canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = SCREEN_BG;
      ctx.fillRect(0, 0, width, height);
    }
    return ctx;
  }
  return layer.canvas.getContext('2d');
}
