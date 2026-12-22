/** Draws Battleworld: a planet made of mismatched regions. Shared by the animated background and the poster maker. */
type Ctx = CanvasRenderingContext2D;

function random(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/** Region colors, as "r,g,b": purples, golds, a cold teal, a rust red and a dusk blue, like stolen pieces of other worlds. */
const HUES = ['92,52,170', '201,162,75', '58,120,128', '150,52,48', '64,70,150', '120,80,190', '176,128,60', '40,90,80'];

interface Blob { lat: number; lon: number; r: number; dark: boolean }
interface Cell { lat0: number; lat1: number; lon0: number; lon1: number; color: string; shade: number; blobs: Blob[] }
const cells: Cell[] = [];
{
  const rnd = random(29);
  // Uneven bands of latitude, each cut into regions of different widths, and some regions cut again,
  // so the seams look like a patchwork rather than a ball.
  const bands = [-90, -64, -41, -22, -4, 15, 33, 52, 71, 90];
  const add = (lat0: number, lat1: number, lon0: number, lon1: number) => {
    const blobs = Array.from({ length: 3 + Math.floor(rnd() * 4) }, () => ({ lat: lat0 + rnd() * (lat1 - lat0), lon: lon0 + rnd() * (lon1 - lon0), r: 0.03 + rnd() * 0.07, dark: rnd() < 0.55 }));
    cells.push({ lat0, lat1, lon0, lon1, color: HUES[Math.floor(rnd() * HUES.length)], shade: 0.5 + rnd() * 0.5, blobs });
  };
  for (let b = 0; b < bands.length - 1; b++) {
    let lon = rnd() * 60;
    const end = lon + 360;
    while (lon < end) {
      const next = Math.min(end, lon + 26 + rnd() * 52), lat0 = bands[b], lat1 = bands[b + 1];
      if (rnd() < 0.45 && lat1 - lat0 > 15) { const mid = lat0 + (lat1 - lat0) * (0.35 + rnd() * 0.3); add(lat0, mid, lon, next); add(mid, lat1, lon, next); }
      else add(lat0, lat1, lon, next);
      lon = next;
    }
  }
}
const stars = (() => { const rnd = random(5); return Array.from({ length: 180 }, () => ({ x: rnd(), y: rnd(), r: 0.4 + rnd() * 1.4, a: 0.12 + rnd() * 0.5, tw: rnd() * 6.28 })); })();
const shards = (() => { const rnd = random(17); return Array.from({ length: 26 }, () => ({ a: rnd() * 6.28, d: 1.25 + rnd() * 0.6, s: 3 + rnd() * 9, sp: 0.4 + rnd() * 0.8, rot: rnd() * 6.28, color: HUES[Math.floor(rnd() * HUES.length)] })); })();

const TILT = 0.38;
/** Projects a point on the globe; z > 0 faces the viewer. */
function project(lat: number, lon: number, spin: number, cx: number, cy: number, R: number): [number, number, number] {
  const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180 + spin;
  const x = Math.cos(la) * Math.sin(lo), y = -Math.sin(la), z = Math.cos(la) * Math.cos(lo);
  const y2 = y * Math.cos(TILT) - z * Math.sin(TILT), z2 = y * Math.sin(TILT) + z * Math.cos(TILT);
  return [cx + x * R, cy + y2 * R, z2];
}

export interface BattleworldView { w: number; h: number; cx: number; cy: number; R: number; spin: number; time: number; stars?: boolean }

export function paintBattleworld(c: Ctx, { w, h, cx, cy, R, spin, time, stars: showStars = true }: BattleworldView) {
  c.save();
  if (showStars) for (const s of stars) { c.fillStyle = `rgba(236,226,255,${s.a * (0.65 + 0.35 * Math.sin(time * 0.0015 + s.tw))})`; c.fillRect(s.x * w, s.y * h, s.r, s.r); }
  c.globalCompositeOperation = 'lighter';
  const halo = c.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 2.4);
  halo.addColorStop(0, 'rgba(140,90,230,.38)'); halo.addColorStop(0.35, 'rgba(201,162,75,.12)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = halo; c.fillRect(cx - R * 2.4, cy - R * 2.4, R * 4.8, R * 4.8);
  c.globalCompositeOperation = 'source-over';

  // The globe
  c.fillStyle = '#0a0612'; c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.fill();
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.clip();
  const seams: [number, number][][] = [];
  for (const cell of cells) {
    const pts: [number, number, number][] = [], step = 6;
    for (let lon = cell.lon0; lon <= cell.lon1; lon += step) pts.push(project(cell.lat1, lon, spin, cx, cy, R));
    for (let lat = cell.lat1; lat >= cell.lat0; lat -= step) pts.push(project(lat, cell.lon1, spin, cx, cy, R));
    for (let lon = cell.lon1; lon >= cell.lon0; lon -= step) pts.push(project(cell.lat0, lon, spin, cx, cy, R));
    for (let lat = cell.lat0; lat <= cell.lat1; lat += step) pts.push(project(lat, cell.lon0, spin, cx, cy, R));
    const facing = pts.reduce((n, p) => n + (p[2] > 0 ? 1 : 0), 0) / pts.length;
    if (facing === 0) continue;
    // Points behind the horizon are pushed onto its edge, so a region crossing it stays closed.
    const flat = pts.map(([x, y, z]): [number, number] => { if (z >= 0) return [x, y]; const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return [cx + (dx / d) * R, cy + (dy / d) * R]; });
    const [mx, my, mz] = project((cell.lat0 + cell.lat1) / 2, (cell.lon0 + cell.lon1) / 2, spin, cx, cy, R);
    const light = Math.max(0.12, mz) * cell.shade;
    const g = c.createRadialGradient(mx - R * 0.2, my - R * 0.2, 0, mx, my, R * 0.9);
    g.addColorStop(0, `rgba(${cell.color},${0.9 * light + 0.1})`); g.addColorStop(1, `rgba(${cell.color},${0.35 * light})`);
    c.fillStyle = g; c.beginPath(); flat.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
    // Terrain: lighter and darker patches, so each region reads as land from a different world.
    for (const bl of cell.blobs) {
      const [bx, by, bz] = project(bl.lat, bl.lon, spin, cx, cy, R);
      if (bz <= 0.05) continue;
      const rr = bl.r * R * (0.4 + 0.6 * bz), gg = c.createRadialGradient(bx, by, 0, bx, by, rr);
      gg.addColorStop(0, bl.dark ? `rgba(0,0,0,${0.32 * light})` : `rgba(255,240,220,${0.16 * light})`); gg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gg; c.beginPath(); c.ellipse(bx, by, rr, rr * (0.55 + 0.45 * bz), 0, 0, 6.29); c.fill();
    }
    // A little texture: ridges inside each region
    c.strokeStyle = `rgba(0,0,0,${0.18 * light})`; c.lineWidth = 1;
    for (let k = 1; k < 2; k++) { const lat = cell.lat0 + ((cell.lat1 - cell.lat0) * k) / 2; c.beginPath(); let started = false; for (let lon = cell.lon0; lon <= cell.lon1; lon += step) { const [x, y, z] = project(lat, lon, spin, cx, cy, R); if (z < 0) { started = false; continue; } if (started) c.lineTo(x, y); else { c.moveTo(x, y); started = true; } } c.stroke(); }
    seams.push(pts.filter((p) => p[2] > 0.02).map(([x, y]) => [x, y]));
  }
  // Shading toward the edge, light from the upper left
  const shade = c.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
  shade.addColorStop(0, 'rgba(255,255,255,.08)'); shade.addColorStop(0.6, 'rgba(0,0,0,.1)'); shade.addColorStop(1, 'rgba(4,2,10,.78)');
  c.fillStyle = shade; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  // Seams glow where the stolen pieces meet.
  c.globalCompositeOperation = 'lighter';
  const pulse = 0.7 + 0.3 * Math.sin(time * 0.002);
  for (const s of seams) {
    if (s.length < 2) continue;
    for (const [lw, col] of [[4, `rgba(170,120,255,${0.16 * pulse})`], [1.2, `rgba(255,226,170,${0.55 * pulse})`]] as const) {
      c.strokeStyle = col; c.lineWidth = lw * (R / 300); c.beginPath(); s.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    }
  }
  c.restore();
  // Rim
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = 'rgba(190,150,255,.55)'; c.lineWidth = 2 * (R / 300); c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.stroke();
  // Fragments still drifting in orbit
  for (const s of shards) {
    const a = s.a + time * 0.00004 * s.sp, x = cx + Math.cos(a) * R * s.d, y = cy + Math.sin(a) * R * s.d * 0.42, front = Math.sin(a) > 0;
    c.save(); c.translate(x, y); c.rotate(s.rot + time * 0.0004 * s.sp);
    c.fillStyle = `rgba(${s.color},${front ? 0.85 : 0.35})`; const k = s.s * (R / 300);
    c.beginPath(); c.moveTo(-k, -k * 0.4); c.lineTo(k * 0.6, -k * 0.8); c.lineTo(k, k * 0.5); c.lineTo(-k * 0.3, k * 0.7); c.closePath(); c.fill(); c.restore();
  }
  c.restore();
}
