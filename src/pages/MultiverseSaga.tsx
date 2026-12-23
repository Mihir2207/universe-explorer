import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RefRow, Reveal, Section, buttonClass } from '../components/ui';
import { Hero, SectionBar, StrandsArt } from '../components/Page';
import { projects } from '../data/projects';
import { PhaseStrip } from '../components/PhaseStrip';
import { BranchDiagram, IncursionDiagram, QuantumDiagram, SacredDiagram, TreeDiagram, VariantDiagram } from '../components/Diagrams';
import { useTitle } from '../lib/hooks';

const ideas: { t: string; p: string[]; see: string[]; d: ReactNode }[] = [
  { t: 'The Sacred Timeline', d: <SacredDiagram />, see: ['loki-season-1', 'tva', 'he-who-remains'], p: ['Long ago, versions of one scientist from different universes went to war. The winner ended it by allowing only those timelines that led to himself, and founded the Time Variance Authority to remove the rest.', 'So the timeline everyone thought was natural had been trimmed for ages, like a hedge.'] },
  { t: 'Branches and nexus events', d: <BranchDiagram />, see: ['avengers-endgame', 'nexus-event'], p: ['When something happens that was not meant to, time splits. Both versions carry on. The TVA calls that moment a nexus event.', 'This is also why the Avengers could not simply undo the Snap by changing the past. They would only have created another world.'] },
  { t: 'Variants', d: <VariantDiagram />, see: ['sylvie', 'loki', 'kang'], p: ['A variant is another version of the same person. They may look the same, or be a different gender, or an alligator.', 'Sharing a face does not mean being the same person, either. Johnny Storm and Steve Rogers were both played by Chris Evans and have nothing to do with each other.'] },
  { t: 'Incursions', d: <IncursionDiagram />, see: ['doctor-strange-in-the-multiverse-of-madness', 'incursions'], p: ['Every visit to another universe leaves a footprint. When it grows too large, the two are pulled together and collide, and one or both are destroyed.', 'It is the most important idea to understand before Doomsday, whose premise mentions a collapsing multiverse.'] },
  { t: 'The Quantum Realm', d: <QuantumDiagram />, see: ['ant-man-quantumania', 'quantum-realm'], p: ['Shrink far enough and you reach a place beneath ordinary space where time runs differently. It made the time heist possible.', 'It is also where a dangerous version of Kang had been locked away.'] },
  { t: 'Loki’s tree', d: <TreeDiagram />, see: ['loki-season-2', 'loki'], p: ['With no one pruning, there were soon too many branches for the TVA’s machine, which was designed to fail and protect only one.', 'Loki destroyed it and took its place. Every timeline now depends on him staying there.'] },
];

export default function MultiverseSaga() {
  useTitle('The Multiverse Saga');
  return (
    <>
      <Hero kicker="2021 – 2027 · Phases 4 to 6" title={<>The Multiverse<br />Saga</>} art={<StrandsArt palette="battle" x={0.74} y={0.42} />} tint="rgb(124 77 255/0.25)"
        stats={[[projects.filter((p) => p.saga === 'multiverse').length, 'films and series'], [6, 'ideas to know'], [3, 'phases'], ['2027', 'ends with Secret Wars']]}
        actions={<><a href="#ideas" className={buttonClass.primary}>Start with the six ideas</a><Link to="/secret-wars" className={buttonClass.gold}>The road to Secret Wars</Link></>}>
        <p>It has a reputation for being confusing. It rests on six ideas, and each fits in a picture.</p>
      </Hero>
      <div className="mt-10"><SectionBar inWrap={false} items={[['ideas', 'Six ideas'], ['strange', 'Strange'], ['kang', 'Kang'], ['fantastic-four', 'Fantastic Four'], ['phases', 'Three phases']]} /></div>
      <div id="ideas" className="wrap scroll-mt-32">
        {ideas.map((x, i) => (
          <Reveal key={x.t} className="grid items-center gap-8 border-b border-line py-12 last:border-0 md:grid-cols-2 md:gap-16">
            <div className={i % 2 ? 'md:order-2' : ''}><h2 className="text-4xl sm:text-5xl">{x.t}</h2>{x.p.map((t) => <p key={t} className="mt-4 text-lg text-fg/85">{t}</p>)}<RefRow ids={x.see} /></div>
            <div className="rounded-xl border border-line bg-panel p-5">{x.d}</div>
          </Reveal>
        ))}
      </div>
      <Section id="strange" title="How Strange kept opening doors" intro="One person is involved in most of the accidents. None of them was meant as harm.">
        <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {[['2024', 'He helps a friend', 'A spell to make the world forget Peter Parker goes wrong, and people from other universes arrive. Closing the breach costs Peter everyone he knows.', ['spider-man-no-way-home', 'memory-spell']], ['2024', 'He sees the damage', 'On Earth-838 he learns that another Strange destroyed a universe by crossing into it. A second variant sits alone in the ruins of his.', ['doctor-strange-in-the-multiverse-of-madness', 'earth-838']], ['Afterwards', 'He is told it is his turn', 'Clea says that he has caused an incursion and asks for his help to fix it. No film has shown what happened next.', ['stephen-strange', 'incursions']]].map(([y, t, p, s]) => <li key={t as string} className="bg-panel p-6"><p className="text-gold-light">{y}</p><h3 className="mt-1 text-2xl">{t}</h3><p className="mt-3 text-mute">{p}</p><RefRow ids={s as string[]} /></li>)}
        </ol>
      </Section>
      <Section id="kang" title="What about Kang?" intro="This is where the plan changed, so it helps to separate what was shown from what was not.">
        <div className="grid gap-10 md:grid-cols-2">
          <div><h3 className="text-2xl">Shown on screen</h3><ul className="mt-3 list-disc space-y-2.5 pl-5 marker:text-gold"><li>He Who Remains, a variant of Kang, was killed by Sylvie.</li><li>A conquering variant was defeated in the Quantum Realm in 2026. His body was not seen.</li><li>Victor Timely, a variant from 1893, helped Loki.</li><li>A Council of Kangs gathered, alarmed by what the Avengers were doing.</li><li>The TVA is monitoring the variants.</li></ul></div>
          <div><h3 className="text-2xl">Never resolved</h3><ul className="mt-3 list-disc space-y-2.5 pl-5 marker:text-red"><li>What the Council intended to do.</li><li>Whether the exiled Kang survived.</li><li>Why he claimed to have killed many Avengers.</li></ul><p className="mt-5 text-mute">A film named The Kang Dynasty was announced in 2022. The studio dismissed the actor in December 2023, and the film became Doomsday in July 2024. No Kang has been announced for it.</p></div>
        </div>
      </Section>
      <Section id="fantastic-four" title="Where the Fantastic Four fit">
        <div className="max-w-3xl space-y-4 text-lg text-fg/85"><p>They do not come from the Avengers’ world. On Earth-828 it is the 1960s, they are the only superheroes, and they have already saved the planet from Galactus by refusing to give up their son.</p><p>Two scenes connect them to everyone else. In one, set four years after their film, Doom is in their home with young Franklin. In the other, their ship enters Earth-616 in front of the New Avengers. What happens between those scenes has not been shown.</p></div>
        <RefRow ids={['fantastic-four-first-steps', 'thunderbolts', 'franklin-richards', 'doctor-doom', 'earth-828']} />
      </Section>
      <Section id="phases" title="Three phases">
        <PhaseStrip phase={4} title="Grief and new faces" text="People deal with the Blip. Meanwhile a god escapes, a spell breaks and the walls between universes begin to crack." />
        <PhaseStrip phase={5} title="A change of direction" text="Kang is introduced and set aside. Loki saves the multiverse, the X-Men’s universe opens, and two new teams of Avengers begin." />
        <PhaseStrip phase={6} title="Convergence" text="The Fantastic Four arrive, and Doom begins to appear at the edges of other people’s stories." />
      </Section>
      <div className="wrap flex flex-wrap gap-3"><Link to="/secret-wars" className={buttonClass.primary}>Continue to the road to Secret Wars</Link><Link to="/guide/next" className={buttonClass.ghost}>What’s next</Link></div>
    </>
  );
}
