import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ordered } from '../data/projects';
import { progress, useProgress } from '../lib/progress';
import { useTitle } from '../lib/hooks';
import { Chip, Meter, ProjectCard, Section, buttonClass, projectGrid } from '../components/ui';
import { Hero } from '../components/Page';
import { Poster } from '../components/Art';

/** A tilted wall of posters behind the hero: the ones you have watched, or the start of the story. */
function PosterWall({ ids }: { ids: string[] }) {
  const ps = ids.map((id) => ordered.release.find((p) => p.id === id)!).filter(Boolean);
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden opacity-45">
      <div className="kenburns absolute -inset-x-24 -inset-y-32 grid rotate-[-8deg] grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
        {[...ps, ...ps].slice(0, 32).map((p, i) => <div key={i} className="overflow-hidden rounded-md" style={{ transform: `translateY(${(i % 2) * 40}px)` }}><Poster project={p} /></div>)}
      </div>
    </div>
  );
}

export default function Watchlist() {
  useTitle('Watchlist');
  const { watched, saved } = useProgress(), [tab, setTab] = useState<'saved' | 'watched'>('saved'), [sure, setSure] = useState(false);
  const out = ordered.release.filter((p) => !p.upcoming), seen = out.filter((p) => watched.includes(p.id));
  const need = out.filter((p) => (p.id === 'avengers-doomsday' || p.doomsday?.tier === 'essential') && !watched.includes(p.id));
  const list = ordered.release.filter((p) => (tab === 'saved' ? saved : watched).includes(p.id));
  const pct = Math.round((seen.length / out.length) * 100);
  return (
    <>
      <Hero kicker="Your progress" title="Watchlist" art={<PosterWall ids={(seen.length >= 8 ? seen : out).slice(-24).map((p) => p.id)} />}
        stats={[[`${pct}%`, 'of released titles watched'], [`${seen.length}/${out.length}`, 'titles watched'], [saved.length, 'on your watchlist'], [need.length, 'essentials to go']]}>
        <p>{seen.length ? `You have watched ${seen.length} of ${out.length} released titles.` : 'Mark titles as watched anywhere on the site and your progress appears here.'} It is stored in this browser only.</p>
      </Hero>
      <div className="wrap mt-12 grid gap-x-12 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6, null].map((n) => { const ps = out.filter((p) => p.phase === n); return <Meter key={n} label={n ? `Phase ${n}` : 'Outside the phases'} value={ps.filter((p) => watched.includes(p.id)).length} total={ps.length} />; })}
      </div>
      <Section title={need.length ? `${need.length} to go before Secret Wars` : 'You are ready for Secret Wars'} intro={need.length ? 'Essential titles you have not marked as watched.' : 'Every essential title is marked as watched. See you on December 17, 2027.'} action={need.length > 0 && <button type="button" onClick={() => { progress.save(need.map((p) => p.id)); setTab('saved'); }} className={buttonClass.ghost}>Add these to my watchlist</button>}>
        {need.length > 0 && <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3">{need.map((p) => <div key={p.id} className="w-44 shrink-0 snap-start"><ProjectCard project={p} /></div>)}</div>}
      </Section>
      <Section title="Your titles" action={<div className="flex gap-2"><Chip active={tab === 'saved'} onClick={() => setTab('saved')}>Watchlist ({saved.length})</Chip><Chip active={tab === 'watched'} onClick={() => setTab('watched')}>Watched ({watched.length})</Chip></div>}>
        {list.length ? <div className={projectGrid}>{list.map((p) => <ProjectCard key={p.id} project={p} />)}</div> : <div className="rounded-lg border border-dashed border-line px-6 py-14 text-center text-mute"><p>{tab === 'saved' ? 'Your watchlist is empty. Use the bookmark on any title to add it.' : 'Nothing marked as watched yet. Use the eye on any title.'}</p><Link to="/titles" className={`${buttonClass.ghost} mt-5`}>Browse titles</Link></div>}
        {watched.length + saved.length > 0 && <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-line pt-6">{sure ? <><p>Remove all saved progress? This cannot be undone.</p><button type="button" onClick={() => { progress.clear(); setSure(false); }} className={buttonClass.primary}>Remove it</button><button type="button" onClick={() => setSure(false)} className={buttonClass.ghost}>Keep it</button></> : <button type="button" onClick={() => setSure(true)} className={buttonClass.ghost}>Reset progress</button>}</div>}
      </Section>
    </>
  );
}
