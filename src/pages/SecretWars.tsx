import { Link } from 'react-router-dom';
import { ArrowRight, BookmarkPlus, ImagePlus } from 'lucide-react';
import { BattleworldField } from '../components/BattleworldField';
import { Countdown } from '../components/Countdown';
import { PosterMaker } from '../components/PosterMaker';
import { Predictions } from '../components/Predictions';
import { ShareLink } from '../components/Share';
import { Spoiler } from '../components/Spoiler';
import { Poster } from '../components/Art';
import { Meter, ProjectCard, RefRow, Section, TrackButtons, buttonClass, fmtDate } from '../components/ui';
import { asOf, claimInfo, comics, doomsdayEnding, known, questions, releaseDate, sources, type Claim } from '../data/secretwars';
import { ordered, projectById } from '../data/projects';
import type { Project } from '../data/types';
import { progress, useProgress } from '../lib/progress';
import { useTheme, useTitle } from '../lib/hooks';

const claimClass: Record<Claim, string> = { official: 'text-[#8fe6bd] border-[#3fcf8e]/50', reported: 'text-gold-light border-gold/60', comics: 'text-[#9cc7ff] border-[#5b9bff]/60', theory: 'text-[#cfa6ff] border-[#b46bff]/60' };
const Tag = ({ c }: { c: Claim }) => <span title={claimInfo[c].help} className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${claimClass[c]}`}>{claimInfo[c].label}</span>;

const doomsday = projectById.get('avengers-doomsday')!;
// Secret Wars continues straight from Doomsday, so what Doomsday built on is the road here too.
const road = (tier: 'essential' | 'recommended') => ordered.release.filter((p) => p.doomsday?.tier === tier);
const catchUp: [string, string, Project[]][] = [
  ['Start here', 'Secret Wars is a direct sequel. Doomsday ends on a cliffhanger.', [doomsday]],
  ['The road to Doomsday', 'What Doomsday built on, so the road to Secret Wars too.', road('essential')],
  ['If you have time', 'You will recognize more people, and care more about them.', road('recommended')],
];
const later = ordered.release.filter((p) => p.upcoming && p.id !== 'avengers-secret-wars');

export default function SecretWars() {
  useTitle('The road to Avengers: Secret Wars');
  useTheme('battleworld');
  const { watched } = useProgress();
  const must = [doomsday, ...road('essential')], left = must.filter((p) => !watched.includes(p.id));
  return (
    <>
      <section className="relative flex min-h-[92svh] items-end overflow-hidden">
        <BattleworldField focus={{ x: 0.72, y: 0.42 }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="wrap relative pb-14 pt-32">
          <p className="font-display text-2xl font-bold uppercase tracking-wide text-fg/80 sm:text-3xl">The road to</p>
          <h1 className="sw-title text-[clamp(3.6rem,13vw,11.5rem)] font-[900] uppercase"><span className="sr-only">Avengers: </span>Secret Wars</h1>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
            <p className="max-w-xl text-xl text-fg/85">The end of the Multiverse Saga, in US cinemas on {fmtDate(releaseDate.slice(0, 10))}. What is known, what is only reported, and how to be ready.</p>
            <Countdown to={releaseDate} />
          </div>
          <div className="mt-8 flex flex-wrap gap-3"><a href="#poster" className={buttonClass.primary}><ImagePlus size={18} />Make your countdown poster</a><a href="#predict" className={buttonClass.gold}>Predict who survives</a><ShareLink path="secret-wars" title="The road to Avengers: Secret Wars" text="Countdown to Avengers: Secret Wars">Share this page</ShareLink></div>
        </div>
      </section>

      <Section title="What we know" intro={<p>Checked {fmtDate(asOf)}. Official news is kept apart from reports, and nothing here comes from leaks.</p>} action={<Link to="/title/avengers-secret-wars" className={buttonClass.ghost}>The film’s page</Link>}>
        <dl className="mb-8 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">{(Object.keys(claimInfo) as Claim[]).map((c) => <div key={c}><dt><Tag c={c} /></dt><dd className="mt-1.5 text-mute">{claimInfo[c].help}</dd></div>)}</dl>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{known.map((k) => <article key={k.title} className="rounded-lg border border-line bg-panel p-6"><Tag c={k.claim} /><h3 className="mt-3 text-2xl">{k.title}</h3><p className="mt-2 text-mute">{k.text}</p>{k.see && <RefRow ids={k.see} />}</article>)}</div>
      </Section>

      <Section id="doomsday" title="Where Doomsday left things" intro="Secret Wars picks up from here. Only what at least two spoiler sources agree on.">
        <Spoiler label="The end of Avengers: Doomsday">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{doomsdayEnding.map((t) => <article key={t.title} className="rounded-lg border border-line bg-panel p-6"><h3 className="text-2xl">{t.title}</h3><p className="mt-2 text-mute">{t.text}</p><RefRow ids={t.see} /></article>)}</div>
        </Spoiler>
      </Section>

      <Section title="Open questions" intro="What fans are asking after Doomsday, each labeled for how sure anyone can be.">
        <Spoiler label="Questions that give away Doomsday’s ending">
          <div className="grid gap-4 md:grid-cols-2">{questions.map((q) => <article key={q.title} className="rounded-lg border border-line bg-panel p-6"><Tag c={q.claim} /><h3 className="mt-3 text-2xl">{q.title}</h3><p className="mt-2 text-mute">{q.text}</p><RefRow ids={q.see} /></article>)}</div>
        </Spoiler>
      </Section>

      <Section id="predict" title="Who survives Secret Wars?" intro="Pick who makes it and who falls, crown a hero, and share your card. Come back after December 17, 2027 to see how you did.">
        <Spoiler label="The choices show who is still standing after Doomsday">
          <Predictions />
        </Spoiler>
      </Section>

      <Section title="The comics it is named after" intro="Two Marvel comic events share the title. Films borrow from comics loosely, so this is background, not a prediction.">
        <ol className="grid gap-6 md:grid-cols-2">{comics.map((x) => <li key={x.year} className="rounded-xl border border-line bg-panel p-7"><p className="font-display text-5xl font-extrabold text-gold-light">{x.year}</p><h3 className="mt-2 text-2xl">{x.title}</h3><p className="mt-2 text-mute">{x.text}</p></li>)}</ol>
      </Section>

      <Section id="watchlist" title="Catch up before Secret Wars" intro="A year to go is plenty of time." action={left.length > 0 && <button type="button" onClick={() => progress.save(left.map((p) => p.id))} className={buttonClass.ghost}><BookmarkPlus size={18} />Save unwatched essentials</button>}>
        <div className="mb-10 max-w-xl"><Meter label="Your essential viewing" value={must.length - left.length} total={must.length} /></div>
        <div className="space-y-14">
          {catchUp.map(([label, text, list], i) => (
            <div key={label}><h3 className="text-3xl">{label}</h3><p className="mt-1 text-mute">{text}</p>
              <ul className={`mt-5 grid gap-x-10 ${i < 2 ? 'lg:grid-cols-2' : 'md:grid-cols-2'}`}>
                {list.map((p) => <li key={p.id} className="flex items-center gap-4 border-t border-line py-4">{i < 2 && <Link to={`/title/${p.id}`} tabIndex={-1} aria-hidden className="w-20 shrink-0 overflow-hidden rounded"><Poster project={p} /></Link>}<div className="min-w-0 flex-1"><Link to={`/title/${p.id}`} className="font-display text-xl font-bold hover:text-gold-light">{p.title}</Link><p className="mt-1 text-sm text-mute">{p.doomsday?.why ?? text}</p></div><TrackButtons project={p} compact /></li>)}
              </ul></div>
          ))}
        </div>
      </Section>

      <Section title="And after that" intro="The Mutant Saga begins in 2028. These have release dates." action={<Link to="/guide/next" className={buttonClass.ghost}>Everything that is next <ArrowRight size={16} /></Link>}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">{later.map((p) => <ProjectCard key={p.id} project={p} note={fmtDate(p.release)} />)}</div>
      </Section>

      <Section id="poster" title="Make your countdown poster" intro="Tell everyone you will be there: portrait (9:16) for stories and reels, or landscape (16:9) for posts and X. The days update themselves.">
        <PosterMaker />
      </Section>

      <Section title="Sources"><ul className="space-y-2">{sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="inline-block py-1 underline decoration-red underline-offset-4">{s.label}</a></li>)}</ul></Section>
    </>
  );
}
