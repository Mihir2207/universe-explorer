import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { stones } from '../data/entities';

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

/**
 * The six Infinity Stones circling a bright core on three tilted rings. Stones pass in front of and
 * behind the core, trailing light. Drawn on canvas and paused when off screen.
 */
export function StoneOrbit({ focus = { x: 0.7, y: 0.38 }, className = '' }: { focus?: { x: number; y: number }; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const { x: focusX, y: focusY } = focus;

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, visible = true, seed = 19;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const dust = Array.from({ length: 190 }, () => ({ a: rnd() * 6.28, d: 0.15 + Math.pow(rnd(), 0.7) * 1.25, r: 0.4 + rnd() * 1.4, al: 0.1 + rnd() * 0.5, sp: 0.3 + rnd() }));
    // Three rings, each a circle seen at a slant: tilt turns it on the screen, squash flattens it.
    const rings = [{ scale: 0.62, tilt: -0.32, squash: 0.3, speed: 0.00042 }, { scale: 0.86, tilt: 0.42, squash: 0.36, speed: -0.0003 }, { scale: 1.02, tilt: -0.08, squash: 0.22, speed: 0.00022 }];
    const gems = stones.map((s, i) => ({ color: rgb(s.color ?? "#ffffff"), ring: rings[i % 3], start: (i * 2.39) % 6.28 }));
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.75);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(9000);
    };

    /** Screen position and depth (-1 behind, 1 in front) of a point on a ring. */
    const on = (ring: (typeof rings)[number], a: number, cx: number, cy: number, R: number): [number, number, number] => {
      const x = Math.cos(a) * R * ring.scale, y = Math.sin(a) * R * ring.scale * ring.squash, c = Math.cos(ring.tilt), s = Math.sin(ring.tilt);
      return [cx + x * c - y * s, cy + x * s + y * c, Math.sin(a)];
    };

    const gem = (x: number, y: number, size: number, color: string, depth: number, time: number, i: number) => {
      const bright = 0.55 + 0.45 * (depth + 1) / 2;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 4.5);
      halo.addColorStop(0, `rgba(${color},${0.55 * bright})`); halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo; ctx.fillRect(x - size * 4.5, y - size * 4.5, size * 9, size * 9);
      ctx.save(); ctx.translate(x, y); ctx.rotate(time * 0.0006 + i);
      const body = ctx.createLinearGradient(-size, -size, size, size);
      body.addColorStop(0, `rgba(255,255,255,${0.95 * bright})`); body.addColorStop(0.35, `rgba(${color},${bright})`); body.addColorStop(1, `rgba(${color},${0.5 * bright})`);
      ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * 0.72, 0); ctx.lineTo(0, size); ctx.lineTo(-size * 0.72, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * bright})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(0, size); ctx.moveTo(-size * 0.72, 0); ctx.lineTo(size * 0.72, 0); ctx.stroke();
      ctx.restore();
    };

    const draw = (time: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04; pointer.y += (pointer.ty - pointer.y) * 0.04;
      const wide = w / h > 0.85, R = wide ? Math.min(w * 0.25, (w * (1 - focusX) - 30) / 1.05, h * 0.42) : Math.min(w * 0.42, h * 0.28);
      const cx = (wide ? w * focusX : w * 0.5) + pointer.x * 24, cy = (wide ? h * focusY : h * 0.27) + pointer.y * 18;
      const pulse = 1 + Math.sin(time * 0.0013) * 0.06;

      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.2);
      haze.addColorStop(0, 'rgba(240,80,60,.3)'); haze.addColorStop(0.35, 'rgba(160,22,30,.14)'); haze.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h);
      // Dust, slowly circling the core.
      for (const d of dust) {
        const a = d.a + time * 0.00003 * d.sp, x = cx + Math.cos(a) * R * d.d * 1.3, y = cy + Math.sin(a) * R * d.d * 0.55;
        ctx.fillStyle = `rgba(255,222,190,${d.al})`; ctx.fillRect(x, y, d.r, d.r);
      }

      // Back halves of the rings, then stones behind the core, then the core, then everything in front.
      const pass = (front: boolean) => {
        for (const ring of rings) {
          ctx.strokeStyle = `rgba(236,208,138,${front ? 0.42 : 0.16})`; ctx.lineWidth = front ? 1.3 : 1;
          ctx.setLineDash(ring.scale > 1 ? [3, 9] : []);
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) { const a = (front ? 0 : Math.PI) + (i / 64) * Math.PI, [x, y] = on(ring, a, cx, cy, R); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
          ctx.stroke();
        }
        ctx.setLineDash([]);
        gems.forEach((g, i) => {
          const a = g.start + time * g.ring.speed, [x, y, z] = on(g.ring, a, cx, cy, R);
          if ((z >= 0) !== front) return;
          // Trail
          for (let k = 1; k <= 14; k++) {
            const [tx, ty] = on(g.ring, a - Math.sign(g.ring.speed) * k * 0.035, cx, cy, R);
            ctx.fillStyle = `rgba(${g.color},${0.32 * (1 - k / 15) * (0.6 + 0.4 * (z + 1) / 2)})`;
            ctx.beginPath(); ctx.arc(tx, ty, Math.max(0.6, (R * 0.022) * (1 - k / 16)), 0, 6.29); ctx.fill();
          }
          gem(x, y, Math.max(5, R * (0.04 + 0.016 * z)), g.color, z, time, i);
        });
      };
      pass(false);
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.42 * pulse);
      core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.12, 'rgba(255,226,190,.9)'); core.addColorStop(0.35, 'rgba(240,80,60,.35)'); core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      // Slow rays from the core
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 0.00005);
      for (let i = 0; i < 10; i++) {
        ctx.rotate(Math.PI / 5); const len = R * (0.5 + 0.25 * Math.sin(time * 0.0009 + i * 1.7));
        const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, 'rgba(255,214,170,.22)'); g.addColorStop(1, 'rgba(255,214,170,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -R * 0.012); ctx.lineTo(len, 0); ctx.lineTo(0, R * 0.012); ctx.fill();
      }
      ctx.restore();
      pass(true);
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
