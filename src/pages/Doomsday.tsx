import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkPlus, ImagePlus } from 'lucide-react';
import { IncursionField } from '../components/IncursionField';
import { Countdown } from '../components/Countdown';
import { CollideMap } from '../components/Diagrams';
import { PosterMaker } from '../components/PosterMaker';
import { ShareLink } from '../components/Share';
import { Poster } from '../components/Art';
import { CharacterCard, Chip, Meter, RefRow, Reveal, Section, TrackButtons, buttonClass, characterGrid, fmtDate } from '../components/ui';
import { afterRelease, asOf, claimInfo, facts, nowShowing, remember, sources, threads, type Claim } from '../data/doomsday';
import { Spoiler } from '../components/Spoiler';
import { ordered, projectById } from '../data/projects';
import { characterById } from '../data/characters';
import type { Tier } from '../data/types';
import { progress, useProgress } from '../lib/progress';
import { useTheme, useTitle } from '../lib/hooks';

const tiers: [Tier, string, string][] = [['essential', 'Essential', 'The film is known to build directly on these.'], ['recommended', 'Highly recommended', 'You will recognize more people, and care more about them.'], ['optional', 'Optional', 'Background for those who have time.']];
const tierList = (t: Tier) => ordered.release.filter((p) => p.doomsday?.tier === t);
const claimClass: Record<Claim, string> = { official: 'text-[#8fe6bd] border-[#3fcf8e]/50', interpretation: 'text-gold-light border-gold/60', theory: 'text-[#cfa6ff] border-[#b46bff]/60' };
const Tag = ({ c }: { c: Claim }) => <span title={claimInfo[c].help} className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${claimClass[c]}`}>{claimInfo[c].label}</span>;
const teams: [string, string][] = [['all', 'Everyone'], ['Avengers', 'Avengers'], ['New Avengers', 'New Avengers'], ['Wakanda & Talokan', 'Wakanda and Talokan'], ['Earth-828', 'Earth-828'], ['Earth-10005', 'X-Men'], ['other', 'Others']];

export default function Doomsday() {
  useTitle('Avengers: Doomsday');
  useTheme('doom');
  const { watched } = useProgress(), [claim, setClaim] = useState<Claim | 'all'>('all'), [team, setTeam] = useState('all');
  const ess = tierList('essential'), left = ess.filter((p) => !watched.includes(p.id));
  const teamOf = (id: string) => { const c = characterById.get(id)!; return c.universe === 'Earth-828' || c.universe === 'Earth-10005' ? c.universe : teams.some(([t]) => t === c.group) ? c.group : 'other'; };
  const cast = Object.keys(projectById.get('avengers-doomsday')!.cast).filter((id) => characterById.has(id) && (team === 'all' || teamOf(id) === team));
  return (
    <>
      <div aria-hidden className="doom-fog pointer-events-none fixed inset-0 z-10 mix-blend-screen" />
      <section className="relative flex min-h-[92svh] items-end overflow-hidden">
        <IncursionField focus={{ x: 0.62, y: 0.36 }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="wrap relative pb-14 pt-32">
          <p className="font-display text-2xl font-bold uppercase tracking-wide text-fg/80 sm:text-3xl">Avengers:</p>
          <h1 className="text-[clamp(3.8rem,15vw,13rem)] doom-title font-[900] uppercase"><span className="sr-only">Avengers: </span>Doomsday</h1>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-8"><p className="max-w-xl text-xl text-fg/85">Avengers: Doomsday is in cinemas. What to know before you go, and, once you have seen it, what happened. Spoilers stay hidden until you ask for them.</p><Countdown /></div>
          <div className="mt-8 flex flex-wrap gap-3"><a href="#poster" className={buttonClass.primary}><ImagePlus size={18} />Make your poster</a><ShareLink path="before-doomsday" title="Avengers: Doomsday" text="What to know about Avengers: Doomsday, with spoilers hidden">Share this page</ShareLink></div>
        </div>
      </section>

      <Section title="Now in cinemas" intro={<p>No spoilers in this section. Last checked {fmtDate(asOf)}.</p>} action={<Link to="/title/avengers-doomsday" className={buttonClass.ghost}>The film’s page</Link>}>
        <dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">{nowShowing.map((f) => <div key={f.title}><dt className="font-display text-2xl font-bold">{f.title}</dt><dd className="mt-1.5 text-mute">{f.text}</dd></div>)}</dl>
      </Section>

      <Section title="What is confirmed" intro={<p>The facts as they stood before release. No spoilers.</p>}>
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <dl className="divide-y divide-line border-y border-line">{facts.map((f) => <div key={f.title} className="py-5"><dt className="font-display text-2xl font-bold">{f.title}</dt><dd className="mt-1.5 text-mute">{f.text}<RefRow ids={f.see} /></dd></div>)}</dl>
          <figure><CollideMap /><figcaption className="mt-2 text-center text-sm text-mute">The three universes named in the premise</figcaption></figure>
        </div>
      </Section>

      <Section title="What you need to remember" intro="Ten things, in case it has been a while." action={<Link to="/quiz" className={buttonClass.ghost}>Test yourself</Link>}>
        <ol className="grid gap-x-12 gap-y-9 md:grid-cols-2">{remember.map((r, i) => <li key={r.title}><Reveal className="grid grid-cols-[3rem_1fr] gap-3"><span aria-hidden className="font-display text-5xl font-extrabold leading-none text-red-text">{i + 1}</span><div><h3 className="text-2xl">{r.title}</h3><p className="mt-1.5 text-fg/85">{r.text}</p><RefRow ids={r.see} /></div></Reveal></li>)}</ol>
      </Section>

      <Section id="watchlist" title="What to watch first" intro="The reasons come from the announced cast, statements by the filmmakers, and scenes that are already out." action={left.length > 0 && <button type="button" onClick={() => progress.save(left.map((p) => p.id))} className={buttonClass.ghost}><BookmarkPlus size={18} />Save unwatched essentials</button>}>
        <div className="mb-10 max-w-xl"><Meter label="Your essential viewing" value={ess.length - left.length} total={ess.length} /></div>
        <div className="space-y-14">
          {tiers.map(([t, label, text]) => (
            <div key={t}><h3 className="text-3xl">{label}</h3><p className="mt-1 text-mute">{text}</p>
              <ul className={`mt-5 grid gap-x-10 ${t === 'essential' ? 'lg:grid-cols-2' : 'md:grid-cols-2'}`}>
                {tierList(t).map((p) => <li key={p.id} className="flex items-center gap-4 border-t border-line py-4">{t === 'essential' && <Link to={`/title/${p.id}`} tabIndex={-1} aria-hidden className="w-20 shrink-0 overflow-hidden rounded"><Poster project={p} /></Link>}<div className="min-w-0 flex-1"><Link to={`/title/${p.id}`} className="font-display text-xl font-bold hover:text-gold-light">{p.title}</Link><p className="mt-1 text-sm text-mute">{p.doomsday!.why}</p></div><TrackButtons project={p} compact /></li>)}
              </ul></div>
          ))}
        </div>
      </Section>

      <Section title="Open stories" intro="Threads other films and series left hanging, as they stood before release. For what the film did with them, see the spoiler section below." action={<div role="group" aria-label="Filter by certainty" className="flex flex-wrap gap-2"><Chip active={claim === 'all'} onClick={() => setClaim('all')}>All</Chip>{(Object.keys(claimInfo) as Claim[]).map((c) => <Chip key={c} active={claim === c} onClick={() => setClaim(c)}>{claimInfo[c].label}</Chip>)}</div>}>
        <dl className="mb-8 grid gap-4 text-sm md:grid-cols-3">{(Object.keys(claimInfo) as Claim[]).map((c) => <div key={c}><dt><Tag c={c} /></dt><dd className="mt-1.5 text-mute">{claimInfo[c].help}</dd></div>)}</dl>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{threads.filter((t) => claim === 'all' || t.claim === claim).map((t) => <article key={t.title} className="rounded-lg border border-line bg-panel p-6"><Tag c={t.claim} /><h3 className="mt-3 text-2xl">{t.title}</h3><p className="mt-2 text-mute">{t.text}</p><RefRow ids={t.see} /></article>)}</div>
      </Section>

      <Section title="Who is in it" intro="The cast announced before release. The film has surprise appearances too; those are only in the spoiler section." action={<Link to="/title/avengers-doomsday" className={buttonClass.ghost}>The film’s page</Link>}>
        <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 scrollbar-none">{teams.map(([v, l]) => <Chip key={v} active={team === v} onClick={() => setTeam(v)}>{l}</Chip>)}</div>
        <div className={characterGrid}>{cast.map((id) => <CharacterCard key={id} character={characterById.get(id)!} />)}</div>
      </Section>

      <Section id="after" title="After you have seen it" intro="Only what at least two of the spoiler sources below agree on. Where they differ, we say so.">
        <Spoiler label="The ending, who dies and the last scene">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{afterRelease.map((t) => <article key={t.title} className="rounded-lg border border-line bg-panel p-6"><h3 className="text-2xl">{t.title}</h3><p className="mt-2 text-mute">{t.text}</p><RefRow ids={t.see} /></article>)}</div>
        </Spoiler>
      </Section>

      <Section id="poster" title="Make your Doomsday poster" intro="A picture to tell everyone you have seen it: portrait (9:16) for stories and reels, or landscape (16:9) for posts and X.">
        <PosterMaker />
      </Section>

      <Section title="Sources"><ul className="space-y-2">{sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="inline-block py-1 underline decoration-red underline-offset-4">{s.label}</a></li>)}</ul></Section>
    </>
  );
}
