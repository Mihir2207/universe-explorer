import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Waypoints } from 'lucide-react';
import { ordered, projectById } from '../data/projects';
import { characterById } from '../data/characters';
import { influences, typeLabel } from '../lib/library';
import { useTitle } from '../lib/hooks';
import { Backdrop, Poster, Rating } from '../components/Art';
import { CanonTag, RefLink, TrackButtons, buttonClass, fmtDate } from '../components/ui';
import { sagaName } from './Timeline';
import { Spoiler } from '../components/Spoiler';
import NotFound from './NotFound';

const toc = [['story', 'Story'], ['characters', 'Characters'], ['villains', 'Villains'], ['events', 'Events'], ['details', 'Details'], ['credits', 'Credits scenes'], ['connections', 'Connections'], ['remember', 'Remember']] as const;

function Block({ id, title, children, hide }: { id: string; title: string; children: ReactNode; hide?: boolean }) {
  return <section id={id} className="border-t border-line py-9 first:border-0 first:pt-0"><h2 className="mb-5 text-3xl sm:text-4xl">{title}</h2>{hide ? <Spoiler>{children}</Spoiler> : children}</section>;
}
function People({ map }: { map: Record<string, string> }) {
  return (
    <dl className="space-y-5">
      {Object.entries(map).map(([k, why]) => {
        const c = characterById.get(k);
        return <div key={k} className="grid gap-1 sm:grid-cols-[13rem_1fr] sm:gap-6"><dt>{c ? <><RefLink id={k} prefer="character" /><span className="block text-sm text-mute">{c.alias}</span></> : <span className="font-medium">{k}</span>}</dt><dd className="text-fg/85">{why}</dd></div>;
      })}
    </dl>
  );
}
const Plain = ({ items }: { items: string[] }) => <ul className="space-y-2.5">{items.map((x) => <li key={x} className="relative pl-5 text-fg/90 before:absolute before:left-0 before:top-[0.72em] before:h-px before:w-2.5 before:bg-gold">{x}</li>)}</ul>;

export default function Title() {
  const { id = '' } = useParams(), p = projectById.get(id);
  useTitle(p?.title ?? 'Not found');
  if (!p) return <NotFound />;
  const i = ordered.release.indexOf(p), before = ordered.release[i - 1], after = ordered.release[i + 1], later = influences(p.id), prev = Object.entries(p.prev);
  const hasVillains = Object.keys(p.villains).length > 0;
  return (
    <article>
      <header className="relative overflow-hidden">
        <Backdrop project={p} />
        <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_80%_10%,rgb(230_36_41/0.2),transparent)]" /><div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/30" />
        <div className="wrap relative grid gap-8 pb-12 pt-28 sm:pt-36 md:grid-cols-[minmax(11rem,17rem)_1fr] md:items-end md:gap-12">
          <div className="w-44 overflow-hidden rounded-lg border border-line shadow-2xl md:w-auto"><Poster project={p} eager /></div>
          <div>
            <h1 className="text-[clamp(2.6rem,6.5vw,5.5rem)]">{p.title}</h1>
            <p className="mt-5 max-w-2xl text-xl text-fg/85">{p.synopsis}</p>
            <div className="mt-7"><TrackButtons project={p} /></div>
          </div>
        </div>
      </header>
      <div className="wrap">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 text-sm md:grid-cols-5">
          {([['Format', typeLabel(p)], [p.upcoming ? 'Scheduled for' : 'Released', fmtDate(p.release)], ['Part of', p.phase ? `Phase ${p.phase}, ${sagaName[p.saga]}` : sagaName[p.saga]], ['Set in', `${p.setting}${p.looseDate ? ' (approximate)' : ''}`], ['Continuity', <CanonTag key="c" project={p} />]] as [string, ReactNode][]).map(([k, v]) => <div key={k}><dt className="text-mute">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}
        </dl>
        {p.canonNote && <p className="mt-5 max-w-3xl text-sm text-mute">{p.canonNote}</p>}
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_15rem]">
          <div className="min-w-0 max-w-3xl">
            <Block id="overview" title="Why it matters"><p className="text-lg leading-relaxed">{p.overview}</p><p className="mt-3 text-sm text-mute"><Rating project={p} /></p></Block>
            <Block id="story" title="The story" hide={p.spoilers}>
              <ol className="space-y-6">{p.story.map((s, n) => <li key={n} className="grid grid-cols-[2.25rem_1fr] gap-3"><span aria-hidden className="font-display text-3xl font-extrabold leading-none text-red-text">{n + 1}</span><p className="leading-relaxed text-fg/90">{s}</p></li>)}</ol>
            </Block>
            <Block id="characters" title="Characters and what drives them"><People map={p.cast} /></Block>
            {hasVillains && <Block id="villains" title="Villains and what they want"><People map={p.villains} /></Block>}
            <Block id="events" title="Key events and change" hide={p.spoilers}><Plain items={p.events} /><h3 className="mt-7 text-2xl">How the characters change</h3><p className="mt-2 text-fg/90">{p.growth}</p></Block>
            <Block id="details" title="Details worth noticing" hide={p.spoilers}><h3 className="text-2xl">A line or image to remember</h3><p className="mb-6 mt-2 text-fg/90">{p.references}</p><h3 className="mb-3 text-2xl">Easter eggs</h3><Plain items={p.eggs} /></Block>
            <Block id="credits" title="After the credits" hide={p.spoilers}><Plain items={p.credits} /></Block>
            <Block id="connections" title="How it connects">
              {prev.length > 0 && <><h3 className="text-2xl">What led here</h3><ul className="mb-8 mt-3 space-y-4">{prev.map(([k, why]) => <li key={k}><RefLink id={k} /><p className="text-mute">{why}</p></li>)}</ul></>}
              <h3 className="text-2xl">What it leads to</h3><p className="mt-2 text-fg/90">{p.legacy}</p>
              {later.length > 0 && <ul className="mt-4 space-y-4">{later.map((l) => <li key={l.project.id}><RefLink id={l.project.id} /><p className="text-mute">{l.why}</p></li>)}</ul>}
              <Link to={`/map?node=p:${p.id}`} className={`${buttonClass.ghost} mt-7`}><Waypoints size={18} />See it on the map</Link>
            </Block>
            <Block id="remember" title="Remember this before you move on">
              <Plain items={p.remember} />
              {p.doomsday && <p className="mt-6 rounded-lg border border-gold/40 bg-gold/5 p-5"><strong className="text-gold-light">{{ essential: 'Essential', recommended: 'Highly recommended', optional: 'Optional' }[p.doomsday.tier]} before Doomsday.</strong> {p.doomsday.why}</p>}
            </Block>
          </div>
          <nav aria-label="On this page" className="hidden lg:block"><ul className="sticky top-24 border-l border-line">{toc.filter(([k]) => k !== 'villains' || hasVillains).map(([k, l]) => <li key={k}><a href={`#${k}`} className="block py-1.5 pl-4 text-sm text-mute hover:text-fg">{l}</a></li>)}</ul></nav>
        </div>
        <nav aria-label="Release order" className="mt-10 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {before ? <Link to={`/title/${before.id}`} className="group flex items-center gap-4 py-2"><ArrowLeft className="shrink-0 text-red-text transition group-hover:-translate-x-1" /><span><span className="block text-sm text-mute">Released before</span><span className="font-display text-xl font-bold">{before.title}</span></span></Link> : <span />}
          {after && <Link to={`/title/${after.id}`} className="group flex items-center justify-end gap-4 py-2 text-right"><span><span className="block text-sm text-mute">Released after</span><span className="font-display text-xl font-bold">{after.title}</span></span><ArrowRight className="shrink-0 text-red-text transition group-hover:translate-x-1" /></Link>}
        </nav>
      </div>
    </article>
  );
}
