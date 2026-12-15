import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ordered, projects } from '../data/projects';
import { characters } from '../data/characters';
import type { Project } from '../data/types';
import { influences, typeLabel } from '../lib/library';
import { useFilters, useTitle } from '../lib/hooks';
import { eras, parseYears, releasedIn, yearsParam } from '../data/eras';
import { Poster } from '../components/Art';
import { CanonTag, Chip, Empty, PageHead, RefLink, Select, TrackButtons, fmtDate } from '../components/ui';

export const sagaName = { infinity: 'The Infinity Saga', multiverse: 'The Multiverse Saga', mutant: 'The Mutant Saga', legacy: 'Outside the numbered phases' } as const;
export const inCast = (p: Project, id: string) => id in p.cast || id in p.villains || !!characters.find((c) => c.id === id)?.also?.includes(p.id);
const charOptions: [string, string][] = [['all', 'Anyone'], ...[...characters].filter((c) => projects.filter((p) => inCast(p, c.id)).length > 1).sort((a, b) => a.name.localeCompare(b.name)).map((c): [string, string] => [c.id, c.name])];

function Entry({ p, mode, index }: { p: Project; mode: string; index: number }) {
  const [open, setOpen] = useState(false);
  const later = influences(p.id);
  return (
    <li className="relative pb-6 pl-7 sm:pl-12">
      <span aria-hidden className={`absolute -left-[6px] top-7 size-[11px] rounded-full border-2 border-ink ${p.canon === 'core' ? 'bg-red shadow-[0_0_12px_1px_var(--color-red)]' : p.canon === 'alt' ? 'bg-[#8cc8ff]' : 'bg-gold'}`} />
      <motion.article initial={{ opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '80px' }} transition={{ duration: 0.4 }} className="overflow-hidden rounded-xl border border-line bg-panel">
        <div className="grid grid-cols-[6.5rem_1fr] gap-4 p-4 sm:grid-cols-[8.5rem_1fr] sm:gap-6 sm:p-5">
          <Link to={`/title/${p.id}`} tabIndex={-1} aria-hidden className="self-start overflow-hidden rounded-md"><Poster project={p} /></Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-gold-light">{mode === 'chrono' ? p.setting : fmtDate(p.release)}</p>
                <h3 className="mt-1 text-2xl sm:text-3xl"><Link to={`/title/${p.id}`} className="hover:text-gold-light">{p.title}</Link></h3>
              </div>
              <div className="hidden sm:block"><TrackButtons project={p} compact /></div>
            </div>
            <p className="mt-1.5 text-sm text-mute">{typeLabel(p)}{p.phase && `, Phase ${p.phase}`}. {mode === 'chrono' ? `Released ${fmtDate(p.release)}` : `Set in: ${p.setting}`}{p.looseDate && mode === 'chrono' && ' (approximate placement)'}</p>
            <p className="mt-3 max-w-2xl">{p.synopsis}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {p.canon !== 'core' && <CanonTag project={p} />}
              <button type="button" aria-expanded={open} aria-controls={`e-${index}`} onClick={() => setOpen(!open)} className="inline-flex min-h-10 items-center gap-1.5 font-medium text-fg hover:text-gold-light">{open ? 'Close the story' : 'Read the story'}<ChevronDown size={17} className={`transition ${open ? 'rotate-180' : ''}`} /></button>
            </div>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={`e-${index}`} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
              <div className="grid gap-8 border-t border-line p-5 lg:grid-cols-[1.5fr_1fr] lg:p-7">
                <div>
                  {p.canonNote && <p className="mb-5 border-b border-line pb-4 text-sm text-mute">{p.canonNote}</p>}
                  <ol className="space-y-3">{p.story.map((s, i) => <li key={i} className="grid grid-cols-[1.5rem_1fr] gap-2"><span className="tabular-nums text-red-text">{i + 1}</span><span className="text-fg/90">{s}</span></li>)}</ol>
                </div>
                <div className="space-y-6 text-sm">
                  <div><h4 className="font-semibold">Key characters</h4><p className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">{Object.keys(p.cast).slice(0, 8).map((k) => characters.some((c) => c.id === k) ? <RefLink key={k} id={k} prefer="character" /> : <span key={k}>{k}</span>)}</p></div>
                  <div><h4 className="font-semibold">After the credits</h4>{p.credits.map((c, i) => <p key={i} className="mt-1.5 text-mute">{c}</p>)}</div>
                  {Object.entries(p.prev).length > 0 && <div><h4 className="font-semibold">Follows from</h4><ul className="mt-1.5 space-y-2">{Object.entries(p.prev).map(([k, why]) => <li key={k} className="text-mute"><RefLink id={k} />. {why}</li>)}</ul></div>}
                  {later.length > 0 && <div><h4 className="font-semibold">Leads to</h4><ul className="mt-1.5 space-y-2">{later.slice(0, 4).map((l) => <li key={l.project.id} className="text-mute"><RefLink id={l.project.id} />. {l.why}</li>)}</ul></div>}
                  <Link to={`/title/${p.id}`} className="inline-flex items-center gap-1.5 py-1 font-semibold text-gold-light">Full page <ArrowRight size={16} /></Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
    </li>
  );
}

const yearOptions = (current: string): [string, string][] => {
  const list: [string, string][] = [['all', 'Any year'], ...[...eras.map((e) => e.years), '2027–2028'].map((y): [string, string] => [yearsParam(y), y])];
  return current && !list.some(([v]) => v === current) ? [...list, [current, current.replace('-', '–')]] : list;
};

const defaults = { order: 'release', saga: 'all', phase: 'all', type: 'all', who: 'all', mv: '', canon: 'all', dir: 'asc', years: 'all' };

export default function Timeline() {
  useTitle('Timeline');
  const { values: f, set, reset, dirty } = useFilters(defaults);
  const range = f.years === 'all' ? null : parseYears(f.years);
  const list = useMemo(() => {
    const l = ordered[f.order === 'chrono' ? 'chrono' : 'release'].filter((p) =>
      (f.saga === 'all' || p.saga === f.saga) && (f.phase === 'all' || String(p.phase) === f.phase) &&
      (f.type === 'all' || (f.type === 'series' ? p.type !== 'movie' : p.type === f.type)) && (f.who === 'all' || inCast(p, f.who)) && (!f.mv || p.multiverse) && (f.canon === 'all' || p.canon === f.canon) && (!range || releasedIn(p.release, range)));
    return f.dir === 'desc' ? l.reverse() : l;
  }, [f.order, f.saga, f.phase, f.type, f.who, f.mv, f.canon, f.dir, range?.[0], range?.[1]]); // eslint-disable-line

  const groups: { label: string; items: Project[] }[] = [];
  for (const p of list) {
    const label = f.order === 'chrono'
      ? p.chrono < 20 ? 'Before the modern era' : p.chrono < 50 ? 'Before Iron Man' : p.chrono < 70 ? 'The first Avengers era' : p.chrono < 79.2 ? 'Division and defeat' : p.chrono < 80 ? 'Outside time and other universes' : p.chrono < 97 ? 'After the Blip' : p.chrono < 103 ? '2026: new threats' : 'The road to Doomsday'
      : p.phase ? `Phase ${p.phase}` : f.saga === 'legacy' ? 'Outside the numbered phases'
        // these ran alongside the phases, so they stay in sequence under the current heading
        : groups.at(-1)?.label ?? 'Outside the numbered phases';
    if (groups.at(-1)?.label === label) groups.at(-1)!.items.push(p); else groups.push({ label, items: [p] });
  }

  return (
    <>
      <PageHead title="Timeline">{f.order === 'chrono' ? <p>Sorted by when the story happens. Marvel does not give exact dates for everything, so entries marked approximate are our best placement. First time watching? Release order is the better choice.</p> : <p>Sorted by when audiences first saw it, which is also the best order for a first viewing.</p>}</PageHead>
      <div className="wrap">
        <div role="group" aria-label="Timeline order" className="inline-grid grid-cols-2 rounded-lg border border-line bg-panel p-1">
          {[['release', 'Release order'], ['chrono', 'Story order']].map(([v, l]) => <button key={v} type="button" aria-pressed={f.order === v} onClick={() => set({ order: v })} className="relative min-h-11 px-4 font-semibold sm:px-6">{f.order === v && <motion.span layoutId="order" className="absolute inset-0 rounded-md bg-red" transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }} />}<span className={`relative ${f.order === v ? 'text-white' : 'text-mute'}`}>{l}</span></button>)}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
          <Select label="Format" value={f.type} onChange={(type) => set({ type })} options={[['all', 'Everything'], ['movie', 'Films'], ['series', 'Series and specials']]} />
          <Select label="Saga" value={f.saga} onChange={(saga) => set({ saga })} options={[['all', 'All sagas'], ['infinity', 'Infinity Saga'], ['multiverse', 'Multiverse Saga'], ['mutant', 'Mutant Saga'], ['legacy', 'Outside the phases']]} />
          <Select label="Released" value={f.years} onChange={(years) => set({ years })} options={yearOptions(range ? f.years : '')} />
          <Select label="Phase" value={f.phase} onChange={(phase) => set({ phase })} options={[['all', 'All phases'], ...[1, 2, 3, 4, 5, 6, 7].map((n): [string, string] => [String(n), `Phase ${n}`])]} />
          <Select label="Character" value={f.who} onChange={(who) => set({ who })} options={charOptions} />
          <Select label="Continuity" value={f.canon} onChange={(canon) => set({ canon })} options={[['all', 'All'], ['core', 'Main continuity'], ['alt', 'Another universe'], ['disputed', 'Disputed canon']]} />
          <Select label="Direction" value={f.dir} onChange={(dir) => set({ dir })} options={[['asc', 'Earliest first'], ['desc', 'Latest first']]} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Chip active={!!f.mv} onClick={() => set({ mv: f.mv ? '' : '1' })}>Multiverse stories only</Chip>
          <p aria-live="polite" className="text-sm text-mute">{list.length} of {projects.length} titles{range ? `, released ${range[0] === range[1] ? range[0] : `${range[0]}–${range[1]}`}` : ''}</p>
          {dirty && <button type="button" onClick={reset} className="min-h-10 px-2 text-sm font-medium underline underline-offset-4">Clear filters</button>}
        </div>
        <div className="mt-10">
          {!list.length && <Empty onReset={reset}>No titles match these filters together.</Empty>}
          {groups.map((g, gi) => (
            <section key={`${f.order}-${f.dir}-${gi}-${g.label}`}>
              <h2 className="sticky top-16 z-10 -mx-2 mb-4 bg-ink/90 px-2 py-3 text-3xl backdrop-blur-md">{g.label}</h2>
              <ol className="ml-1.5 border-l border-line">{g.items.map((p, i) => <Entry key={p.id} p={p} mode={f.order} index={gi * 1000 + i} />)}</ol>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
