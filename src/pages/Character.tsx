import { Link, useParams } from 'react-router-dom';
import { ArrowLeftRight, Waypoints } from 'lucide-react';
import { characterById } from '../data/characters';
import { projectById } from '../data/projects';
import { appearances } from '../lib/library';
import { useTitle } from '../lib/hooks';
import { Portrait } from '../components/Art';
import { ProjectCard, RefLink, Section, buttonClass, projectGrid } from '../components/ui';
import { RelationDiagram, relStyle } from '../components/RelationDiagram';
import { Spoiler } from '../components/Spoiler';
import NotFound from './NotFound';

export default function Character() {
  const { id = '' } = useParams(), c = characterById.get(id);
  useTitle(c?.name ?? 'Not found');
  if (!c) return <NotFound />;
  const films = appearances(c), allies = c.relations.filter((r) => r.kind !== 'rival'), rivals = c.relations.filter((r) => r.kind === 'rival');
  const List = ({ items }: { items: typeof c.relations }) => <ul className="mt-4 space-y-4">{items.map((r) => <li key={r.id}><RefLink id={r.id} prefer="character" /> <span className="text-sm" style={{ color: relStyle[r.kind].color }}>{relStyle[r.kind].label}</span><p className="text-mute">{r.why}</p></li>)}</ul>;
  return (
    <article>
      <header className="relative overflow-hidden border-b border-line bg-[radial-gradient(55%_90%_at_85%_0%,rgb(230_36_41/0.22),transparent)]">
        <div className="wrap grid gap-8 pb-12 pt-28 sm:pt-36 md:grid-cols-[minmax(12rem,20rem)_1fr] md:items-end md:gap-14">
          <div className="w-48 overflow-hidden rounded-lg border border-line md:w-auto"><Portrait character={c} eager /></div>
          <div>
            <h1 className="text-[clamp(3rem,8vw,6.5rem)]">{c.name}</h1>
            <p className="mt-3 font-display text-3xl font-semibold text-gold-light">{c.alias}</p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed">{c.bio}</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link to={`/map?node=c:${c.id}`} className={buttonClass.ghost}><Waypoints size={18} />See connections on the map</Link><Link to={`/compare?a=${c.id}&b=${c.id === 'steve-rogers' ? 'doctor-doom' : 'steve-rogers'}`} className={buttonClass.ghost}><ArrowLeftRight size={18} />Compare</Link></div>
          </div>
        </div>
      </header>
      <div className="wrap mt-10 grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div className="space-y-12">
          <section><h2 className="text-4xl">Origin</h2><p className="mt-4 text-lg leading-relaxed">{c.origin}</p></section>
          <section><h2 className="text-4xl">How they change</h2><ol className="mt-6 border-l border-line">{c.evolution.map((e, i) => <li key={e} className="relative pb-5 pl-7 last:pb-0"><span aria-hidden className="absolute -left-[4.5px] top-2 size-2 rounded-full" style={{ background: i === c.evolution.length - 1 ? '#ecd08a' : '#e62429' }} />{e}</li>)}</ol></section>
          <section className="rounded-xl border border-gold/40 bg-gold/5 p-6"><h2 className="text-3xl">Where they are now</h2><p className="mt-3 text-lg">{c.status}</p></section>
          {c.afterDoomsday && <section><h2 className="text-3xl">After Avengers: Doomsday</h2><div className="mt-4"><Spoiler label="What the film shows for this character"><p className="text-lg leading-relaxed">{c.afterDoomsday}</p><p className="mt-3 text-sm text-mute">From reporting on the film since its release on December 18, 2026. Where accounts differ, we say so. <Link to="/title/avengers-doomsday" className="underline underline-offset-4">The film’s page</Link></p></Spoiler></div></section>}
        </div>
        <dl className="h-fit space-y-6 rounded-xl border border-line bg-panel p-6 text-sm">
          <div><dt className="text-mute">Played by</dt><dd className="mt-1 text-base font-medium">{c.actor}</dd></div>
          <div><dt className="text-mute">Home universe</dt><dd className="mt-1 text-base font-medium">{c.universe}</dd></div>
          <div><dt className="text-mute">{projectById.get(c.first)?.upcoming ? 'Debuts in' : 'First seen in'}</dt><dd className="mt-1 text-base"><RefLink id={c.first} /></dd></div>
          <div><dt className="text-mute">Powers and abilities</dt><dd><ul className="mt-1 space-y-1.5 text-base">{c.powers.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
          {c.battles.length > 0 && <div><dt className="text-mute">Major battles</dt><dd><ul className="mt-1 space-y-1.5 text-base">{c.battles.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
        </dl>
      </div>
      <Section title="Relationships">
        <RelationDiagram character={c} />
        <div className="mt-10 grid gap-10 md:grid-cols-2">{allies.length > 0 && <div><h3 className="text-2xl">On their side</h3><List items={allies} /></div>}{rivals.length > 0 && <div><h3 className="text-2xl">In their way</h3><List items={rivals} /></div>}</div>
      </Section>
      <Section title={`Seen in ${films.length} ${films.length === 1 ? 'title' : 'titles'}`}><div className={projectGrid}>{films.map((p) => <ProjectCard key={p.id} project={p} note={p.cast[c.id] ?? p.villains[c.id]} />)}</div></Section>
    </article>
  );
}
