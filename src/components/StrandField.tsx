import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface Strand { y: number; amp: number; freq: number; phase: number; hue: 0 | 1 | 2; width: number; exit: number; spark: number; speed: number }
const PALETTES = {
  ember: { strands: ['230,36,41', '201,162,75', '120,24,32'], bright: '255,205,160', spark: '255,232,205', glow: ['255,214,170', '240,80,60', '160,22,30'], core: '255,226,190', edge: '230,36,41' },
  doom: { strands: ['31,168,90', '150,172,158', '14,84,48'], bright: '190,255,214', spark: '222,255,234', glow: ['190,255,214', '48,200,112', '16,110,60'], core: '196,255,218', edge: '31,168,90' },
};

/**
 * The site's signature image: many timelines run in from the left, are pulled through one
 * bright point and fray apart on the far side. Drawn on canvas and paused when off screen.
 */
export function StrandField({ focus = { x: 0.7, y: 0.4 }, density = 1, palette = 'ember', className = '' }: { focus?: { x: number; y: number }; density?: number; palette?: keyof typeof PALETTES; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const { x: focusX, y: focusY } = focus;

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const colors = PALETTES[palette];
    let w = 0, h = 0, raf = 0, visible = true, strands: Strand[] = [];
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.75);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w < 640 ? 34 : 72) * density);
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      strands = Array.from({ length: n }, (_, i) => ({
        y: (i + 0.5) / n + (rnd() - 0.5) * 0.04, amp: 8 + rnd() * 34, freq: 0.6 + rnd() * 1.5, phase: rnd() * 6.28,
        hue: (rnd() < 0.5 ? 0 : rnd() < 0.6 ? 1 : 2) as 0 | 1 | 2, width: 0.5 + rnd() * 1.4, exit: (rnd() - 0.5) * 1.7, spark: rnd(), speed: 0.035 + rnd() * 0.07,
      }));
      if (still) draw(4000);
    };

    const at = (s: Strand, t: number, time: number, fx: number, fy: number): [number, number] => {
      // t runs 0..1 to the focus, then 1..2 away from it
      if (t <= 1) {
        const pull = t * t * t * (t * (6 * t - 15) + 10);
        const y0 = (s.y * 1.5 - 0.25) * h + Math.sin(t * 5 * s.freq + time * 0.00045 + s.phase) * s.amp * (1 - pull);
        return [t * fx, y0 + (fy - y0) * pull];
      }
      const u = t - 1, open = u * u * (3 - 2 * u);
      return [fx + u * (w - fx) * 1.1, fy + s.exit * h * open + Math.sin(u * 14 * s.freq + time * 0.0011 + s.phase) * s.amp * 0.9 * open];
    };

    const draw = (time: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04; pointer.y += (pointer.ty - pointer.y) * 0.04;
      const fx = w * focusX + pointer.x * 26, fy = h * focusY + pointer.y * 18;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 1 + Math.sin(time * 0.0012) * 0.07;
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.min(w, h) * 0.62 * pulse);
      glow.addColorStop(0, `rgba(${colors.glow[0]},0.5)`); glow.addColorStop(0.06, `rgba(${colors.glow[1]},0.34)`);
      glow.addColorStop(0.35, `rgba(${colors.glow[2]},0.14)`); glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

      for (const s of strands) {
        const c = colors.strands[s.hue];
        for (const [from, to, alpha] of [[0, 1, 0.5], [1, 2, 0.36]] as const) {
          const g = ctx.createLinearGradient(from ? fx : 0, 0, from ? w : fx, 0);
          g.addColorStop(from ? 1 : 0, `rgba(${c},0.03)`); g.addColorStop(0.5, `rgba(${c},${alpha * 0.75})`); g.addColorStop(from ? 0 : 1, `rgba(${colors.bright},${alpha})`);
          ctx.strokeStyle = g; ctx.lineWidth = s.width;
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) { const [px, py] = at(s, from + (i / 48) * (to - from), time, fx, fy); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
          ctx.stroke();
        }
        const [sx, sy] = at(s, ((s.spark + time * 0.001 * s.speed) % 1) * 2, time, fx, fy);
        ctx.fillStyle = `rgba(${colors.spark},0.85)`;
        ctx.beginPath(); ctx.arc(sx, sy, s.width * 0.95, 0, 6.29); ctx.fill();
      }
      const core = ctx.createRadialGradient(fx, fy, 0, fx, fy, 46 * pulse);
      core.addColorStop(0, 'rgba(255,255,255,0.95)'); core.addColorStop(0.18, `rgba(${colors.core},0.6)`); core.addColorStop(1, `rgba(${colors.edge},0)`);
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(fx, fy, 46 * pulse, 0, 6.29); ctx.fill();
    };

    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    const run = () => { cancelAnimationFrame(raf); if (visible && !document.hidden && !still) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }); io.observe(canvas);
    const move = (e: PointerEvent) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; };
    document.addEventListener('visibilitychange', run);
    if (!still) addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', run); };
  }, [focusX, focusY, density, palette, still]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}
