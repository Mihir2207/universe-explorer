/** Draws shareable pictures on a canvas. Everything happens in the browser: nothing a visitor types is sent anywhere. */
import { PALETTES, type Palette } from './palettes';

type Ctx = CanvasRenderingContext2D;
export const STORY = { w: 1080, h: 1920 };
export const designs = [['strands', 'Timelines'], ['collision', 'Collision'], ['incursion', 'Incursion']] as const;
export type Design = (typeof designs)[number][0];
export interface WatchedPoster { design: Design; seen: boolean; name: string; line: string; rating: number }

const DISPLAY = '"Big Shoulders Variable"', BODY = '"Instrument Sans Variable"';
/** A canvas does not wait for web fonts, so they have to be loaded before drawing. */
export const fontsReady = () => Promise.all([`900 200px ${DISPLAY}`, `600 40px ${BODY}`].map((f) => document.fonts.load(f)));

function random(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function glow(c: Ctx, x: number, y: number, r: number, stops: [number, string][]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function paintStrands(c: Ctx, w: number, h: number, fx: number, fy: number, palette: Palette, count = 84) {
  const p = PALETTES[palette], rnd = random(11), size = Math.min(w, h);
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, size * 0.75, [[0, `rgba(${p.glow[0]},.5)`], [0.07, `rgba(${p.glow[1]},.34)`], [0.4, `rgba(${p.glow[2]},.16)`], [1, 'rgba(0,0,0,0)']]);
  for (let i = 0; i < count; i++) {
    const color = p.strands[rnd() < 0.5 ? 0 : rnd() < 0.6 ? 1 : 2], y0 = ((i + 0.5) / count) * h * 1.5 - h * 0.25, y1 = fy + (rnd() - 0.5) * h * 1.6, bend = (rnd() - 0.5) * size * 0.12;
    c.lineWidth = (0.6 + rnd() * 1.8) * (size / 900);
    for (const [x, y] of [[-10, y0], [w + 10, y1]]) {
      const g = c.createLinearGradient(x, 0, fx, 0);
      g.addColorStop(0, `rgba(${color},.06)`); g.addColorStop(0.5, `rgba(${color},.42)`); g.addColorStop(1, `rgba(${p.bright},.5)`);
      c.strokeStyle = g; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + (fx - x) * 0.5, y + bend, x + (fx - x) * 0.55, fy, fx, fy); c.stroke();
    }
  }
  glow(c, fx, fy, size * 0.075, [[0, 'rgba(255,255,255,1)'], [0.2, `rgba(${p.core},.65)`], [1, `rgba(${p.edge},0)`]]);
  c.restore();
}

function paintCollision(c: Ctx) {
  const cx = 540, cy = 450, r = 255;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, cx, cy, 760, [[0, 'rgba(48,200,112,.34)'], [0.5, 'rgba(16,110,60,.14)'], [1, 'rgba(0,0,0,0)']]);
  const circles: [number, number, string][] = [[cx - 150, cy - 90, '150,172,158'], [cx + 150, cy - 90, '31,168,90'], [cx, cy + 165, '201,162,75']];
  for (const [x, y, color] of circles) {
    glow(c, x, y, r, [[0, `rgba(${color},.05)`], [0.8, `rgba(${color},.16)`], [0.99, `rgba(${color},.34)`], [1, 'rgba(0,0,0,0)']]);
    for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(${color},${0.95 - i * 0.26})`; c.lineWidth = i ? 1.5 : 5; c.setLineDash(i ? [40 + i * 60, 18 * i] : []); c.beginPath(); c.arc(x, y, r + i * 20, i, i + 6.283); c.stroke(); }
  }
  c.setLineDash([]);
  glow(c, cx, cy, 190, [[0, 'rgba(255,255,255,1)'], [0.14, 'rgba(196,255,218,.8)'], [0.5, 'rgba(31,168,90,.3)'], [1, 'rgba(0,0,0,0)']]);
  c.restore();
}

function paintIncursion(c: Ctx) {
  const rnd = random(5);
  for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(222,255,234,${0.1 + rnd() * 0.5})`; c.beginPath(); c.arc(rnd() * 1080, rnd() * 1920, 0.6 + rnd() * 1.7, 0, 7); c.fill(); }
  // Two worlds, one above and one below, almost touching.
  for (const [y, dir] of [[-620, 1], [1580, -1]]) {
    const r = 1080, edge = y + dir * r, g = c.createLinearGradient(0, edge - dir * 420, 0, edge);
    g.addColorStop(0, '#030705'); g.addColorStop(0.75, '#0a2417'); g.addColorStop(1, '#2d9c60');
    c.save(); c.shadowColor = 'rgba(80,230,140,.9)'; c.shadowBlur = 90; c.fillStyle = g; c.beginPath(); c.arc(540, y, r, 0, 7); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(540, y, r, 0, 7); c.clip();
    for (let i = 0; i < 46; i++) { const d = rnd() * 230, a = (rnd() - 0.5) * 1; c.strokeStyle = `rgba(150,255,196,${0.28 * (1 - d / 230)})`; c.lineWidth = 1 + rnd() * 3; c.beginPath(); c.arc(540, y, r - d, dir * Math.PI / 2 + a, dir * Math.PI / 2 + a + 0.05 + rnd() * 0.25); c.stroke(); }
    c.restore();
  }
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(540, 480); c.scale(1, 0.1);
  glow(c, 0, 0, 900, [[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(196,255,218,.85)'], [0.45, 'rgba(48,200,112,.4)'], [1, 'rgba(0,0,0,0)']]);
  c.restore(); c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, 540, 480, 420, [[0, 'rgba(222,255,234,.75)'], [0.2, 'rgba(48,200,112,.32)'], [1, 'rgba(0,0,0,0)']]); c.restore();
}

/** Largest font size at which the text fits, up to a limit. */
function fit(c: Ctx, text: string, width: number, max: number, font: (s: number) => string) {
  c.font = font(max);
  return Math.min(max, Math.floor((max * width) / Math.max(1, c.measureText(text).width)));
}
const display = (weight: number) => (s: number) => `${weight} ${s}px ${DISPLAY}`;
const body = (weight: number) => (s: number) => `${weight} ${s}px ${BODY}`;

/** Splits text over at most two lines, so a long comment stays readable. */
export function twoLines(text: string, fits: (s: string) => boolean): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length < 2 || fits(text.trim())) return [text.trim()];
  let best = [text.trim()], gap = Infinity;
  for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), d = Math.abs(a.length - b.length); if (d < gap) { gap = d; best = [a, b]; } }
  return best;
}

function star(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.44 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath();
}

function shade(c: Ctx, color: string) {
  const g = c.createLinearGradient(0, 560, 0, 1920);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(0.3, `rgba(${color},.82)`); g.addColorStop(1, `rgba(${color},1)`);
  c.fillStyle = g; c.fillRect(0, 560, 1080, 1360);
}
function footer(c: Ctx, site: string, note: string) {
  c.textAlign = 'center'; c.fillStyle = '#c9d8cf'; c.font = body(600)(30); c.fillText(site, 540, 1628);
  c.fillStyle = 'rgba(201,216,207,.62)'; c.font = body(500)(23); c.fillText(note, 540, 1668);
}

/** 9:16. Words stay out of the top 250 and bottom 250 pixels, where story apps put their own controls. */
export function drawWatched(c: Ctx, o: WatchedPoster, site: string) {
  c.fillStyle = '#040806'; c.fillRect(0, 0, 1080, 1920);
  if (o.design === 'strands') paintStrands(c, 1080, 1920, 540, 460, 'doom');
  else if (o.design === 'collision') paintCollision(c); else paintIncursion(c);
  shade(c, '4,8,6');

  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  let y = 826;
  c.fillStyle = '#e9f5ed'; c.font = display(800)(92); c.fillText(o.seen ? 'I’VE WATCHED' : 'I’M WATCHING', 540, y);
  y += 14;
  const metal = c.createLinearGradient(0, y + 40, 0, y + 530);
  metal.addColorStop(0, '#f6fbf7'); metal.addColorStop(0.42, '#b9cdc0'); metal.addColorStop(1, '#3fae70');
  for (const word of ['AVENGERS', 'DOOMSDAY']) {
    const s = fit(c, word, 930, 300, display(900));
    y += Math.round(s * 0.86); c.font = display(900)(s); c.fillStyle = metal; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillText(word, 540, y); c.shadowBlur = 0;
  }
  if (o.seen && o.rating) {
    y += 84;
    for (let i = 0; i < 5; i++) { star(c, 540 + (i - 2) * 78, y, 30); if (i < o.rating) { c.fillStyle = '#ecd08a'; c.fill(); } else { c.strokeStyle = 'rgba(236,208,138,.45)'; c.lineWidth = 3; c.stroke(); } }
    y += 20;
  }
  if (o.line.trim()) {
    c.font = body(600)(42);
    const lines = twoLines(o.line, (s) => c.measureText(s).width <= 860);
    c.fillStyle = '#f4f2ee'; y += 24;
    for (const l of lines) { const s = fit(c, l, 880, 42, body(600)); c.font = body(600)(s); y += 52; c.fillText(l, 540, y); }
  }
  if (o.name.trim()) { const s = fit(c, o.name, 800, 58, display(800)); c.font = display(800)(s); c.fillStyle = '#4fdc8c'; c.fillText(o.name.trim(), 540, y + 76); }
  footer(c, site, 'Unofficial fan poster');
}

export function drawScore(c: Ctx, o: { score: number; total: number; rank: string }, site: string) {
  c.fillStyle = '#08090d'; c.fillRect(0, 0, 1080, 1920);
  paintStrands(c, 1080, 1920, 540, 520, 'ember'); shade(c, '8,9,13');
  c.textAlign = 'center'; c.fillStyle = '#f4f2ee'; c.font = display(800)(92); c.fillText('MY MCU QUIZ SCORE', 540, 880);
  const g = c.createLinearGradient(0, 930, 0, 1250); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ecd08a');
  c.fillStyle = g; c.font = display(900)(400); c.fillText(`${o.score}/${o.total}`, 540, 1225);
  const s = fit(c, o.rank, 900, 110, display(800)); c.font = display(800)(s); c.fillStyle = '#ff5a5e'; c.fillText(o.rank, 540, 1425);
  c.fillStyle = '#f4f2ee'; c.font = body(600)(42); c.fillText('Can you beat it?', 540, 1520);
  footer(c, site, 'Unofficial fan quiz');
}
