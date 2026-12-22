/** Draws shareable pictures on a canvas. Everything happens in the browser: nothing a visitor types is sent anywhere. */
import { PALETTES, type Palette } from './palettes';
import { paintBattleworld } from './battleworld';

type Ctx = CanvasRenderingContext2D;
export const STORY = { w: 1080, h: 1920 };
export const WIDE = { w: 1920, h: 1080 };
export const designs = [['battleworld', 'Battleworld'], ['eclipse', 'Eclipse'], ['collision', 'Collision'], ['incursion', 'Incursion'], ['portal', 'Portal'], ['shattered', 'Shattered'], ['cosmos', 'Cosmos']] as const;
export const formats = [['story', 'Portrait (9:16)'], ['wide', 'Landscape (16:9)']] as const;
export type Format = (typeof formats)[number][0];
export type Design = (typeof designs)[number][0];
export const sizeOf = (f: Format) => (f === 'wide' ? WIDE : STORY);
export const wordings = [['counting', 'Counting down'], ['there', 'I’ll be there']] as const;
export type Wording = (typeof wordings)[number][0];
/** A countdown poster for Avengers: Secret Wars. `days` is how many days are left, or null to show the date instead. */
export interface CountdownPoster { design: Design; format: Format; wording: Wording; days: number | null; name: string; line: string }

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

type Art = { w: number; h: number; fx: number; fy: number; s: number };

function stars(c: Ctx, { w, h }: Art, seed: number, n: number) {
  const rnd = random(seed);
  for (let i = 0; i < n; i++) { c.fillStyle = `rgba(222,255,234,${0.08 + rnd() * 0.45})`; c.beginPath(); c.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 1.6, 0, 7); c.fill(); }
}

/** Three circles, the three universes of the film, overlapping at a bright point. */
function paintCollision(c: Ctx, { fx, fy, s }: Art) {
  const r = 255 * s;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, 760 * s, [[0, 'rgba(48,200,112,.34)'], [0.5, 'rgba(16,110,60,.14)'], [1, 'rgba(0,0,0,0)']]);
  const circles: [number, number, string][] = [[fx - 150 * s, fy - 90 * s, '150,172,158'], [fx + 150 * s, fy - 90 * s, '31,168,90'], [fx, fy + 165 * s, '201,162,75']];
  for (const [x, y, color] of circles) {
    glow(c, x, y, r, [[0, `rgba(${color},.05)`], [0.8, `rgba(${color},.16)`], [0.99, `rgba(${color},.34)`], [1, 'rgba(0,0,0,0)']]);
    for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(${color},${0.95 - i * 0.26})`; c.lineWidth = (i ? 1.5 : 5) * s; c.setLineDash(i ? [(40 + i * 60) * s, 18 * i * s] : []); c.beginPath(); c.arc(x, y, r + i * 20 * s, i, i + 6.283); c.stroke(); }
  }
  c.setLineDash([]);
  glow(c, fx, fy, 190 * s, [[0, 'rgba(255,255,255,1)'], [0.14, 'rgba(196,255,218,.8)'], [0.5, 'rgba(31,168,90,.3)'], [1, 'rgba(0,0,0,0)']]);
  c.restore();
}

/** Two worlds, one above and one below, almost touching. */
function paintIncursion(c: Ctx, a: Art) {
  const { fx, fy, s } = a, rnd = random(5);
  stars(c, a, 5, 150);
  for (const dir of [1, -1]) {
    const r = 1080 * s, y = fy - dir * 1100 * s, edge = y + dir * r, g = c.createLinearGradient(0, edge - dir * 420 * s, 0, edge);
    g.addColorStop(0, '#030705'); g.addColorStop(0.75, '#0a2417'); g.addColorStop(1, '#2d9c60');
    c.save(); c.shadowColor = 'rgba(80,230,140,.9)'; c.shadowBlur = 90 * s; c.fillStyle = g; c.beginPath(); c.arc(fx, y, r, 0, 7); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(fx, y, r, 0, 7); c.clip();
    for (let i = 0; i < 46; i++) { const d = rnd() * 230 * s, t = (rnd() - 0.5) * 1; c.strokeStyle = `rgba(150,255,196,${0.28 * (1 - d / (230 * s))})`; c.lineWidth = (1 + rnd() * 3) * s; c.beginPath(); c.arc(fx, y, r - d, dir * Math.PI / 2 + t, dir * Math.PI / 2 + t + 0.05 + rnd() * 0.25); c.stroke(); }
    c.restore();
  }
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(fx, fy); c.scale(1, 0.1);
  glow(c, 0, 0, 900 * s, [[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(196,255,218,.85)'], [0.45, 'rgba(48,200,112,.4)'], [1, 'rgba(0,0,0,0)']]);
  c.restore(); c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, 420 * s, [[0, 'rgba(222,255,234,.75)'], [0.2, 'rgba(48,200,112,.32)'], [1, 'rgba(0,0,0,0)']]); c.restore();
}

/** A dark world in front of a green sun: a corona of streamers and one blinding point on the rim. */
function paintEclipse(c: Ctx, a: Art) {
  const { fx, fy, s } = a, R = 250 * s, rnd = random(61), flare = -0.72;
  stars(c, a, 13, 160);
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, R * 3.4, [[0, 'rgba(48,200,112,.5)'], [0.3, 'rgba(48,200,112,.22)'], [0.6, 'rgba(16,110,60,.08)'], [1, 'rgba(0,0,0,0)']]);
  // Corona streamers, longest along a slanted axis, like a real eclipse.
  for (let i = 0; i < 260; i++) {
    const t = rnd() * 6.283, axis = Math.pow(Math.abs(Math.cos(t - 0.5)), 3), len = R * (0.15 + rnd() * 0.5 + axis * rnd() * 1.6), bend = (rnd() - 0.5) * 0.25;
    const x0 = fx + Math.cos(t) * R * 0.98, y0 = fy + Math.sin(t) * R * 0.98, x1 = fx + Math.cos(t + bend) * (R + len), y1 = fy + Math.sin(t + bend) * (R + len);
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(${rnd() < 0.3 ? '255,255,255' : '170,255,205'},${0.18 + rnd() * 0.3})`); g.addColorStop(1, 'rgba(48,200,112,0)');
    c.strokeStyle = g; c.lineWidth = (0.6 + rnd() * 2.2) * s;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(fx + Math.cos(t) * (R + len * 0.5), fy + Math.sin(t) * (R + len * 0.5), x1, y1); c.stroke();
  }
  glow(c, fx, fy, R * 1.45, [[0.6, 'rgba(0,0,0,0)'], [0.69, 'rgba(230,255,240,.95)'], [0.74, 'rgba(120,255,170,.5)'], [1, 'rgba(0,0,0,0)']]);
  c.restore();
  // The world in front
  const disc = c.createRadialGradient(fx - R * 0.3, fy - R * 0.3, 0, fx, fy, R);
  disc.addColorStop(0, '#07130d'); disc.addColorStop(1, '#010302');
  c.fillStyle = disc; c.beginPath(); c.arc(fx, fy, R, 0, 7); c.fill();
  c.strokeStyle = 'rgba(200,255,222,.55)'; c.lineWidth = 2 * s; c.stroke();
  // The diamond ring: one point of sunlight breaking past the edge, with a lens streak.
  const dx = fx + Math.cos(flare) * R, dy = fy + Math.sin(flare) * R;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, dx, dy, 150 * s, [[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(230,255,240,.9)'], [0.4, 'rgba(120,255,170,.3)'], [1, 'rgba(0,0,0,0)']]);
  c.translate(dx, dy); c.scale(1, 0.035);
  glow(c, 0, 0, 900 * s, [[0, 'rgba(255,255,255,.95)'], [0.2, 'rgba(170,255,205,.5)'], [1, 'rgba(0,0,0,0)']]);
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [k, r, al] of [[0.55, 26, 0.18], [1.25, 14, 0.22], [1.7, 40, 0.1]] as const) {
    const x = dx + (fx - dx) * k * 2, y = dy + (fy - dy) * k * 2;
    glow(c, x, y, r * s, [[0, `rgba(170,255,205,${al})`], [0.7, `rgba(48,200,112,${al * 0.6})`], [1, 'rgba(0,0,0,0)']]);
  }
  c.restore();
}

/** A ring of sparks, like a doorway opening between worlds. */
function paintPortal(c: Ctx, a: Art) {
  const { fx, s } = a, fy = a.fy - 40 * a.s, R = 300 * s, rnd = random(23);
  stars(c, a, 9, 110);
  const inner = c.createRadialGradient(fx, fy, 0, fx, fy, R);
  inner.addColorStop(0, '#0d3a24'); inner.addColorStop(0.8, '#04140c'); inner.addColorStop(1, '#020604');
  c.fillStyle = inner; c.beginPath(); c.arc(fx, fy, R, 0, 7); c.fill();
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, R * 1.9, [[0.45, 'rgba(0,0,0,0)'], [0.52, 'rgba(48,200,112,.38)'], [0.62, 'rgba(201,162,75,.14)'], [1, 'rgba(0,0,0,0)']]);
  const colors = ['255,226,150', '120,255,170', '236,208,138', '255,255,255'];
  for (let i = 0; i < 1400; i++) {
    const t = rnd() * 6.283, r = R + (rnd() + rnd() - 1) * 26 * s, x = fx + Math.cos(t) * r, y = fy + Math.sin(t) * r, len = (8 + rnd() * 38) * s;
    c.strokeStyle = `rgba(${colors[i % 4]},${0.25 + rnd() * 0.6})`; c.lineWidth = (0.8 + rnd() * 2) * s;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.sin(t) * len, y + Math.cos(t) * len); c.stroke();
  }
  for (let i = 0; i < 160; i++) {
    const t = rnd() * 6.283, r = R + rnd() * 260 * s, x = fx + Math.cos(t) * r, y = fy + Math.sin(t) * r;
    c.fillStyle = `rgba(${colors[i % 3]},${0.2 + rnd() * 0.6})`; c.beginPath(); c.arc(x, y + rnd() * 60 * s, (1 + rnd() * 2.4) * s, 0, 7); c.fill();
  }
  c.restore();
}

/** Reality cracking like glass from a single point. */
function paintShattered(c: Ctx, a: Art) {
  const { fx, fy, s } = a, rnd = random(41), n = 22, K = 9;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, 820 * s, [[0, 'rgba(48,200,112,.4)'], [0.35, 'rgba(16,110,60,.14)'], [1, 'rgba(0,0,0,0)']]);
  c.restore();
  const pts: [number, number][][] = [];
  for (let i = 0; i < n; i++) {
    const base = (i / n) * 6.283 + (rnd() - 0.5) * 0.18, ray: [number, number][] = [];
    for (let k = 0; k < K; k++) { const r = (k ? 50 * Math.pow(1.62, k) : 14) * s * (0.85 + rnd() * 0.3), t = base + (rnd() - 0.5) * 0.08; ray.push([fx + Math.cos(t) * r, fy + Math.sin(t) * r]); }
    pts.push(ray);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < K - 1; k++) {
    if (rnd() < 0.45) continue;
    const A = pts[i][k], B = pts[(i + 1) % n][k], C = pts[(i + 1) % n][k + 1], D = pts[i][k + 1];
    const g = c.createLinearGradient(A[0], A[1], C[0], C[1]); g.addColorStop(0, `rgba(200,255,222,${0.03 + rnd() * 0.12})`); g.addColorStop(1, 'rgba(48,200,112,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.lineTo(...C); c.lineTo(...D); c.closePath(); c.fill();
  }
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < K - 1; k++) { c.strokeStyle = `rgba(222,255,234,${0.75 - k * 0.08})`; c.lineWidth = Math.max(0.8, (3.2 - k * 0.32) * s); c.beginPath(); c.moveTo(...pts[i][k]); c.lineTo(...pts[i][k + 1]); c.stroke(); }
    for (let k = 1; k < K; k++) if (rnd() < 0.6) { c.strokeStyle = `rgba(150,255,196,${0.5 - k * 0.045})`; c.lineWidth = Math.max(0.6, (2 - k * 0.15) * s); c.beginPath(); c.moveTo(...pts[i][k]); c.lineTo(...pts[(i + 1) % n][k]); c.stroke(); }
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, fx, fy, 160 * s, [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(196,255,218,.7)'], [1, 'rgba(0,0,0,0)']]); c.restore();
}

/** A spiral galaxy, tilted. */
function paintCosmos(c: Ctx, a: Art) {
  const { fx, fy, s } = a, rnd = random(77);
  stars(c, a, 3, 220);
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(fx, fy); c.rotate(-0.35); c.scale(1, 0.58);
  glow(c, 0, 0, 820 * s, [[0, 'rgba(120,255,170,.4)'], [0.5, 'rgba(16,110,60,.12)'], [1, 'rgba(0,0,0,0)']]);
  const colors = ['150,255,196', '236,208,138', '255,255,255', '48,200,112'];
  for (let i = 0; i < 7000; i++) {
    const t = Math.pow(rnd(), 0.8), r = t * 720 * s, arm = (i % 3) * 2.094, ang = arm + t * 4.6 + (rnd() - 0.5) * (0.9 - t * 0.5), spread = (rnd() - 0.5) * 40 * s * (1 - t * 0.6);
    c.fillStyle = `rgba(${colors[i % 4]},${(0.3 + rnd() * 0.6) * (1 - t * 0.5)})`;
    const size = (0.8 + rnd() * 2.2) * s; c.fillRect(Math.cos(ang) * r + spread, Math.sin(ang) * r + spread, size, size);
  }
  glow(c, 0, 0, 280 * s, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,240,200,.75)'], [0.6, 'rgba(201,162,75,.2)'], [1, 'rgba(0,0,0,0)']]);
  c.restore();
}

/** Battleworld, the patchwork planet of Secret Wars. */
function paintBattle(c: Ctx, a: Art) { paintBattleworld(c, { w: a.w, h: a.h, cx: a.fx, cy: a.fy, R: 285 * a.s, spin: 0.9, time: 0 }); }

const painters: Record<Design, (c: Ctx, a: Art) => void> = { battleworld: paintBattle, eclipse: paintEclipse, collision: paintCollision, incursion: paintIncursion, portal: paintPortal, shattered: paintShattered, cosmos: paintCosmos };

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

function shade(c: Ctx, color: string) {
  const g = c.createLinearGradient(0, 560, 0, 1920);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(0.3, `rgba(${color},.82)`); g.addColorStop(1, `rgba(${color},1)`);
  c.fillStyle = g; c.fillRect(0, 560, 1080, 1360);
}
function footer(c: Ctx, site: string, note: string, x = 540, y = 1628) {
  c.textAlign = 'center'; c.fillStyle = '#d8d0ea'; c.font = body(600)(30); c.fillText(site, x, y);
  c.fillStyle = 'rgba(216,208,234,.62)'; c.font = body(500)(23); c.fillText(note, x, y + 40);
}

/** Lays out the words from the first baseline `y`, and returns where they end. With `paint` false it only measures. */
function words(c: Ctx, o: CountdownPoster, x: number, width: number, y: number, head: number, paint: boolean) {
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#efe9fb'; c.font = display(800)(head); if (paint) c.fillText(o.wording === 'counting' ? 'COUNTING DOWN TO' : 'I’LL BE THERE FOR', x, y);
  y += 14;
  const max = Math.round(head * 3.25), metal = c.createLinearGradient(0, y + 40, 0, y + max * 1.77);
  metal.addColorStop(0, '#fbf8ff'); metal.addColorStop(0.45, '#cfc2ea'); metal.addColorStop(1, '#d9b25e');
  for (const word of ['AVENGERS:', 'SECRET WARS']) {
    const s = fit(c, word, width, max, display(900));
    y += Math.round(s * 0.86); c.font = display(900)(s); c.fillStyle = metal; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; if (paint) c.fillText(word, x, y); c.shadowBlur = 0;
  }
  {
    const label = o.days === null ? 'DECEMBER 17, 2027' : o.days <= 0 ? 'IN CINEMAS NOW' : `${o.days} ${o.days === 1 ? 'DAY' : 'DAYS'} TO GO`;
    y += 92; c.font = display(800)(fit(c, label, width - 120, 76, display(800))); c.fillStyle = '#ecd08a'; if (paint) c.fillText(label, x, y);
  }
  if (o.line.trim()) {
    c.font = body(600)(42);
    const lines = twoLines(o.line, (t) => c.measureText(t).width <= width - 70);
    c.fillStyle = '#f4f2ee'; y += 24;
    for (const l of lines) { const s = fit(c, l, width - 50, 42, body(600)); c.font = body(600)(s); y += 52; if (paint) c.fillText(l, x, y); }
  }
  if (o.name.trim()) { const s = fit(c, o.name, Math.min(800, width - 80), 58, display(800)); c.font = display(800)(s); c.fillStyle = '#b99bff'; y += 76; if (paint) c.fillText(o.name.trim(), x, y); }
  return y;
}

/**
 * Portrait is 9:16, for stories: words stay out of the top 250 and bottom 250 pixels, where story apps put their own controls.
 * Landscape is 16:9: the picture sits on the right and the words on the left.
 */
export function drawCountdown(c: Ctx, o: CountdownPoster, site: string) {
  const { w, h } = sizeOf(o.format), wide = o.format === 'wide';
  c.fillStyle = '#07050c'; c.fillRect(0, 0, w, h);
  painters[o.design](c, wide ? { w, h, fx: 1400, fy: 540, s: 0.8 } : { w, h, fx: 540, fy: 460, s: 1 });
  // The older designs are drawn in green. Recolor them to Secret Wars purple, keeping their light and shade.
  if (o.design !== 'battleworld') { c.save(); c.globalCompositeOperation = 'hue'; c.fillStyle = '#8b5cf6'; c.fillRect(0, 0, w, h); c.restore(); }
  if (!wide) { shade(c, '7,5,12'); words(c, o, 540, 930, 826, 92, true); footer(c, site, 'Unofficial fan poster'); return; }
  const g = c.createLinearGradient(0, 0, 1250, 0);
  g.addColorStop(0, 'rgba(7,5,12,.97)'); g.addColorStop(0.62, 'rgba(7,5,12,.85)'); g.addColorStop(1, 'rgba(7,5,12,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1250, h);
  // Measure first, so the words can be centred in the space above the footer.
  const head = 70, end = words(c, o, 560, 860, 0, head, false), top = -head * 0.74;
  words(c, o, 560, 860, Math.round(500 - (end + top) / 2), head, true);
  footer(c, site, 'Unofficial fan poster', 560, 990);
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

/** A 9:16 card of a visitor's Secret Wars predictions. Words stay inside the story-app safe zone. */
export function drawPredictions(c: Ctx, o: { lives: string[]; falls: string[]; hero?: string }, site: string) {
  c.fillStyle = '#07050c'; c.fillRect(0, 0, 1080, 1920);
  paintBattleworld(c, { w: 1080, h: 1920, cx: 540, cy: 430, R: 175, spin: 0.9, time: 0 });
  shade(c, '7,5,12');
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#efe9fb'; c.font = display(800)(64); c.fillText('MY PREDICTIONS FOR', 540, 700);
  const metal = c.createLinearGradient(0, 710, 0, 900); metal.addColorStop(0, '#fbf8ff'); metal.addColorStop(0.45, '#cfc2ea'); metal.addColorStop(1, '#d9b25e');
  const s = fit(c, 'SECRET WARS', 930, 230, display(900)); c.font = display(900)(s); c.fillStyle = metal; c.fillText('SECRET WARS', 540, 700 + Math.round(s * 0.86));
  let y = 700 + Math.round(s * 0.86) + 78;
  if (o.hero) { const t = `HERO OF THE FILM: ${o.hero.toUpperCase()}`; c.font = display(800)(fit(c, t, 900, 50, display(800))); c.fillStyle = '#ecd08a'; c.fillText(t, 540, y); y += 30; }
  const col = (title: string, names: string[], x: number, color: string) => {
    let yy = y + 66; c.font = display(800)(54); c.fillStyle = color; c.fillText(title, x, yy); yy += 18;
    const shown = names.length > 8 ? [...names.slice(0, 7), `and ${names.length - 7} more`] : names;
    if (!shown.length) { c.font = body(500)(34); c.fillStyle = 'rgba(239,233,251,.5)'; c.fillText('No one', x, yy + 50); }
    for (const n of shown) { yy += 54; c.font = body(600)(fit(c, n, 440, 38, body(600))); c.fillStyle = '#f4f2ee'; c.fillText(n, x, yy); }
  };
  col('SURVIVES', o.lives, 290, '#8fe6bd'); col('FALLS', o.falls, 790, '#ff7a8a');
  c.strokeStyle = 'rgba(207,194,234,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(540, y + 30); c.lineTo(540, y + 530); c.stroke();
  footer(c, site, 'Fan predictions, not spoilers');
}
