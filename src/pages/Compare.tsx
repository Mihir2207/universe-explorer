import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight, Shuffle } from 'lucide-react';
import { characters, characterById } from '../data/characters';
import type { Character } from '../data/types';
import { appearances, neighbours, refByKey } from '../lib/library';
import { useFilters, useTitle } from '../lib/hooks';
import { Portrait } from '../components/Art';
import { PageHead, ProjectCard, RefLink, Section, Select, buttonClass, projectGrid } from '../components/ui';
import { relStyle } from '../components/RelationDiagram';

// Several people share a name (three Peter Parkers, two Cyclopes), so the alias is part of each label.
const options: [string, string][] = [...characters].sort((a, b) => a.name.localeCompare(b.name) || a.alias.localeCompare(b.alias)).map((c) => [c.id, `${c.name} (${c.alias})`]);

/** Shortest chain of written links between two characters on the connection map. */
export function chain(from: string, to: string): { key: string; why: string }[] | null {
  const start = `c:${from}`, goal = `c:${to}`, back = new Map<string, { prev: string; why: string }>([[start, { prev: '', why: '' }]]);
  const queue = [start];
  while (queue.length) {
    const k = queue.shift()!;
    if (k === goal) break;
    for (const n of neighbours(k)) if (!back.has(n.key)) { back.set(n.key, { prev: k, why: n.why }); queue.push(n.key); }
  }
  if (!back.has(goal)) return null;
  const path: { key: string; why: string }[] = [];
  for (let k = goal; k !== start; k = back.get(k)!.prev) path.unshift({ key: k, why: back.get(k)!.why });
  return [{ key: start, why: '' }, ...path];
}

function Side({ c }: { c: Character }) {
  return (
    <div className="min-w-0">
      <div className="mx-auto w-40 overflow-hidden rounded-lg border border-line sm:w-52"><Portrait character={c} /></div>
      <h2 className="mt-5 text-center text-4xl"><Link to={`/character/${c.id}`} className="hover:text-gold-light">{c.name}</Link></h2>
      <p className="mt-1 text-center font-display text-xl font-semibold text-gold-light">{c.alias}</p>
    </div>
  );
}

export default function Compare() {
  useTitle('Compare characters');
  const { values: f, set } = useFilters({ a: 'steve-rogers', b: 'doctor-doom' });
  const a = characterById.get(f.a) ?? characterById.get('steve-rogers')!, b = characterById.get(f.b) ?? characterById.get('doctor-doom')!;
  const same = a.id === b.id;
  const together = same ? [] : appearances(a).filter((p) => appearances(b).some((q) => q.id === p.id));
  const direct = [...a.relations.filter((r) => r.id === b.id).map((r) => ({ from: a, ...r })), ...b.relations.filter((r) => r.id === a.id).map((r) => ({ from: b, ...r }))];
  const path = same ? null : chain(a.id, b.id);
  const random = () => { const pick = () => characters[Math.floor(Math.random() * characters.length)].id; let x = pick(), y = pick(); while (y === x) y = pick(); set({ a: x, b: y }); };
  const rows: [string, (c: Character) => React.ReactNode][] = [
    ['Played by', (c) => c.actor], ['Home universe', (c) => c.universe], ['First seen in', (c) => <RefLink id={c.first} />],
    ['Titles on this site', (c) => appearances(c).length], ['Powers and abilities', (c) => <ul className="space-y-1">{c.powers.map((x) => <li key={x}>{x}</li>)}</ul>],
    ['Where they are now', (c) => c.status],
  ];
  return (
    <>
      <PageHead title="Compare"><p>Pick any two characters to see them side by side, the titles they share, and how the connection map links them.</p></PageHead>
      <div className="wrap">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <Select label="First character" value={a.id} onChange={(v) => set({ a: v })} options={options} />
          <button type="button" onClick={() => set({ a: b.id, b: a.id })} className={`${buttonClass.ghost} justify-self-center`} aria-label="Swap the two characters"><ArrowLeftRight size={18} /></button>
          <Select label="Second character" value={b.id} onChange={(v) => set({ b: v })} options={options} />
        </div>
        <button type="button" onClick={random} className={`${buttonClass.ghost} mt-4`}><Shuffle size={18} />Surprise me</button>

        <div className="mt-12 grid grid-cols-2 gap-6 sm:gap-12"><Side c={a} /><Side c={b} /></div>
        <dl className="mt-10 border-t border-line">
          {rows.map(([label, get]) => (
            <div key={label} className="border-b border-line py-5"><dt className="mb-2 text-center text-sm text-mute">{label}</dt>
              <dd className="grid grid-cols-2 gap-6 text-sm sm:gap-12 sm:text-base"><div>{get(a)}</div><div>{get(b)}</div></dd></div>
          ))}
        </dl>
      </div>

      {!same && <>
        <Section title="Between them">
          {direct.length ? <ul className="space-y-4">{direct.map((r, i) => <li key={i} className="rounded-lg border border-line bg-panel p-5"><span className="text-sm font-semibold" style={{ color: relStyle[r.kind].color }}>{relStyle[r.kind].label}</span><p className="mt-1">{r.why}</p><p className="mt-1 text-sm text-mute">From {r.from.name}’s page</p></li>)}</ul>
            : <p className="text-mute">This site records no direct relationship between them.</p>}
          {path && path.length > 2 && <>
            <h3 className="mb-4 mt-10 text-2xl">How the map connects them, in {path.length - 1} steps</h3>
            <ol className="border-l border-line">{path.map((s, i) => { const r = refByKey.get(s.key)!; return <li key={s.key} className="relative pb-5 pl-7 last:pb-0"><span aria-hidden className="absolute -left-[4.5px] top-2 size-2 rounded-full bg-red" /><Link to={r.href} className="font-display text-xl font-bold hover:text-gold-light">{r.name}</Link>{i > 0 && <p className="text-sm text-mute">{s.why}</p>}</li>; })}</ol>
          </>}
          {!path && <p className="mt-6 text-mute">The connection map has no chain of links between them.</p>}
          <Link to={`/map?node=c:${a.id}`} className={`${buttonClass.ghost} mt-8`}>Open {a.name} on the map <ArrowRight size={16} /></Link>
        </Section>
        <Section title={together.length ? `Seen together in ${together.length} ${together.length === 1 ? 'title' : 'titles'}` : 'Never in the same title'}>
          {together.length ? <div className={projectGrid}>{together.map((p) => <ProjectCard key={p.id} project={p} />)}</div> : <p className="text-mute">According to the cast lists on this site, they have not appeared in the same film or series.</p>}
        </Section>
      </>}
    </>
  );
}
