import { Link } from 'react-router-dom';
import { categories, neighbours, nodeKey, refByKey, search, type Category } from '../lib/library';
import { useFilters, useTitle } from '../lib/hooks';
import { suggestions } from '../components/SearchDialog';
import { Chip, Empty, PageHead } from '../components/ui';

export default function SearchPage() {
  useTitle('Search');
  const { values: f, set } = useFilters({ q: '', in: 'all' });
  const cat = categories.find((c) => c === f.in) as Category | undefined, all = search(f.q, undefined, 400), hits = cat ? all.filter((h) => h.category === cat) : all;
  return (
    <>
      <PageHead title="Search" />
      <div className="wrap">
        <input autoFocus type="search" aria-label="Search everything" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="A name, a title, an event or an idea" className="h-16 w-full rounded-lg border border-line bg-panel px-5 text-xl placeholder:text-mute" />
        {f.q.trim() ? (
          <>
            <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 scrollbar-none"><Chip active={!cat} onClick={() => set({ in: 'all' })}>All ({all.length})</Chip>{categories.map((c) => { const n = all.filter((h) => h.category === c).length; return n > 0 && <Chip key={c} active={c === cat} onClick={() => set({ in: c })}>{c} ({n})</Chip>; })}</div>
            <div className="mt-8">{hits.length ? <ul>{hits.slice(0, 60).map((h) => {
              const key = nodeKey(h), links = refByKey.has(key) && refByKey.get(key)!.name === h.name ? neighbours(key).slice(0, 3) : [];
              return <li key={h.href + h.name} className="grid gap-x-10 gap-y-2 border-t border-line py-6 md:grid-cols-[1.2fr_1fr]"><div><h2 className="text-2xl"><Link to={h.href} className="hover:text-gold-light">{h.name}</Link></h2><p className="text-sm text-gold-light">{h.category}. {h.sub}</p><p className="mt-2 text-fg/85">{h.text}</p></div>{links.length > 0 && <ul className="space-y-2 text-sm text-mute" aria-label="Connections">{links.map((l) => { const r = refByKey.get(l.key)!; return <li key={l.key}><Link to={r.href} className="font-medium text-fg underline decoration-line underline-offset-4 hover:decoration-gold">{r.name}</Link>. {l.why}</li>; })}</ul>}</li>;
            })}</ul> : <Empty>Nothing matches “{f.q}”. Check the spelling or try a broader word.</Empty>}</div>
          </>
        ) : <div className="mt-6 flex flex-wrap gap-2">{suggestions.map((s) => <Chip key={s} onClick={() => set({ q: s })}>{s}</Chip>)}</div>}
      </div>
    </>
  );
}
