import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { IncursionField } from '../components/IncursionField';
import { StoneOrbit } from '../components/StoneOrbit';
import { ProjectCard, Reveal, Section, buttonClass } from '../components/ui';
import { Countdown } from '../components/Countdown';
import { releaseDate } from '../data/doomsday';
import { projectById, projects } from '../data/projects';
import { characters } from '../data/characters';
import { edges } from '../lib/library';
import { stones } from '../data/entities';
import { useTitle } from '../lib/hooks';
import { eras, inYears, yearsParam } from '../data/eras';

const featured = ['iron-man', 'the-avengers', 'avengers-endgame', 'loki-season-2', 'fantastic-four-first-steps'];
const moments = [
  { id: 'battle-of-new-york', img: 'the-avengers' }, { id: 'the-snap', img: 'avengers-infinity-war' }, { id: 'time-heist', img: 'avengers-endgame' }, { id: 'nexus-event', img: 'loki-season-1' },
];

const released = Date.now() >= new Date(releaseDate).getTime();

export default function Home() {
  useTitle('The Marvel Cinematic Universe');
  const hero = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '28%']), fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <>
      <section ref={hero} className="relative flex min-h-svh items-end overflow-hidden">
        <motion.div style={{ y }} className="absolute inset-0"><StoneOrbit focus={{ x: 0.7, y: 0.38 }} /></motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
        <motion.div style={{ opacity: fade }} className="wrap relative pb-14 pt-32 sm:pb-20">
          <h1 className="text-[clamp(3.4rem,12.5vw,10.5rem)] font-[900] uppercase">
            {['The Marvel', 'Cinematic', 'Universe'].map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.04em]"><motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.95, delay: 0.1 + i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}>{l}</motion.span></span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.6 }}>
            <p className="mt-6 text-xl text-fg/85 sm:text-2xl">One Universe. Infinite Stories. Everything Connected.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/timeline" className={buttonClass.primary}>Explore the Universe <ArrowRight size={18} /></Link>
              <Link to="/before-doomsday" className={buttonClass.gold}>Prepare for Doomsday</Link>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <Section title="The whole story in five steps" intro={<>From one man in a cave to universes colliding. Every title below opens a full explanation, and if you would rather just press play, there is a <Link to="/guide/start" className="text-fg underline decoration-red underline-offset-4">guide to where to start</Link>.</>}>
        <ol className="relative border-l border-line md:ml-[8.5rem]">
          {eras.map((e) => (
            <li key={e.years} className="relative pb-12 pl-7 last:pb-0 md:pl-10">
              <span aria-hidden className="absolute -left-[5px] top-2.5 size-[9px] rounded-full bg-red shadow-[0_0_14px_2px_var(--color-red)]" />
              <Link to={`/timeline?years=${yearsParam(e.years)}`} aria-label={`Titles released ${e.years}`} className="mb-1 inline-flex min-h-8 items-center tabular-nums text-gold-light underline decoration-gold/40 underline-offset-4 transition hover:text-fg hover:decoration-gold md:absolute md:right-full md:top-0 md:mr-8 md:whitespace-nowrap">{e.years}</Link>
              <Reveal>
                <h3 className="text-3xl">{e.title}</h3>
                <p className="mt-2 max-w-2xl text-mute">{e.text}</p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1"><Link to={`/title/${e.id}`} className="inline-flex items-center gap-1.5 py-1 font-medium hover:text-gold-light">{projectById.get(e.id)!.title} <ArrowRight size={16} /></Link><Link to={`/timeline?years=${yearsParam(e.years)}`} className="inline-flex items-center gap-1.5 py-1 text-mute hover:text-gold-light">All {inYears(e.years).length} titles from {e.years} <ArrowRight size={16} /></Link></div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Five films and shows that changed the rest" action={<Link to="/titles" className={buttonClass.ghost}>All {projects.length} titles</Link>}>
        <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3 scrollbar-none lg:mx-0 lg:grid lg:grid-cols-5 lg:px-0">
          {featured.map((id) => <div key={id} className="w-[62vw] max-w-60 shrink-0 snap-start lg:w-auto lg:max-w-none"><ProjectCard project={projectById.get(id)!} /></div>)}
        </div>
      </Section>

      <section className="wrap py-12 sm:py-16">
        <h2 className="text-4xl sm:text-5xl">Two sagas</h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Link to="/infinity-saga" className="group relative flex min-h-96 flex-col justify-end overflow-hidden rounded-xl border border-line bg-panel p-7 transition hover:border-gold sm:p-9">
            <div aria-hidden className="absolute inset-x-0 top-0 flex h-56 items-center justify-center gap-[3%]">
              {stones.map((s, i) => <span key={s.id} className="size-[9%] max-w-12 rotate-45 rounded-[22%] transition duration-700 ease-out-soft group-hover:rotate-[225deg] group-hover:scale-125" style={{ background: `radial-gradient(circle at 35% 30%, #fff9, ${s.color} 45%, ${s.color}55)`, boxShadow: `0 0 50px 4px ${s.color}66`, aspectRatio: 1, height: 'auto', transitionDelay: `${i * 45}ms` }} />)}
            </div>
            <h3 className="text-4xl">The Infinity Saga</h3>
            <p className="mt-2 max-w-md text-mute">Phases 1 to 3. Six stones, one purpose and the team that stood in the way.</p>
          </Link>
          <Link to="/multiverse-saga" className="group relative flex min-h-96 flex-col justify-end overflow-hidden rounded-xl border border-line bg-panel p-7 transition hover:border-gold sm:p-9">
            <svg aria-hidden viewBox="0 0 400 200" className="absolute inset-x-0 top-4 w-full" fill="none">
              {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-10 100H90C${150 + i * 4} 100 ${170 + i * 5} ${12 + i * 15} 410 ${4 + i * 16}`} stroke={i % 3 ? '#e62429' : '#ecd08a'} strokeOpacity={0.3 + (i % 4) * 0.17} strokeWidth="1.4" strokeDasharray="420" className="transition-all duration-1000 group-hover:[stroke-dashoffset:-840]" />)}
            </svg>
            <h3 className="text-4xl">The Multiverse Saga</h3>
            <p className="mt-2 max-w-md text-mute">Phases 4 to 6. What happens when there is more than one version of everything.</p>
          </Link>
        </div>
      </section>

      <Section title="Events you will hear about again" intro="Each of these is still causing trouble years later.">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {moments.map((m) => { const p = projectById.get(m.img)!; const label = { 'battle-of-new-york': 'The Battle of New York', 'the-snap': 'The Snap', 'time-heist': 'The Time Heist', 'nexus-event': 'The multiverse is set free' }[m.id]; return (
            <Link key={m.id} to={`/codex/${m.id}`} className="group bg-panel p-6 transition hover:bg-raised"><h3 className="text-2xl group-hover:text-gold-light">{label}</h3><p className="mt-2 text-sm text-mute">{p.synopsis}</p></Link>
          ); })}
        </div>
      </Section>

      <Section title="How much do you remember?" intro="Ten questions, different every time, with a score card to share." action={<Link to="/quiz" className={buttonClass.gold}>Take the MCU quiz</Link>}>{null}</Section>

      <section className="wrap py-12 sm:py-16">
        <div className="grid items-center gap-8 rounded-xl border border-line bg-panel p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-4xl sm:text-5xl">See why two stories are connected</h2>
            <p className="mt-4 max-w-xl text-mute">The map holds {edges.length.toLocaleString('en-US')} links between titles, {characters.length} characters, stones, organizations, events and universes. Each one carries a written reason.</p>
            <Link to="/map" className={`${buttonClass.primary} mt-7`}>Open the connection map</Link>
          </div>
          <ul className="space-y-3">
            {[['tony', 'How one man’s fear built Ultron'], ['loki', 'How a villain came to hold up the multiverse'], ['four', 'How three universes ended up meeting']].map(([t, l]) => <li key={t}><Link to={`/map?thread=${t}`} className="flex min-h-12 items-center justify-between gap-3 border-b border-line py-3 hover:border-gold hover:text-gold-light">{l}<ArrowRight size={18} /></Link></li>)}
          </ul>
        </div>
      </section>

      <section className="relative mt-8 overflow-hidden border-y border-line py-20 sm:py-28">
        <IncursionField focus={{ x: 0.7, y: 0.5 }} className="opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <div className="wrap relative">
          {released ? <>
            <h2 className="max-w-2xl text-5xl sm:text-7xl">Avengers: Doomsday is in cinemas now</h2>
            <p className="mt-6 max-w-xl text-xl text-fg/85">The biggest US opening weekend on record, an estimated $365 million. What to know, what happened, and a poster to share, with spoilers hidden until you ask.</p>
            <Link to="/before-doomsday" className={`${buttonClass.primary} mt-9`}>Go to the Doomsday page</Link>
          </> : <>
            <h2 className="max-w-2xl text-5xl sm:text-7xl">Avengers: Doomsday opens in the US on December 18</h2>
            <div className="mt-9"><Countdown /></div>
            <Link to="/before-doomsday" className={`${buttonClass.primary} mt-9`}>What to know before you go</Link>
          </>}
        </div>
      </section>
    </>
  );
}
