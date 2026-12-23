import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { stones } from '../data/entities';
import { RefLink, Reveal, Section, buttonClass } from '../components/ui';
import { Hero, SectionBar } from '../components/Page';
import { StoneOrbit } from '../components/StoneOrbit';
import { projects } from '../data/projects';
import { PhaseStrip } from '../components/PhaseStrip';
import { useTitle } from '../lib/hooks';

const Gem = ({ color, size }: { color: string; size: string }) => <span aria-hidden className={`block rotate-45 rounded-[24%] ${size}`} style={{ background: `radial-gradient(circle at 32% 28%, #fffc, ${color} 42%, ${color}44)`, boxShadow: `0 0 60px 6px ${color}55` }} />;

function Stones() {
  const [at, setAt] = useState(0), s = stones[at];
  return (
    <div className="grid gap-8 rounded-xl border border-line bg-panel p-5 sm:p-9 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
      <div role="tablist" aria-label="Infinity Stones" className="grid grid-cols-3 gap-2 self-center" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (at + d + 6) % 6; setAt(n); document.getElementById(`tab-${stones[n].id}`)?.focus(); } }}>
        {stones.map((x, i) => <button key={x.id} id={`tab-${x.id}`} role="tab" type="button" aria-selected={i === at} aria-controls="stone" tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)} className={`grid place-items-center gap-6 rounded-lg px-2 pb-4 pt-8 transition ${i === at ? 'bg-raised' : 'opacity-65 hover:opacity-100'}`}><Gem color={x.color!} size="size-11 sm:size-14" /><span className="font-semibold">{x.name.replace(' Stone', '')}</span></button>)}
      </div>
      <div id="stone" role="tabpanel" aria-labelledby={`tab-${s.id}`} className="lg:min-h-[27rem]">
        <AnimatePresence mode="wait"><motion.div key={s.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <h3 className="text-4xl" style={{ color: s.color }}>{s.name}</h3><p className="mt-1 font-display text-2xl font-semibold">{s.tagline}</p>
          {s.body.map((b) => <p key={b} className="mt-4 text-fg/85">{b}</p>)}
          <h4 className="mt-6 font-semibold">Where it matters</h4><ul className="mt-2 space-y-2 text-sm">{Object.entries(s.links).map(([k, why]) => <li key={k} className="text-mute"><RefLink id={k} />. {why}</li>)}</ul>
        </motion.div></AnimatePresence>
      </div>
    </div>
  );
}

const chapters = [
  { t: 'How the team formed', see: ['the-avengers', 'nick-fury'], p: ['Nick Fury believed that one day there would be a threat no single hero could handle. He spent years approaching people who did not want to join anything.', 'What finally united them was not his plan but Loki’s attack, and the death of an agent who believed in them.'] },
  { t: 'Why Thanos does it', see: ['thanos', 'gamora'], p: ['His home, Titan, collapsed from overpopulation after he proposed killing half its people at random. He decided that he had been right, and that the rest of the universe needed the same.', 'The plan does not work even by its own logic. Populations recover, and with six stones he could have created resources instead. The films never present him as right, only as convinced.'] },
  { t: 'The gauntlet', see: ['avengers-infinity-war', 'thor-ragnarok'], p: ['Using the stones together releases enough energy to kill almost anyone. Thanos forced the dwarf Eitri to build a glove that could channel it.', 'Even so, it badly burned him, and later Bruce. It killed Tony. The glove in Odin’s vault was a fake.'] },
  { t: 'The Snap', see: ['the-snap'], p: ['With all six stones Thanos only needs to think and snap his fingers. Half of all living things, chosen at random, turn to dust.', 'The heroes lost because each refused to trade a life. Strange gave up the Time Stone because this was the only future in which they later won.'] },
  { t: 'The Blip', see: ['the-blip'], p: ['Five years pass. In 2023 Bruce uses the stones to bring everyone back as they were.', 'For those who vanished, no time went by. They return to remarried partners, sold homes and older siblings. Much of Phase 4 is about that shock.'] },
  { t: 'How the story ends', see: ['avengers-endgame', 'tony-stark', 'steve-rogers'], p: ['Natasha dies for the Soul Stone. Tony uses the stones to destroy Thanos and his army, and dies. Steve returns the stones and stays in the past.', 'The stones of the main timeline no longer exist. But one escape during the mission starts the next saga.'] },
];

function Heist() {
  const stops = [{ y: 1970, l: 'Space Stone, Pym particles', who: 'Tony, Steve' }, { y: 2012, l: 'Mind and Time Stones', who: 'Steve, Tony, Scott, Bruce', note: 'Loki escapes with the Space Stone' }, { y: 2013, l: 'Reality Stone', who: 'Thor, Rocket' }, { y: 2014, l: 'Power and Soul Stones', who: 'Rhodey, Nebula, Natasha, Clint', note: 'A younger Thanos finds out' }];
  return (
    <figure className="rounded-xl border border-line bg-panel p-5 sm:p-8">
      <ol className="grid gap-8 md:grid-cols-4 md:gap-5">
        {stops.map((s) => <li key={s.y} className="relative border-l-2 border-gold pl-5 md:border-l-0 md:border-t-2 md:pl-0 md:pt-6"><span aria-hidden className="absolute -left-[7px] top-1 size-3 rounded-full bg-gold md:-top-[7px] md:left-0" /><p className="font-display text-4xl font-extrabold">{s.y}</p><p className="mt-2 font-medium">{s.l}</p><p className="text-sm text-mute">{s.who}</p>{s.note && <p className="mt-3 text-sm text-red-text">What goes wrong: {s.note}</p>}</li>)}
      </ol>
      <figcaption className="mt-8 border-t border-line pt-5 text-mute">The rule: you cannot change your own past. Taking a stone splits off a new branch that would suffer without it. Returning the stone to the moment it was taken repairs that. The 2012 escape was never repaired, and it becomes the first episode of Loki.</figcaption>
    </figure>
  );
}

export default function InfinitySaga() {
  useTitle('The Infinity Saga');
  return (
    <>
      <Hero kicker="2008 – 2019 · Phases 1 to 3" title={<>The Infinity<br />Saga</>} art={<StoneOrbit focus={{ x: 0.74, y: 0.42 }} />}
        stats={[[projects.filter((p) => p.saga === 'infinity').length, 'films'], [6, 'Infinity Stones'], [3, 'phases'], ['2019', 'the end, in Endgame']]}
        actions={<><a href="#stones" className={buttonClass.primary}>Explore the stones</a><Link to="/title/iron-man" className={buttonClass.ghost}>Start with Iron Man</Link></>}>
        <p>A group of people who barely trust each other face someone who wants to erase half of everything.</p>
      </Hero>
      <div className="mt-10"><SectionBar inWrap={false} items={[['stones', 'Six stones'], ['phases', 'Three phases'], ['questions', 'The big questions'], ['heist', 'The time heist']]} /></div>
      <Section id="stones" title="Six stones" intro="Each controls one part of existence. They are older than the universe’s first stars, and they explain almost everything that happens between 2008 and 2019. Select one."><Stones /></Section>
      <Section id="phases" title="Three phases">
        <PhaseStrip phase={1} title="Assembling" text="Separate heroes are introduced one by one and brought together when Loki attacks New York." />
        <PhaseStrip phase={2} title="Consequences" text="Trusted institutions turn out to be corrupt. The galaxy opens up. Tony tries to make the world safe, and nearly ends it." />
        <PhaseStrip phase={3} title="The reckoning" text="The Avengers split in two. New heroes arrive in time for a war they lose, and then a chance to win it back." />
      </Section>
      <Section id="questions" title="The big questions">
        <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">{chapters.map((c) => <Reveal key={c.t}><h3 className="text-3xl">{c.t}</h3>{c.p.map((x) => <p key={x} className="mt-3 text-fg/85">{x}</p>)}<p className="mt-3 flex flex-wrap gap-4 text-sm">{c.see.map((s) => <RefLink key={s} id={s} />)}</p></Reveal>)}</div>
      </Section>
      <Section id="heist" title="The time heist, stop by stop" intro="The survivors cannot undo the Snap, so they borrow the stones from their own history."><Heist /></Section>
      <div className="wrap"><Link to="/multiverse-saga" className="group block rounded-xl border border-line bg-panel p-8 transition hover:border-gold sm:p-10"><h2 className="text-4xl group-hover:text-gold-light">Next: the Multiverse Saga</h2><p className="mt-2 text-mute">What happens to the branch that nobody repaired.</p></Link></div>
    </>
  );
}
