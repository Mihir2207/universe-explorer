import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { paintStrands } from '../lib/poster';
import type { Palette } from '../lib/palettes';
import { Spoiler } from './Spoiler';

/** Which section is on screen: the last one whose top has passed 40% of the way down. */
export function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      let cur = ids[0];
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) cur = id; }
      setActive(cur);
    }); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); };
  }, [ids.join()]); // eslint-disable-line
  return active;
}

/** A bar of section links that stays under the header and follows the reader. */
export function SectionBar({ items, inWrap = true }: { items: (readonly [string, string])[]; inWrap?: boolean }) {
  const active = useActive(items.map(([k]) => k));
  // keep the current tab in view by scrolling the bar sideways only, never the page
  useEffect(() => { const t = document.getElementById(`tab-${active}`), bar = t?.closest('ul'); if (t && bar) bar.scrollTo({ left: t.offsetLeft - bar.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' }); }, [active]);
  const bar = (
    <ul className="flex gap-1 overflow-x-auto py-2 scrollbar-none">
      {items.map(([k, l]) => <li key={k}><a id={`tab-${k}`} href={`#${k}`} aria-current={active === k ? 'true' : undefined} className={`block whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${active === k ? 'bg-fg text-ink' : 'text-mute hover:bg-raised hover:text-fg'}`}>{l}</a></li>)}
    </ul>
  );
  return inWrap
    ? <nav aria-label="On this page" className="glass sticky top-16 z-30 -mx-[clamp(1.1rem,3vw,2.5rem)] mb-4 border-b border-line px-[clamp(1.1rem,3vw,2.5rem)]">{bar}</nav>
    : <nav aria-label="On this page" className="glass sticky top-16 z-30 mb-4 border-b border-line"><div className="wrap">{bar}</div></nav>;
}

export function Block({ id, n, title, children, hide, intro }: { id: string; n: number; title: string; children: ReactNode; hide?: boolean; intro?: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 border-t border-line py-10 first:border-0">
      <p aria-hidden className="font-display text-sm font-bold tracking-[0.2em] text-red-text">{String(n).padStart(2, '0')}</p>
      <h2 className="mt-1 text-3xl sm:text-4xl">{title}</h2>
      {intro && <div className="mt-3 max-w-2xl text-mute">{intro}</div>}
      <div className="mt-6">{hide ? <Spoiler>{children}</Spoiler> : children}</div>
    </section>
  );
}

/** Light strands converging on a point, drawn once and slowly zoomed by CSS. */
export function StrandsArt({ palette = 'ember', x = 0.72, y = 0.4 }: { palette?: Palette; x?: number; y?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, draw = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.5);
      c.width = r.width * dpr; c.height = r.height * dpr;
      const ctx = c.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintStrands(ctx, r.width, r.height, r.width * (r.width > r.height ? x : 0.5), r.height * (r.width > r.height ? y : 0.28), palette, 70);
    };
    draw(); const ro = new ResizeObserver(draw); ro.observe(c); return () => ro.disconnect();
  }, [palette, x, y]);
  return <canvas ref={ref} aria-hidden className="kenburns absolute inset-0 size-full opacity-90" />;
}

/** The big opening of a hub page: artwork, a kicker, the title, an intro and a strip of figures. */
export function Hero({ kicker, title, children, art, stats, actions, tint = 'rgb(230 36 41/0.22)' }: { kicker: string; title: ReactNode; children?: ReactNode; art?: ReactNode; stats?: [ReactNode, string][]; actions?: ReactNode; tint?: string }) {
  return (
    <>
      <header className="relative flex min-h-[min(78svh,48rem)] items-end overflow-hidden">
        {art && <div className="absolute inset-0">{art}</div>}
        <div className="absolute inset-0" style={{ background: `radial-gradient(60% 80% at 85% 0%, ${tint}, transparent)` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className={`wrap relative w-full pt-32 ${stats ? 'pb-24' : 'pb-14'}`}>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.16em] text-fg/75"><span className="size-2 rounded-full bg-red shadow-[0_0_12px_var(--color-red)]" />{kicker}</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05, ease: [0.2, 0.8, 0.2, 1] }} className="mt-3 max-w-5xl text-[clamp(3.2rem,9vw,8rem)] uppercase leading-[0.86] drop-shadow-[0_6px_30px_rgb(0_0_0/0.6)]">{title}</motion.h1>
          {children && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.25 }} className="mt-6 max-w-2xl text-lg leading-relaxed text-fg/85 sm:text-xl">{children}</motion.div>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </header>
      {stats && (
        <div className="wrap relative z-10 -mt-12">
          <dl className="glass grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line p-5 shadow-2xl sm:p-6" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(9rem, 1fr))` }}>
            {stats.map(([v, l]) => <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-4xl font-extrabold leading-none tabular-nums text-gold-light">{v}</dd><p aria-hidden className="mt-1.5 text-xs uppercase tracking-wider text-mute">{l}</p></div>)}
          </dl>
        </div>
      )}
    </>
  );
}
