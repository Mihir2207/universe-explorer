import { Link, useParams } from 'react-router-dom';
import { ArrowLeftRight, Waypoints } from 'lucide-react';
import { characterById } from '../data/characters';
import { projectById } from '../data/projects';
import type { Character as C } from '../data/types';
import { appearances, resolve } from '../lib/library';
import { useTitle } from '../lib/hooks';
import { Backdrop, Portrait, Poster } from '../components/Art';
import { RefLink, buttonClass } from '../components/ui';
import { RelationDiagram, relStyle } from '../components/RelationDiagram';
import { Spoiler } from '../components/Spoiler';
import { Block, SectionBar } from '../components/Page';
import NotFound from './NotFound';

function Relation({ r }: { r: C['relations'][number] }) {
  const other = characterById.get(r.id), ref = other ? undefined : resolve(r.id, 'character');
  return (
    <li className="rise group relative flex gap-4 rounded-xl border border-line bg-panel p-3 transition hover:border-gold/50">
      <div className="w-16 shrink-0 self-start overflow-hidden rounded-lg">{other ? <Portrait character={other} /> : <div className="grid aspect-[4/5] place-items-center bg-raised font-display text-xl font-bold">{(ref?.name ?? r.id).slice(0, 2).toUpperCase()}</div>}</div>
      <div className="min-w-0">
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: relStyle[r.kind].color }}>{relStyle[r.kind].label}</span>
        {other ? <Link to={`/character/${r.id}`} className="block font-display text-xl font-bold leading-tight after:absolute after:inset-0 group-hover:text-gold-light">{other.name}</Link> : <span className="block font-display text-xl font-bold leading-tight"><RefLink id={r.id} prefer="character" /></span>}
        <p className="mt-1.5 text-sm leading-relaxed text-fg/80">{r.why}</p>
      </div>
    </li>
  );
}

export default function Character() {
  const { id = '' } = useParams(), c = characterById.get(id);
  useTitle(c?.name ?? 'Not found');
  if (!c) return <NotFound />;
  const films = appearances(c), first = projectById.get(c.first);
  const sections: [string, string][] = [['origin', 'Origin'], ['change', 'How they change'], ['now', 'Where they are now'], ['abilities', 'Abilities'], ...(c.relations.length ? [['relationships', 'Relationships'] as [string, string]] : []), ['appearances', 'Appearances']];
  const num = (k: string) => sections.findIndex(([s]) => s === k) + 1;
  const facts: [string, React.ReactNode][] = [['Played by', c.actor], ['Home universe', c.universe], [first?.upcoming ? 'Debuts in' : 'First seen in', <RefLink key="f" id={c.first} />], ['On this site', `${films.length} ${films.length === 1 ? 'title' : 'titles'}`]];
  return (
    <article>
      <header className="relative flex min-h-[min(84svh,52rem)] items-end overflow-hidden">
        {/* the backdrop of their first film, so each page has its own world */}
        {first && <div className="absolute inset-0 blur-[2px]"><Backdrop project={first} strong /></div>}
        <div className="absolute inset-0 bg-[radial-gradient(55%_80%_at_80%_10%,rgb(230_36_41/0.25),transparent)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/60 to-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        <div className="wrap relative grid w-full gap-8 pb-24 pt-28 md:grid-cols-[1fr_auto] md:items-end md:gap-14">
          <div className="max-w-3xl">
            <div className="w-36 overflow-hidden rounded-xl border border-line shadow-2xl md:hidden"><Portrait character={c} eager /></div>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.16em] text-fg/75 md:mt-0">
              <span className="size-2 rounded-full bg-red shadow-[0_0_12px_var(--color-red)]" />Character<span className="text-mute">·</span>{c.universe}
            </p>
            <h1 className="mt-3 text-[clamp(3rem,8.5vw,7.5rem)] leading-[0.88] drop-shadow-[0_6px_30px_rgb(0_0_0/0.6)]">{c.name}</h1>
            <p className="mt-3 font-display text-3xl font-semibold text-gold-light">{c.alias}</p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fg/85">{c.bio}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to={`/map?node=c:${c.id}`} className={buttonClass.ghost}><Waypoints size={18} />See connections on the map</Link><Link to={`/compare?a=${c.id}&b=${c.id === 'steve-rogers' ? 'doctor-doom' : 'steve-rogers'}`} className={buttonClass.ghost}><ArrowLeftRight size={18} />Compare</Link></div>
          </div>
          <figure className="hidden w-[14rem] md:block lg:w-[16rem]">
            <div className="overflow-hidden rounded-xl border border-line/80 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] transition duration-500 hover:-translate-y-1 hover:rotate-[0.6deg]"><Portrait character={c} eager /></div>
            <figcaption className="mt-3 text-sm text-mute">Played by <span className="text-fg">{c.actor}</span></figcaption>
          </figure>
        </div>
      </header>

      <div className="wrap relative z-10 -mt-12">
        <dl className="glass grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line p-5 text-sm shadow-2xl sm:p-6 md:grid-cols-4">
          {facts.map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wider text-mute">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}
        </dl>
      </div>

      <div className="wrap mt-8">
        <SectionBar items={sections} />
        <div className="grid gap-12 lg:grid-cols-[1fr_19rem]">
          <div className="min-w-0 max-w-3xl">
            <Block id="origin" n={num('origin')} title="Origin"><p className="text-lg leading-relaxed">{c.origin}</p></Block>
            <Block id="change" n={num('change')} title="How they change">
              <ol className="relative border-l border-line">{c.evolution.map((e, i) => (
                <li key={e} className="rise relative pb-7 pl-8 last:pb-0">
                  <span aria-hidden className={`absolute -left-[13px] top-0 grid size-[25px] place-items-center rounded-full border bg-ink font-display text-xs font-bold ${i === c.evolution.length - 1 ? 'border-gold/70 text-gold-light' : 'border-red/60 text-red-text'}`}>{i + 1}</span>
                  <p className="leading-relaxed text-fg/90">{e}</p>
                </li>))}
              </ol>
            </Block>
            <Block id="now" n={num('now')} title="Where they are now">
              <div className="rounded-xl border border-gold/30 bg-gold/5 p-6"><p className="text-lg">{c.status}</p></div>
              {c.afterDoomsday && <div className="mt-6"><h3 className="mb-3 text-2xl">After Avengers: Doomsday</h3><Spoiler label="What the film shows for this character"><p className="text-lg leading-relaxed">{c.afterDoomsday}</p><p className="mt-3 text-sm text-mute">From reporting on the film since its release on December 18, 2026. Where accounts differ, we say so. <Link to="/title/avengers-doomsday" className="underline underline-offset-4">The film’s page</Link></p></Spoiler></div>}
            </Block>
            <Block id="abilities" n={num('abilities')} title="Abilities">
              <ul className="flex flex-wrap gap-2">{c.powers.map((x) => <li key={x} className="rounded-full border border-line bg-panel px-4 py-2 text-sm font-medium">{x}</li>)}</ul>
              {c.battles.length > 0 && <><h3 className="mb-3 mt-8 text-2xl">Major battles</h3><ul className="grid gap-2 sm:grid-cols-2">{c.battles.map((x) => <li key={x} className="rounded-lg border border-line bg-panel px-4 py-3 text-sm">{x}</li>)}</ul></>}
            </Block>
            {c.relations.length > 0 && <Block id="relationships" n={num('relationships')} title="Relationships">
              <div className="mb-8 rounded-xl border border-line bg-panel p-4"><RelationDiagram character={c} /></div>
              <ul className="grid gap-3 sm:grid-cols-2">{[...c.relations].sort((a, b) => Number(a.kind === 'rival') - Number(b.kind === 'rival')).map((r) => <Relation key={r.id} r={r} />)}</ul>
            </Block>}
            <Block id="appearances" n={num('appearances')} title={`Seen in ${films.length} ${films.length === 1 ? 'title' : 'titles'}`}>
              <ol className="relative border-l border-line">{films.map((p) => {
                const note = p.cast[c.id] ?? p.villains[c.id];
                return (
                  <li key={p.id} className="rise relative pb-5 pl-7 last:pb-0">
                    <span aria-hidden className="absolute -left-[5px] top-6 size-2.5 rounded-full bg-red" />
                    <Link to={`/title/${p.id}`} className="group flex gap-4 rounded-xl border border-line bg-panel p-3 transition hover:border-gold/50">
                      <div className="w-14 shrink-0 overflow-hidden rounded-md"><Poster project={p} /></div>
                      <div className="min-w-0"><p className="text-sm text-mute">{p.release.slice(0, 4)}{p.upcoming && ' · upcoming'}{p.villains[c.id] && ' · as the villain'}</p><p className="font-display text-xl font-bold leading-tight group-hover:text-gold-light">{p.title}</p>{note && <p className="mt-1 text-sm text-fg/75">{note}</p>}</div>
                    </Link>
                  </li>
                );
              })}</ol>
            </Block>
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-32 space-y-3 pt-10">
              {first && <><p className="text-xs uppercase tracking-wider text-mute">{first.upcoming ? 'Debuts in' : 'First seen in'}</p>
                <Link to={`/title/${first.id}`} className="group block overflow-hidden rounded-xl border border-line transition hover:border-gold/50"><Poster project={first} /></Link></>}
              <Link to={`/map?node=c:${c.id}`} className={`${buttonClass.ghost} w-full justify-center`}><Waypoints size={18} />See it on the map</Link>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
