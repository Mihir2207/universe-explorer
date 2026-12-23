import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Waypoints } from 'lucide-react';
import { ordered, projectById } from '../data/projects';
import { characterById } from '../data/characters';
import type { Project } from '../data/types';
import { influences, typeLabel } from '../lib/library';
import { useTitle } from '../lib/hooks';
import { Backdrop, Portrait, Poster, Rating } from '../components/Art';
import { CanonTag, RefLink, TrackButtons, buttonClass, fmtDate } from '../components/ui';
import { sagaName } from './Timeline';
import { Spoiler } from '../components/Spoiler';
import { Trailer } from '../components/Trailer';
import NotFound from './NotFound';

const toc = [['overview', 'Overview'], ['story', 'Story'], ['characters', 'Characters'], ['villains', 'Villains'], ['events', 'Events'], ['details', 'Details'], ['credits', 'Credits scenes'], ['connections', 'Connections'], ['remember', 'Remember']] as const;

/** Which section is on screen, for the section bar. */
function useActive(ids: string[]) {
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

function SectionBar({ items }: { items: (readonly [string, string])[] }) {
  const active = useActive(items.map(([k]) => k));
  // keep the current tab in view by scrolling the bar sideways only, never the page
  useEffect(() => { const t = document.getElementById(`tab-${active}`), bar = t?.closest('ul'); if (t && bar) bar.scrollTo({ left: t.offsetLeft - bar.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' }); }, [active]);
  return (
    <nav aria-label="On this page" className="glass sticky top-16 z-30 -mx-[clamp(1.1rem,3vw,2.5rem)] mb-4 border-b border-line px-[clamp(1.1rem,3vw,2.5rem)]">
      <ul className="flex gap-1 overflow-x-auto py-2 scrollbar-none">
        {items.map(([k, l]) => <li key={k}><a id={`tab-${k}`} href={`#${k}`} aria-current={active === k ? 'true' : undefined} className={`block whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${active === k ? 'bg-fg text-ink' : 'text-mute hover:bg-raised hover:text-fg'}`}>{l}</a></li>)}
      </ul>
    </nav>
  );
}

function Block({ id, n, title, children, hide }: { id: string; n: number; title: string; children: ReactNode; hide?: boolean }) {
  return (
    <section id={id} className="scroll-mt-32 border-t border-line py-10 first:border-0">
      <p aria-hidden className="font-display text-sm font-bold tracking-[0.2em] text-red-text">{String(n).padStart(2, '0')}</p>
      <h2 className="mb-6 mt-1 text-3xl sm:text-4xl">{title}</h2>
      {hide ? <Spoiler>{children}</Spoiler> : children}
    </section>
  );
}

function People({ map }: { map: Record<string, string> }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {Object.entries(map).map(([k, why]) => {
        const c = characterById.get(k);
        return (
          <li key={k} className="rise group relative flex gap-4 rounded-xl border border-line bg-panel p-3 transition hover:border-gold/50">
            <div className="w-16 shrink-0 self-start overflow-hidden rounded-lg">{c ? <Portrait character={c} /> : <div className="grid aspect-[4/5] place-items-center bg-raised font-display text-xl font-bold">{k.slice(0, 2).toUpperCase()}</div>}</div>
            <div className="min-w-0">
              {c ? <Link to={`/character/${k}`} className="font-display text-xl font-bold leading-tight after:absolute after:inset-0 group-hover:text-gold-light">{c.name}</Link> : <span className="font-display text-xl font-bold">{k}</span>}
              {c && <p className="text-sm text-gold-light/80">{c.alias}</p>}
              <p className="mt-1.5 text-sm leading-relaxed text-fg/80">{why}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
const Plain = ({ items }: { items: string[] }) => <ul className="space-y-2.5">{items.map((x) => <li key={x} className="relative pl-5 text-fg/90 before:absolute before:left-0 before:top-[0.72em] before:h-px before:w-2.5 before:bg-gold">{x}</li>)}</ul>;

function Neighbour({ p, label, next }: { p: Project; label: string; next?: boolean }) {
  return (
    <Link to={`/title/${p.id}`} className={`group relative flex items-center gap-4 overflow-hidden rounded-xl border border-line bg-panel p-3 transition hover:border-gold/50 ${next ? 'flex-row-reverse text-right' : ''}`}>
      <div className="w-14 shrink-0 overflow-hidden rounded-md"><Poster project={p} /></div>
      <div className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-sm text-mute" style={next ? { justifyContent: 'flex-end' } : undefined}>{!next && <ArrowLeft size={14} className="transition group-hover:-translate-x-1" />}{label}{next && <ArrowRight size={14} className="transition group-hover:translate-x-1" />}</span>
        <span className="mt-0.5 block font-display text-xl font-bold leading-tight">{p.title}</span><span className="text-sm text-mute">{p.release.slice(0, 4)}</span></div>
    </Link>
  );
}

export default function Title() {
  const { id = '' } = useParams(), p = projectById.get(id);
  useTitle(p?.title ?? 'Not found');
  if (!p) return <NotFound />;
  const i = ordered.release.indexOf(p), before = ordered.release[i - 1], after = ordered.release[i + 1], later = influences(p.id), prev = Object.entries(p.prev);
  const hasVillains = Object.keys(p.villains).length > 0;
  const sections = toc.filter(([k]) => k !== 'villains' || hasVillains);
  const num = (k: string) => sections.findIndex(([s]) => s === k) + 1;
  const facts: [string, ReactNode][] = [['Format', typeLabel(p)], [p.upcoming ? 'Scheduled for' : 'Released', fmtDate(p.release)], ['Part of', p.phase ? `Phase ${p.phase}, ${sagaName[p.saga]}` : sagaName[p.saga]], ['Set in', `${p.setting}${p.looseDate ? ' (approximate)' : ''}`], ['Continuity', <CanonTag key="c" project={p} />]];
  return (
    <article>
      <header className="relative flex min-h-[min(88svh,56rem)] items-end overflow-hidden">
        <Backdrop project={p} strong />
        <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgb(230_36_41/0.22),transparent)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/55 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        <div className="wrap relative grid w-full gap-8 pb-24 pt-28 md:grid-cols-[1fr_auto] md:items-end md:gap-14">
          <div className="max-w-3xl">
            <div className="grid grid-cols-[7.5rem_1fr] items-end gap-4 md:hidden"><div className="overflow-hidden rounded-lg border border-line shadow-2xl"><Poster project={p} eager /></div><Trailer project={p} bare /></div>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.16em] text-fg/75 md:mt-0">
              <span className="size-2 rounded-full bg-red shadow-[0_0_12px_var(--color-red)]" />{typeLabel(p)}<span className="text-mute">·</span>{p.release.slice(0, 4)}{p.phase && <><span className="text-mute">·</span>Phase {p.phase}</>}
            </p>
            <h1 className="mt-3 text-[clamp(3rem,8.5vw,7.5rem)] leading-[0.88] drop-shadow-[0_6px_30px_rgb(0_0_0/0.6)]">{p.title}</h1>
            <p className="mt-6 max-w-2xl text-lg text-fg/85 sm:text-xl">{p.synopsis}</p>
            <div className="mt-8"><TrackButtons project={p} /></div>
          </div>
          <div className="hidden w-[14rem] md:block lg:w-[15.5rem]">
            <div className="overflow-hidden rounded-xl border border-line/80 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] transition duration-500 hover:-translate-y-1 hover:rotate-[0.6deg]"><Poster project={p} eager /></div>
            <Trailer project={p} />
          </div>
        </div>
      </header>

      <div className="wrap relative z-10 -mt-12">
        <dl className="glass grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line p-5 text-sm shadow-2xl sm:p-6 md:grid-cols-5">
          {facts.map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wider text-mute">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}
        </dl>
        {p.canonNote && <p className="mt-5 max-w-3xl text-sm text-mute">{p.canonNote}</p>}
      </div>

      <div className="wrap mt-8">
        <SectionBar items={sections} />
        <div className="grid gap-12 lg:grid-cols-[1fr_19rem]">
          <div className="min-w-0 max-w-3xl">
            <Block id="overview" n={num('overview')} title="Why it matters"><p className="text-lg leading-relaxed">{p.overview}</p><p className="mt-3 text-sm text-mute"><Rating project={p} /></p></Block>
            <Block id="story" n={num('story')} title="The story" hide={p.spoilers}>
              <ol className="relative border-l border-line">{p.story.map((s, n) => (
                <li key={n} className="rise relative pb-7 pl-8 last:pb-0">
                  <span aria-hidden className="absolute -left-[13px] top-0 grid size-[25px] place-items-center rounded-full border border-red/60 bg-ink font-display text-xs font-bold text-red-text">{n + 1}</span>
                  <p className="leading-relaxed text-fg/90">{s}</p>
                </li>))}
              </ol>
            </Block>
            <Block id="characters" n={num('characters')} title="Characters and what drives them"><People map={p.cast} /></Block>
            {hasVillains && <Block id="villains" n={num('villains')} title="Villains and what they want"><People map={p.villains} /></Block>}
            <Block id="events" n={num('events')} title="Key events and change" hide={p.spoilers}><Plain items={p.events} /><h3 className="mt-7 text-2xl">How the characters change</h3><p className="mt-2 text-fg/90">{p.growth}</p></Block>
            <Block id="details" n={num('details')} title="Details worth noticing" hide={p.spoilers}>
              <blockquote className="mb-8 border-l-2 border-gold pl-5 text-lg italic text-fg/90"><span className="mb-1 block text-sm not-italic text-mute">A line or image to remember</span>{p.references}</blockquote>
              <h3 className="mb-3 text-2xl">Easter eggs</h3><Plain items={p.eggs} />
            </Block>
            <Block id="credits" n={num('credits')} title="After the credits" hide={p.spoilers}><Plain items={p.credits} /></Block>
            <Block id="connections" n={num('connections')} title="How it connects">
              {prev.length > 0 && <><h3 className="text-2xl">What led here</h3><ul className="mb-8 mt-3 space-y-4">{prev.map(([k, why]) => <li key={k}><RefLink id={k} /><p className="text-mute">{why}</p></li>)}</ul></>}
              <h3 className="text-2xl">What it leads to</h3><p className="mt-2 text-fg/90">{p.legacy}</p>
              {later.length > 0 && <ul className="mt-4 space-y-4">{later.map((l) => <li key={l.project.id}><RefLink id={l.project.id} /><p className="text-mute">{l.why}</p></li>)}</ul>}
              <Link to={`/map?node=p:${p.id}`} className={`${buttonClass.ghost} mt-7`}><Waypoints size={18} />See it on the map</Link>
            </Block>
            <Block id="remember" n={num('remember')} title="Remember this before you move on">
              <div className="rounded-xl border border-gold/30 bg-gold/5 p-6"><Plain items={p.remember} /></div>
            </Block>
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-32 space-y-3 pt-10">
              <p className="text-xs uppercase tracking-wider text-mute">In release order</p>
              {before && <Neighbour p={before} label="Before" />}
              {after && <Neighbour p={after} label="After" next />}
              <Link to={`/map?node=p:${p.id}`} className={`${buttonClass.ghost} w-full justify-center`}><Waypoints size={18} />See it on the map</Link>
            </div>
          </aside>
        </div>
        <nav aria-label="Release order" className="mt-10 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
          {before ? <Neighbour p={before} label="Released before" /> : <span />}
          {after && <Neighbour p={after} label="Released after" next />}
        </nav>
      </div>
    </article>
  );
}
