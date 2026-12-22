import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { characters } from '../data/characters';
import { useFilters, useTitle } from '../lib/hooks';
import { CharacterCard, Chip, Empty, PageHead, buttonClass, characterGrid } from '../components/ui';

const groups = ['Avengers', 'New Avengers', 'Cosmic', 'Mystic', 'Multiverse', 'Mutants', 'Wakanda & Talokan', 'Street', 'Allies', 'Villains'];
export default function Characters() {
  useTitle('Characters');
  const { values: f, set, reset } = useFilters({ group: 'all', q: '' });
  const list = useMemo(() => characters.filter((c) => (f.group === 'all' || c.group === f.group) && `${c.name} ${c.alias} ${c.actor}`.toLowerCase().includes(f.q.toLowerCase())), [f.group, f.q]);
  return (
    <>
      <PageHead title="Characters" aside={<Link to="/compare" className={buttonClass.ghost}>Compare two characters</Link>}><p>{characters.length} people, gods, machines and one tree. Each page covers where they come from, how they change and where they are now.</p></PageHead>
      <div className="wrap">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex w-full flex-col gap-1.5 text-sm text-mute sm:w-72">Find by name or actor<input type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} className="min-h-11 rounded-md border border-line bg-panel px-3 text-fg" /></label>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none md:flex-wrap"><Chip active={f.group === 'all'} onClick={() => set({ group: 'all' })}>All</Chip>{groups.map((g) => <Chip key={g} active={f.group === g} onClick={() => set({ group: g })}>{g}</Chip>)}</div>
        </div>
        <p aria-live="polite" className="my-6 text-sm text-mute">{list.length} characters</p>
        {list.length ? <div className={characterGrid}>{list.map((c) => <CharacterCard key={c.id} character={c} />)}</div> : <Empty onReset={reset}>No character matches.</Empty>}
      </div>
    </>
  );
}
