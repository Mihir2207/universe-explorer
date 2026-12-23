import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, List, Network, SlidersHorizontal } from 'lucide-react';
import { Graph, kindStyle, styleOf } from '../components/Graph';
import { ThreadPath } from '../components/ThreadPath';
import { Chip, PageHead, buttonClass } from '../components/ui';
import { threads } from '../data/threads';
import { projectById } from '../data/projects';
import { characterById } from '../data/characters';
import { entityById } from '../data/entities';
import { allRefs, neighbours, nodeKey, refByKey, type Ref } from '../lib/library';
import { useTitle } from '../lib/hooks';

const about = (r: Ref) => r.kind === 'project' ? projectById.get(r.id)!.synopsis : r.kind === 'character' ? characterById.get(r.id)!.bio : entityById.get(r.id)!.body[0];
const order = ['project', 'character', 'villain', 'stone', 'org', 'event', 'universe'] as const;
const sorted = [...allRefs].sort((a, b) => a.name.localeCompare(b.name));

function Panel({ k, onPick, full }: { k: string; onPick: (k: string) => void; full?: boolean }) {
  const r = refByKey.get(k)!, links = neighbours(k).map((n) => ({ ...n, ref: refByKey.get(n.key)! }));
  return (
    <div className={`rounded-xl border border-line bg-panel p-6 ${full ? '' : 'max-h-[68vh] min-h-[28rem] overflow-y-auto'}`} tabIndex={0} role="region" aria-label={`Connections of ${r.name}`}>
      <p className="text-sm" style={{ color: styleOf(r).color }}>{r.villain ? 'Villain' : { project: 'Title', character: 'Character', stone: 'Infinity Stone', org: 'Organization', event: 'Event', universe: 'Universe' }[r.kind]}</p>
      <h2 className="mt-1 text-3xl">{r.name}</h2>
      <p className="mt-3 text-mute">{about(r)}</p>
      <Link to={r.href} className="mt-3 inline-flex items-center gap-1.5 py-1 font-semibold text-gold-light">Open full page <ArrowRight size={16} /></Link>
      {order.map((g) => {
        const items = links.filter((l) => (l.ref.villain ? 'villain' : l.ref.kind) === g);
        return items.length > 0 && (
          <section key={g} className="mt-7"><h3 className="text-xl">{kindStyle[g].label} <span className="font-sans text-sm font-normal text-mute">{items.length}</span></h3>
            <ul className="mt-2">{items.map((l) => <li key={l.key} className="border-t border-line"><button type="button" onClick={() => onPick(l.key)} className="group w-full py-3 text-left"><span className="font-medium group-hover:text-gold-light">{l.ref.name}</span><span className="mt-0.5 block text-sm text-mute">{l.why}</span></button></li>)}</ul>
          </section>
        );
      })}
    </div>
  );
}

export default function MapPage() {
  useTitle('Connection Map');
  const [params, setParams] = useSearchParams();
  const raw = params.get('node'), node = raw && refByKey.has(raw) ? raw : null;
  const mode = node ? 'focus' : params.get('view') === 'all' ? 'all' : 'threads';
  const thread = threads.find((t) => t.id === params.get('thread')) ?? threads[0];
  const [kinds, setKinds] = useState<Set<string>>(() => new Set(order));
  const [picked, setPicked] = useState<string | null>(null);
  const [asList, setAsList] = useState(false), [filters, setFilters] = useState(false);
  const focusOn = (k: string | null) => { if (k) { setPicked(null); setParams({ node: k }); document.getElementById('map')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  const byKind = useMemo(() => order.map((g) => [g, sorted.filter((r) => (r.villain ? 'villain' : r.kind) === g)] as const), []);
  const side = mode === 'focus' ? node : picked;

  return (
    <>
      <PageHead title="Connection map"><p>Follow a story from start to finish, or pick anything and see what it touches. Every line has a reason behind it.</p></PageHead>
      <div id="map" className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Chip active={mode === 'threads'} onClick={() => setParams({})}>Story threads</Chip>
            <Chip active={mode === 'focus'} onClick={() => focusOn(node ?? 'c:wanda-maximoff')}>One at a time</Chip>
            <Chip active={mode === 'all'} onClick={() => setParams({ view: 'all' })}>Everything</Chip>
          </div>
          <label className="flex w-full flex-col gap-1.5 text-sm text-mute sm:w-80">Jump to
            <select aria-label="Jump to" value={node ?? ''} onChange={(e) => focusOn(e.target.value || null)} className="min-h-11 rounded-md border border-line bg-panel px-3 text-fg"><option value="">Choose a title, character or event</option>{byKind.map(([g, rs]) => <optgroup key={g} label={kindStyle[g].label}>{rs.map((r) => <option key={nodeKey(r)} value={nodeKey(r)}>{r.name}</option>)}</optgroup>)}</select>
          </label>
        </div>

        {mode === 'threads' ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-[18rem_1fr] lg:gap-16">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none lg:sticky lg:top-24 lg:h-fit lg:flex-col lg:gap-0">
              {threads.map((t) => <button key={t.id} type="button" aria-pressed={t === thread} onClick={() => setParams({ thread: t.id }, { preventScrollReset: true })} className={`min-h-12 shrink-0 whitespace-nowrap border-b-2 px-4 py-2 text-left font-display text-xl font-bold transition lg:whitespace-normal lg:border-b-0 lg:border-l-2 ${t === thread ? 'text-fg' : 'border-line text-mute hover:text-fg'}`} style={t === thread ? { borderColor: t.color } : undefined}>{t.title}</button>)}
            </div>
            <div><h2 className="text-4xl sm:text-5xl">{thread.title}</h2><p className="mb-10 mt-3 text-lg text-mute">{thread.blurb}</p><ThreadPath thread={thread} onPick={focusOn} /></div>
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <div role="group" aria-label="View as" className="flex rounded-lg border border-line bg-panel p-1">
                {([[false, 'Map', Network], [true, 'List', List]] as const).map(([v, l, Icon]) => <button key={l} type="button" aria-pressed={asList === v} onClick={() => setAsList(v)} className={`flex min-h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition ${asList === v ? 'bg-fg text-ink' : 'text-mute hover:text-fg'}`}><Icon size={16} />{l}</button>)}
              </div>
              <button type="button" aria-expanded={filters} onClick={() => setFilters((f) => !f)} className="flex min-h-11 items-center gap-1.5 rounded-lg border border-line px-3 text-sm text-mute hover:text-fg sm:hidden"><SlidersHorizontal size={16} />Filters{kinds.size < order.length && <span className="rounded-full bg-red px-1.5 text-xs text-white">{order.length - kinds.size}</span>}</button>
            </div>
            <div role="group" aria-label="Show or hide" className={`mt-3 flex-wrap gap-2 ${filters ? 'flex' : 'hidden'} sm:flex`}>
              {order.map((k) => <button key={k} type="button" aria-pressed={kinds.has(k)} onClick={() => setKinds((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; })} className={`flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm transition ${kinds.has(k) ? 'border-line bg-panel' : 'border-transparent text-mute line-through'}`}><span className="size-2.5 rounded-full" style={{ background: kindStyle[k].color, opacity: kinds.has(k) ? 1 : 0.3 }} />{kindStyle[k].label}</button>)}
            </div>
            {asList ? (
              <div className="mt-4">
                {side ? <Panel key={side} k={side} onPick={focusOn} full /> : (
                  <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {byKind.filter(([g]) => kinds.has(g)).map(([g, rs]) => <section key={g}><h2 className="flex items-center gap-2 text-2xl"><span className="size-2.5 rounded-full" style={{ background: kindStyle[g].color }} />{kindStyle[g].label} <span className="font-sans text-sm font-normal text-mute">{rs.length}</span></h2>
                      <ul className="mt-2">{rs.map((r) => <li key={nodeKey(r)} className="border-t border-line"><button type="button" onClick={() => focusOn(nodeKey(r))} className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:text-gold-light"><span>{r.name}</span><span className="text-sm text-mute">{neighbours(nodeKey(r)).length}</span></button></li>)}</ul></section>)}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className={`mt-4 grid gap-4 ${side ? 'lg:grid-cols-[1fr_23rem]' : ''}`}>
                  <Graph kinds={kinds} focus={mode === 'focus'} selected={side} onSelect={mode === 'focus' ? focusOn : setPicked} />
                  {side && <div><Panel key={side} k={side} onPick={focusOn} />{mode === 'all' && <button type="button" onClick={() => focusOn(side)} className={`${buttonClass.ghost} mt-3 w-full`}>Show only its connections</button>}</div>}
                </div>
                <p className="mt-4 text-sm text-mute">Drag to move. Pinch, or hold Ctrl or ⌘ while scrolling, to zoom. Use the full-screen button for more room. Select any circle to read why it is connected.</p>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
