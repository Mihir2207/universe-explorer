import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * An incursion, stylized: two wireframe worlds drift toward each other and energy arcs across the gap.
 * They never quite touch, so the loop has no end. Drawn on canvas and paused when off screen.
 * Side by side on wide screens, one above the other on tall ones.
 */
export function IncursionField({ focus = { x: 0.5, y: 0.32 }, className = '' }: { focus?: { x: number; y: number }; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const { x: focusX, y: focusY } = focus;

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, visible = true, seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const stars = Array.from({ length: 170 }, () => ({ x: rnd(), y: rnd(), r: 0.4 + rnd() * 1.3, a: 0.15 + rnd() * 0.55, tw: rnd() * 6.28 }));
    const motes = Array.from({ length: 70 }, () => ({ side: rnd() < 0.5 ? -1 : 1, spread: rnd() - 0.5, phase: rnd(), speed: 0.05 + rnd() * 0.1, size: 0.6 + rnd() * 1.8 }));
    let arcs: [number, number][][] = [], arcsAt = -1;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.75);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(5200);
    };

    /** A world: dark sphere, lit from the gap, with turning lines of latitude and longitude. */
    const world = (cx: number, cy: number, r: number, toward: [number, number], spin: number, glowAmt: number) => {
      const [dx, dy] = toward, lx = cx + dx * r * 0.55, ly = cy + dy * r * 0.55;
      const body = ctx.createRadialGradient(lx, ly, r * 0.05, cx, cy, r);
      body.addColorStop(0, '#12402a'); body.addColorStop(0.55, '#06160e'); body.addColorStop(1, '#020604');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill();

      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(-0.38);
      ctx.globalCompositeOperation = 'lighter';
      // Longitude lines, turning
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI + spin, rx = Math.abs(Math.cos(a)) * r, front = Math.sin(a) > 0;
        ctx.strokeStyle = `rgba(110,240,160,${front ? 0.16 : 0.05})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, Math.max(rx, 0.5), r, 0, 0, 6.29); ctx.stroke();
      }
      // Latitude lines
      for (let i = -4; i <= 4; i++) {
        const y = (i / 5) * r, half = Math.sqrt(r * r - y * y);
        ctx.strokeStyle = `rgba(110,240,160,${i ? 0.11 : 0.2})`;
        ctx.beginPath(); ctx.ellipse(0, y, half, half * 0.14, 0, 0, 6.29); ctx.stroke();
      }
      ctx.restore();

      // The lit side faces the other world.
      ctx.globalCompositeOperation = 'lighter';
      const rim = ctx.createLinearGradient(cx - dx * r, cy - dy * r, cx + dx * r, cy + dy * r);
      rim.addColorStop(0, 'rgba(48,200,112,.08)'); rim.addColorStop(0.7, 'rgba(48,200,112,.35)'); rim.addColorStop(1, `rgba(200,255,222,${0.7 + glowAmt * 0.3})`);
      ctx.strokeStyle = rim; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.stroke();
      const shine = ctx.createRadialGradient(cx + dx * r, cy + dy * r, 0, cx + dx * r, cy + dy * r, r * 0.9);
      shine.addColorStop(0, `rgba(120,255,170,${0.22 + glowAmt * 0.25})`); shine.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.clip(); ctx.fillStyle = shine; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore();
    };

    const bolt = (ax: number, ay: number, bx: number, by: number, rough: number) => {
      const pts: [number, number][] = [[ax, ay]], n = 9, nx = -(by - ay), ny = bx - ax, len = Math.hypot(nx, ny) || 1;
      for (let i = 1; i < n; i++) { const t = i / n, off = (Math.random() - 0.5) * rough * Math.sin(t * Math.PI); pts.push([ax + (bx - ax) * t + (nx / len) * off, ay + (by - ay) * t + (ny / len) * off]); }
      pts.push([bx, by]); return pts;
    };

    const draw = (time: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04; pointer.y += (pointer.ty - pointer.y) * 0.04;
      const wide = w / h > 0.85, size = Math.min(w, h);
      const r = wide ? Math.min(w * 0.19, h * 0.31) : Math.min(w * 0.36, h * 0.2);
      const fx = w * focusX + pointer.x * 22, fy = (wide ? h * focusY : h * 0.27) + pointer.y * 16;
      // How close the worlds are: 0 far, 1 nearly touching.
      const near = 0.5 + 0.5 * Math.sin(time * 0.00035 - 1.2), gap = size * (0.012 + (1 - near) * 0.06);
      const [ax, ay] = wide ? [1, 0] : [0, 1];
      const d = r + gap / 2, A: [number, number] = [fx - ax * d, fy - ay * d], B: [number, number] = [fx + ax * d, fy + ay * d];

      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of stars) {
        const x = ((s.x * w + time * 0.004 * s.r) % w), y = s.y * h;
        ctx.fillStyle = `rgba(222,255,234,${s.a * (0.65 + 0.35 * Math.sin(time * 0.0016 + s.tw))})`; ctx.fillRect(x, y, s.r, s.r);
      }
      const haze = ctx.createRadialGradient(fx, fy, 0, fx, fy, size * 0.9);
      haze.addColorStop(0, `rgba(48,200,112,${0.2 + near * 0.15})`); haze.addColorStop(0.5, 'rgba(16,110,60,.08)'); haze.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h);

      world(A[0], A[1], r, [ax, ay], time * 0.00012, near);
      world(B[0], B[1], r, [-ax, -ay], -time * 0.0001 + 1.3, near);

      ctx.globalCompositeOperation = 'lighter';
      // A flare across the gap, at right angles to the line between the worlds.
      const pulse = 1 + Math.sin(time * 0.004) * 0.08 * near;
      ctx.save(); ctx.translate(fx, fy); if (!wide) ctx.rotate(Math.PI / 2); ctx.scale(0.09, 1);
      const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.6 * pulse);
      flare.addColorStop(0, `rgba(255,255,255,${0.5 + near * 0.5})`); flare.addColorStop(0.12, 'rgba(196,255,218,.55)'); flare.addColorStop(0.5, 'rgba(48,200,112,.18)'); flare.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = flare; ctx.beginPath(); ctx.arc(0, 0, size * 0.6 * pulse, 0, 6.29); ctx.fill(); ctx.restore();
      const cr = size * 0.13 * pulse, core = ctx.createRadialGradient(fx, fy, 0, fx, fy, cr);
      core.addColorStop(0, `rgba(240,255,245,${0.55 + near * 0.45})`); core.addColorStop(0.25, 'rgba(120,255,170,.4)'); core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core; ctx.fillRect(fx - cr, fy - cr, cr * 2, cr * 2);

      // Lightning across the gap, redrawn a few times a second. Stronger when the worlds are closer.
      if (time - arcsAt > 110 || still) {
        arcsAt = time; arcs = [];
        const count = 1 + Math.round(near * 3);
        for (let i = 0; i < count; i++) {
          const t = (Math.random() - 0.5) * 1.1, px = -ay, py = ax;
          const a1 = [A[0] + ax * r * Math.cos(t * 0.5) + px * r * Math.sin(t * 0.5), A[1] + ay * r * Math.cos(t * 0.5) + py * r * Math.sin(t * 0.5)];
          const t2 = t + (Math.random() - 0.5) * 0.3;
          const b1 = [B[0] - ax * r * Math.cos(t2 * 0.5) + px * r * Math.sin(t2 * 0.5), B[1] - ay * r * Math.cos(t2 * 0.5) + py * r * Math.sin(t2 * 0.5)];
          arcs.push(bolt(a1[0], a1[1], b1[0], b1[1], gap * 1.6 + 14));
        }
      }
      ctx.lineJoin = 'round';
      for (const pts of arcs) for (const [lw, c] of [[5, 'rgba(48,200,112,.25)'], [1.6, 'rgba(225,255,235,.85)']] as const) {
        ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      }

      // Fragments pulled off both surfaces into the gap.
      for (const m of motes) {
        const t = (m.phase + time * 0.0001 * m.speed * 10) % 1, along = m.spread * r * 1.3 * (1 - t * 0.6), from = m.side * (gap / 2 + 4 + (1 - t) * size * 0.06);
        const x = fx + ax * from - ay * along, y = fy + ay * from + ax * along;
        ctx.fillStyle = `rgba(200,255,222,${Math.sin(t * Math.PI) * 0.7})`; ctx.beginPath(); ctx.arc(x, y, m.size, 0, 6.29); ctx.fill();
      }
    };

    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    const run = () => { cancelAnimationFrame(raf); if (visible && !document.hidden && !still) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }); io.observe(canvas);
    const move = (e: PointerEvent) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; };
    document.addEventListener('visibilitychange', run);
    if (!still) addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', run); };
  }, [focusX, focusY, still]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}
