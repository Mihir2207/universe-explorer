import { useMemo } from 'react';
import { ordered } from '../data/projects';
import { useFilters, useTitle } from '../lib/hooks';
import { useProgress } from '../lib/progress';
import { Chip, Empty, PageHead, ProjectCard, Select, projectGrid } from '../components/ui';

const defaults = { type: 'all', phase: 'all', seen: 'all', q: '', sort: 'new' };
const types: [string, string][] = [['all', 'Everything'], ['movie', 'Films'], ['series', 'Series'], ['special', 'Specials'], ['animated', 'Animated']];

export default function Titles() {
  useTitle('Movies & Series');
  const { values: f, set, reset } = useFilters(defaults);
  const { watched } = useProgress();
  const list = useMemo(() => {
    const q = f.q.toLowerCase();
    const l = ordered.release.filter((p) =>
      (f.type === 'all' || (f.type === 'animated' ? p.animated : p.type === f.type)) && (f.phase === 'all' || String(p.phase) === f.phase) &&
      (f.seen === 'all' || watched.includes(p.id) === (f.seen === 'yes')) && p.title.toLowerCase().includes(q));
    return f.sort === 'new' ? l.reverse() : f.sort === 'az' ? l.sort((a, b) => a.title.localeCompare(b.title)) : l;
  }, [f.type, f.phase, f.seen, f.q, f.sort, watched]);
  return (
    <>
      <PageHead title="Movies & series"><p>Every film, series and special, each with its full story, what it connects to and what to remember from it. These pages contain spoilers.</p></PageHead>
      <div className="wrap">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none">{types.map(([v, l]) => <Chip key={v} active={f.type === v} onClick={() => set({ type: v })}>{l}</Chip>)}</div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-sm text-mute">Filter by name<input type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} className="min-h-11 min-w-0 rounded-md border border-line bg-panel px-3 text-fg" /></label>
          <Select label="Phase" value={f.phase} onChange={(phase) => set({ phase })} options={[['all', 'All phases'], ...[1, 2, 3, 4, 5, 6, 7].map((n): [string, string] => [String(n), `Phase ${n}`]), ['null', 'Outside the phases']]} />
          <Select label="Your progress" value={f.seen} onChange={(seen) => set({ seen })} options={[['all', 'All'], ['no', 'Not watched'], ['yes', 'Watched']]} />
          <Select label="Sort" value={f.sort} onChange={(sort) => set({ sort })} options={[['new', 'Newest first'], ['old', 'Oldest first'], ['az', 'A to Z']]} />
        </div>
        <p aria-live="polite" className="my-7 text-sm text-mute">{list.length} titles</p>
        {list.length ? <div className={projectGrid}>{list.map((p) => <ProjectCard key={p.id} project={p} />)}</div> : <Empty onReset={reset}>Nothing matches these filters.</Empty>}
      </div>
    </>
  );
}
