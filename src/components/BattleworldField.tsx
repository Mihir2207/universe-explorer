import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { paintBattleworld } from '../lib/battleworld';

/**
 * Battleworld, stylized: a slowly turning planet stitched together from mismatched regions, with glowing seams,
 * a purple and gold halo and drifting fragments. Drawn on canvas and paused when off screen.
 */
export function BattleworldField({ focus = { x: 0.68, y: 0.42 }, className = '' }: { focus?: { x: number; y: number }; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const { x: focusX, y: focusY } = focus;

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const resize = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.75);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(6000);
    };
    const draw = (time: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04; pointer.y += (pointer.ty - pointer.y) * 0.04;
      const wide = w / h > 0.85, R = wide ? Math.min(w * 0.2, h * 0.3) : Math.min(w * 0.38, h * 0.2);
      const cx = (wide ? w * focusX : w * 0.5) + pointer.x * 22, cy = (wide ? h * focusY : h * 0.27) + pointer.y * 16;
      ctx.clearRect(0, 0, w, h);
      paintBattleworld(ctx, { w, h, cx, cy, R, spin: time * 0.00007, time });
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
