import { useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { ordered, projectById } from '../data/projects';
import { characterById } from '../data/characters';
import { orgs, universes } from '../data/entities';
import { battles, faqs, glossary, rosters, starts } from '../data/guide';
import { progress } from '../lib/progress';
import { useTitle } from '../lib/hooks';
import { Portrait, Poster } from '../components/Art';
import { Empty, PageHead, RefLink, RefRow, buttonClass } from '../components/ui';
import type { Entity } from '../data/types';
import NotFound from './NotFound';
import { WhatsNext } from './WhatsNext';
import { Hero } from '../components/Page';
import { BattleworldField } from '../components/BattleworldField';

function Start() {
  const [done, setDone] = useState<string | null>(null);
  return <div className="space-y-14">{starts.map((s) => (
    <section key={s.title} className="border-t border-line pt-8 first:border-0 first:pt-0">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-4xl">{s.title}</h2><p className="mt-2 text-mute">{s.time}. {s.who}</p></div><button type="button" onClick={() => { progress.save(s.ids); setDone(s.title); }} className={buttonClass.ghost}>{done === s.title ? 'Saved to your watchlist' : 'Save this list'}</button></div>
      <ol className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">{s.ids.map((id, i) => <li key={id}><Link to={`/title/${id}`} aria-label={`${i + 1}. ${projectById.get(id)!.title}`} className="block overflow-hidden rounded-md border border-line transition hover:border-gold"><Poster project={projectById.get(id)!} /></Link></li>)}</ol>
      <p className="mt-4">{s.note}</p>
    </section>))}</div>;
}
function Glossary() {
  return <dl className="grid gap-x-12 md:grid-cols-2">{glossary.map((g) => <div key={g.id} id={g.id} className="border-t border-line py-5 target:bg-raised"><dt className="font-display text-2xl font-bold">{g.term}</dt><dd className="mt-1.5 text-fg/85">{g.def}<RefRow ids={g.see} /></dd></div>)}</dl>;
}
function Database({ field, hint }: { field: 'credits' | 'eggs'; hint: string }) {
  const [q, setQ] = useState('');
  const rows = ordered.release.filter((p) => !p.upcoming && `${p.title} ${p[field].join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <label className="flex max-w-md flex-col gap-1.5 text-sm text-mute">{hint}<input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-11 rounded-md border border-line bg-panel px-3 text-fg" /></label>
      <p aria-live="polite" className="my-5 text-sm text-mute">{rows.length} titles</p>
      {rows.length ? <ul>{rows.map((p) => <li key={p.id} className="grid gap-x-10 gap-y-2 border-t border-line py-5 md:grid-cols-[18rem_1fr]"><div><RefLink id={p.id} /><p className="text-sm text-mute">{p.release.slice(0, 4)}</p></div><ul className="space-y-2 text-fg/85">{p[field].map((c) => <li key={c}>{c}</li>)}</ul></li>)}</ul> : <Empty onReset={() => setQ('')}>Nothing matches “{q}”.</Empty>}
    </>
  );
}
function Battles() {
  return <ol>{battles.map((b) => <li key={b.name} className="grid gap-x-10 gap-y-3 border-t border-line py-7 md:grid-cols-[9rem_1fr_1fr]"><p className="text-gold-light">{b.year}</p><div><h2 className="text-3xl">{b.name}</h2><p className="mt-1 text-mute">{b.sides}</p><p className="mt-2 text-sm"><RefLink id={b.project} /></p></div><div><p className="font-medium">{b.result}</p><p className="mt-1.5 text-mute">{b.weight}</p></div></li>)}</ol>;
}
function Teams() {
  return <ol className="space-y-12">{rosters.map((r) => <li key={r.name} className="border-t border-line pt-7"><div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-4xl">{r.name}</h2><p className="text-gold-light">{r.year}</p></div><p className="mt-2 max-w-2xl text-mute">{r.note} <RefLink id={r.project} /></p>
    <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">{r.members.map((m) => { const c = characterById.get(m)!; return <li key={m}><Link to={`/character/${m}`} className="group block"><div className="overflow-hidden rounded-md border border-line group-hover:border-gold"><Portrait character={c} /></div><p className="mt-2 text-sm font-medium">{c.name}</p></Link></li>; })}</ul></li>)}</ol>;
}
const Entities = ({ items }: { items: Entity[] }) => <ul className="grid gap-4 md:grid-cols-2">{items.map((e) => <li key={e.id} className="relative rounded-xl border border-line bg-panel p-6 transition hover:border-gold" style={e.color ? { boxShadow: `inset 0 3px 0 ${e.color}` } : undefined}><h2 className="text-3xl"><Link to={`/codex/${e.id}`} className="after:absolute after:inset-0">{e.name}</Link></h2><p className="mt-1 font-medium text-gold-light">{e.tagline}</p>{e.body.map((b) => <p key={b} className="mt-3 text-mute">{b}</p>)}</li>)}</ul>;
const Faq = () => <div className="max-w-3xl">{faqs.map((f) => <details key={f.q} className="group border-t border-line"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-2xl font-bold [&::-webkit-details-marker]:hidden">{f.q}<span aria-hidden className="text-red-text transition group-open:rotate-45">+</span></summary><div className="pb-6 text-lg text-fg/85">{f.a}<RefRow ids={f.see} /></div></details>)}</div>;

const sections: Record<string, [label: string, title: string, intro: string, body: () => React.ReactNode]> = {
  start: ['Where to start', 'Where should I start?', 'Four ways in, depending on how much time you have.', () => <Start />],
  glossary: ['Glossary', 'Glossary', 'The words that films use without stopping to explain.', () => <Glossary />],
  credits: ['Post-credit scenes', 'After the credits', 'Every scene you may have missed by leaving early.', () => <Database field="credits" hint="Find a scene, character or title" />],
  'easter-eggs': ['Easter eggs', 'Easter eggs', 'Small details, and what they point to.', () => <Database field="eggs" hint="Find a detail or title" />],
  battles: ['Battles', 'Major battles', 'Who fought, who won and why it mattered later.', () => <Battles />],
  avengers: ['Avengers teams', 'Every Avengers team', 'How the team began, broke up and became two.', () => <Teams />],
  organizations: ['Organizations', 'Organizations', 'Agencies, armies and secret societies.', () => <Entities items={orgs} />],
  universes: ['Universes', 'Alternate universes', 'The worlds that matter, and what makes each different.', () => <Entities items={universes} />],
  next: ['What’s next', 'What’s next', 'Avengers: Secret Wars, and what Marvel has announced after it.', () => <WhatsNext />],
  faq: ['Questions', 'Frequent questions', 'Short answers to what people ask most.', () => <Faq />],
};
export default function Guide() {
  const { section = '' } = useParams(), s = Object.hasOwn(sections, section) ? sections[section] : undefined;
  useTitle(s?.[1] ?? 'Not found');
  if (!s) return <NotFound />;
  return (
    <>
      {section === 'next'
        ? <Hero kicker="After Avengers: Doomsday" title={s[1]} art={<BattleworldField focus={{ x: 0.76, y: 0.45 }} />} tint="rgb(124 77 255/0.25)"><p>{s[2]}</p></Hero>
        : <PageHead title={s[1]}><p>{s[2]}</p></PageHead>}
      {section === 'next' && <div className="h-10" />}
      <div className="wrap"><nav aria-label="Guides" className="-mx-5 mb-12 flex gap-1 overflow-x-auto px-5 scrollbar-none">{Object.entries(sections).map(([k, [l]]) => <NavLink key={k} to={`/guide/${k}`} className={({ isActive }) => `min-h-11 shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${isActive ? 'border-red text-fg' : 'border-line text-mute hover:text-fg'}`}>{l}</NavLink>)}</nav>{s[3]()}</div>
    </>
  );
}
