import { useEffect, useRef, useState } from 'react';
import type { Character, Project } from '../data/types';
import { useArt, type ArtQuery } from '../lib/art';

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const TINTS = ['#e62429', '#c9a24b', '#b5442f', '#8f2036', '#d17a35', '#6e5a8f', '#3f6f8f', '#4b7d63'];

/** Becomes true once the element is near the viewport, and stays true. */
function useNear<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current || near) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: '300px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near]);
  return [ref, near] as const;
}

/** Abstract, seeded artwork shown until (or instead of) a real picture. It never depicts anyone. */
function Pattern({ seed, portrait }: { seed: string; portrait?: boolean }) {
  const h = hash(seed), a = TINTS[h % TINTS.length], b = TINTS[(h >> 5) % TINTS.length];
  const fx = 90 + (h % 130), fy = portrait ? 150 : 110 + ((h >> 8) % 120), n = 13;
  return (
    <svg viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
      <defs>
        <radialGradient id={`g${h}`} cx={fx / 300} cy={fy / 450} r="0.75"><stop offset="0" stopColor={a} stopOpacity="0.6" /><stop offset="0.5" stopColor={b} stopOpacity="0.16" /><stop offset="1" stopColor="#0c0e13" /></radialGradient>
      </defs>
      <rect width="300" height="450" fill="#0c0e13" /><rect width="300" height="450" fill={`url(#g${h})`} />
      {portrait
        ? Array.from({ length: 7 }, (_, i) => <circle key={i} cx="150" cy={fy} r={34 + i * 25} fill="none" stroke={i % 2 ? a : b} strokeOpacity={0.6 - i * 0.07} strokeDasharray={`${30 + ((h >> i) % 90)} ${10 + ((h >> (i + 3)) % 40)}`} strokeWidth={1.5} transform={`rotate(${(h >> i) % 360} 150 ${fy})`} />)
        : Array.from({ length: n }, (_, i) => {
            const y = (i / (n - 1)) * 520 - 35, out = ((h >> i) % 460) - 5;
            return <path key={i} d={`M-10 ${y}C${fx * 0.6} ${y} ${fx * 0.7} ${fy} ${fx} ${fy}S${fx + 70} ${out} 310 ${out}`} fill="none" stroke={i % 3 ? a : '#f3d9b0'} strokeOpacity={i % 3 ? 0.5 : 0.3} strokeWidth={0.7 + ((h >> i) % 3) * 0.5} />;
          })}
      <circle cx={portrait ? 150 : fx} cy={fy} r={portrait ? 3 : 5} fill="#fff" fillOpacity="0.9" />
    </svg>
  );
}

function Picture({ query, alt, seed, portrait, children, eager }: { query: ArtQuery; alt: string; seed: string; portrait?: boolean; eager?: boolean; children?: React.ReactNode }) {
  const [ref, near] = useNear<HTMLDivElement>();
  const art = useArt(near || eager ? query : null);
  const [state, setState] = useState<'idle' | 'ready' | 'failed'>('idle');
  const show = art?.image && state !== 'failed';
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-panel">
      <Pattern seed={seed} portrait={portrait} />
      {state !== 'ready' && children}
      {show && <img src={art.image!} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setState('ready')} onError={() => setState('failed')} className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`} />}
    </div>
  );
}

export const projectQuery = (p: Project): ArtQuery => ({
  kind: p.type === 'series' ? 'tv' : 'movie', q: p.lookup?.title ?? p.title, year: p.lookup ? p.lookup.year : +p.release.slice(0, 4),
});

export function Poster({ project: p, eager }: { project: Project; eager?: boolean }) {
  const size = p.title.length > 34 ? 'text-[clamp(1rem,11cqw,2.4rem)]' : p.title.length > 16 ? 'text-[clamp(1.1rem,14cqw,3rem)]' : 'text-[clamp(1.3rem,20cqw,4rem)]';
  return (
    <div className="@container relative aspect-[2/3] w-full overflow-hidden">
      <Picture query={projectQuery(p)} alt={`${p.title} poster`} seed={p.id} eager={eager}>
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink via-ink/30 to-transparent p-[8cqw]">
          <p aria-hidden className={`font-display font-extrabold uppercase leading-[0.9] ${size}`}>{p.title}</p>
          <p aria-hidden className="mt-2 text-[clamp(0.65rem,6cqw,0.9rem)] text-fg/70">{p.release.slice(0, 4)}</p>
        </div>
      </Picture>
    </div>
  );
}

export function Portrait({ character: c, eager }: { character: Character; eager?: boolean }) {
  const actor = c.actor.replace(/\s*\(.*/, '').split(/,| and /)[0];
  const initials = c.name.replace(/[^\p{L}\s-]/gu, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  return (
    <div className="@container relative aspect-[4/5] w-full overflow-hidden">
      <Picture query={{ kind: 'person', q: actor }} alt={`${actor}, who plays ${c.name}`} seed={c.id} portrait eager={eager}>
        <span aria-hidden className="absolute inset-x-0 top-[33.3%] -translate-y-1/2 text-center font-display text-[30cqw] font-extrabold leading-none text-fg/90">{initials}</span>
      </Picture>
    </div>
  );
}

/** Full-bleed backdrop behind a detail page. Falls back to nothing, because the page has its own light. */
export function Backdrop({ project, strong }: { project: Project; strong?: boolean }) {
  const art = useArt(projectQuery(project));
  const [ok, setOk] = useState(false);
  if (!art?.backdrop) return null;
  return <img src={art.backdrop} alt="" onLoad={() => setOk(true)} onError={() => setOk(false)} className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${strong ? 'kenburns object-[center_25%]' : ''} ${ok ? (strong ? 'opacity-60' : 'opacity-40') : 'opacity-0'}`} />;
}
export function Rating({ project }: { project: Project }) {
  const art = useArt(project.upcoming ? null : projectQuery(project));
  if (!art?.rating) return null;
  return <a href={art.tmdbUrl ?? undefined} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-gold">{art.rating} on TMDB</a>;
}
