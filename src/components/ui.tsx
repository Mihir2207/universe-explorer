import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookmarkCheck, BookmarkPlus, Check, Eye } from 'lucide-react';
import type { Character, Project } from '../data/types';
import { progress, useProgress } from '../lib/progress';
import { resolve, typeLabel } from '../lib/library';
import { Portrait, Poster } from './Art';

export const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -60px' }} transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.div>;
}

export function PageHead({ title, children, aside }: { title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="wrap pb-10 pt-32 sm:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <h1 className="text-[clamp(3rem,9vw,6.5rem)] uppercase">{title}</h1>
          {children && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-mute">{children}</div>}
        </div>
        {aside}
      </div>
      <motion.div className="strand mt-9" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />
    </header>
  );
}

export function Section({ title, intro, children, id, action }: { title: string; intro?: ReactNode; children: ReactNode; id?: string; action?: ReactNode }) {
  return (
    <section id={id} className="wrap scroll-mt-28 py-12 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-4xl sm:text-5xl">{title}</h2>
          {intro && <div className="mt-3 text-mute">{intro}</div>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-2.5 font-semibold transition duration-200 active:scale-[0.98]';
export const buttonClass = {
  primary: `${btn} bg-red text-white shadow-[0_0_34px_-8px_var(--color-red)] hover:bg-[color-mix(in_srgb,var(--color-red),white_10%)] disabled:opacity-50 hover:shadow-[0_0_48px_-6px_var(--color-red)]`,
  gold: `${btn} border border-gold/60 bg-gold/10 text-gold-light hover:border-gold-light hover:bg-gold/20`,
  ghost: `${btn} border border-line bg-panel/70 text-fg hover:border-mute`,
};

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick: () => void }) {
  return <button type="button" aria-pressed={!!active} onClick={onClick} className={`min-h-10 shrink-0 whitespace-nowrap rounded-md border px-3.5 text-sm font-medium transition ${active ? 'border-red bg-red text-white' : 'border-line bg-panel text-mute hover:border-mute hover:text-fg'}`}>{children}</button>;
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [value: string, label: string][] }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm text-mute">
      {label}
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full min-w-0 rounded-md border border-line bg-panel px-3 text-fg hover:border-mute">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

/** Links to any project, character or codex entry by id. */
export function RefLink({ id, prefer, className = '' }: { id: string; prefer?: 'character'; className?: string }) {
  const r = resolve(id, prefer);
  if (!r) return null;
  return <Link to={r.href} className={`font-medium text-fg underline decoration-red/70 decoration-1 underline-offset-4 transition hover:decoration-gold-light hover:decoration-2 ${className}`}>{r.name}</Link>;
}
export function RefRow({ ids, prefer }: { ids?: string[]; prefer?: 'character' }) {
  if (!ids?.length) return null;
  return <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">{ids.map((i) => <RefLink key={i} id={i} prefer={prefer} />)}</p>;
}

export function CanonTag({ project: p }: { project: Project }) {
  const map = { core: ['Main continuity', 'text-mute border-line'], alt: ['Another universe', 'text-[#8cc8ff] border-[#8cc8ff]/40'], disputed: ['Disputed canon', 'text-gold-light border-gold/50'] } as const;
  const [label, cls] = map[p.canon];
  return <span className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}

export function TrackButtons({ project: p, compact }: { project: Project; compact?: boolean }) {
  const { watched, saved } = useProgress();
  const isW = watched.includes(p.id), isS = saved.includes(p.id);
  if (compact) {
    const c = 'grid size-11 place-items-center rounded-md border backdrop-blur-md transition';
    return (
      <div className="flex gap-1.5">
        {!p.upcoming && <button type="button" aria-pressed={isW} aria-label={`Mark ${p.title} as watched`} title={isW ? 'Watched' : 'Mark as watched'} onClick={() => progress.toggleWatched(p.id)} className={`${c} ${isW ? 'border-gold bg-gold text-ink' : 'border-white/15 bg-ink/70 text-fg hover:border-fg'}`}>{isW ? <Check size={17} strokeWidth={3} /> : <Eye size={17} />}</button>}
        <button type="button" aria-pressed={isS} aria-label={`Save ${p.title} to watchlist`} title={isS ? 'On your watchlist' : 'Add to watchlist'} onClick={() => progress.toggleSaved(p.id)} className={`${c} ${isS ? 'border-red bg-red text-white' : 'border-white/15 bg-ink/70 text-fg hover:border-fg'}`}>{isS ? <BookmarkCheck size={17} /> : <BookmarkPlus size={17} />}</button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      {!p.upcoming && <button type="button" aria-pressed={isW} onClick={() => progress.toggleWatched(p.id)} className={isW ? `${btn} bg-gold text-ink` : buttonClass.primary}>{isW ? <Check size={18} strokeWidth={3} /> : <Eye size={18} />}{isW ? 'Watched' : 'Mark as watched'}</button>}
      <button type="button" aria-pressed={isS} onClick={() => progress.toggleSaved(p.id)} className={isS ? buttonClass.gold : buttonClass.ghost}>{isS ? <BookmarkCheck size={18} /> : <BookmarkPlus size={18} />}{isS ? 'On your watchlist' : 'Add to watchlist'}</button>
    </div>
  );
}

export function ProjectCard({ project: p, note }: { project: Project; note?: ReactNode }) {
  return (
    <article className="rise group relative">
      <div className="relative overflow-hidden rounded-lg border border-line transition duration-300 group-hover:-translate-y-1 group-hover:border-gold/60 group-hover:shadow-[0_18px_50px_-18px_rgb(230_36_41/0.55)]">
        <div className="transition duration-700 ease-out-soft group-hover:scale-[1.04]"><Poster project={p} /></div>
        <div className="absolute right-2 top-2 z-10"><TrackButtons project={p} compact /></div>
      </div>
      <h3 className="mt-3 text-lg"><Link to={`/title/${p.id}`} className="after:absolute after:inset-0 after:rounded-lg">{p.title}</Link></h3>
      <p className="mt-1 text-sm text-mute">{typeLabel(p)}, {p.release.slice(0, 4)}{p.phase && `, Phase ${p.phase}`}</p>
      {note && <div className="mt-2 text-sm text-mute">{note}</div>}
    </article>
  );
}

export function CharacterCard({ character: c }: { character: Character }) {
  return (
    <div className="rise"><article className="group relative overflow-hidden rounded-lg border border-line bg-panel transition duration-300 hover:-translate-y-1 hover:border-gold/60">
      <div className="transition duration-700 ease-out-soft group-hover:scale-[1.05]"><Portrait character={c} /></div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/85 to-transparent p-4 pt-14">
        <h3 className="text-xl"><Link to={`/character/${c.id}`} className="after:absolute after:inset-0">{c.name}</Link></h3>
        <p className="mt-0.5 text-sm text-mute">{c.alias}</p>
      </div>
    </article></div>
  );
}

export const projectGrid = 'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';
export const characterGrid = 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

export function Empty({ children, onReset }: { children: ReactNode; onReset?: () => void }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-6 py-14 text-center text-mute">
      <p>{children}</p>
      {onReset && <button type="button" onClick={onReset} className={`${buttonClass.ghost} mt-5`}>Clear filters</button>}
    </div>
  );
}

export function Meter({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{label}</span><span className="text-sm tabular-nums text-mute">{value} of {total}, {pct}%</span></div>
      <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <motion.div className="h-full rounded-full bg-gold" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} />
      </div>
    </div>
  );
}
