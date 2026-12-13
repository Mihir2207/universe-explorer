import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { search } from '../lib/library';

export const suggestions = ['Infinity Stones', 'Doctor Doom', 'incursion', 'Wanda', 'TVA', 'Battle of New York', 'Earth-828'];

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), go = useNavigate();
  const [q, setQ] = useState(''), [at, setAt] = useState(0);
  const hits = useMemo(() => search(q, undefined, 8), [q]);
  useEffect(() => { if (open) { setQ(''); setAt(0); ref.current?.showModal(); } else ref.current?.close(); }, [open]);
  const visit = (href: string) => { onClose(); go(href); };
  const all = `/search?q=${encodeURIComponent(q)}`;
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label="Search" className="mx-auto mt-[10vh] w-[min(42rem,94vw)] overflow-hidden rounded-xl border border-line bg-panel p-0 text-fg shadow-2xl backdrop:bg-ink/80 backdrop:backdrop-blur-sm">
      <form onSubmit={(e) => { e.preventDefault(); if (hits[at]) visit(hits[at].href); }}>
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={20} className="shrink-0 text-mute" aria-hidden />
          <input autoFocus role="combobox" aria-expanded={hits.length > 0} aria-controls="hits" aria-activedescendant={hits[at] ? `hit-${at}` : undefined} aria-label="Search characters, titles, events and concepts" value={q} placeholder="Search characters, titles, events, concepts"
            onChange={(e) => { setQ(e.target.value); setAt(0); }}
            onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(i + 1, hits.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)); } }}
            className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-mute" />
        </div>
      </form>
      {q.trim() ? (
        <>
          <ul id="hits" role="listbox" aria-label="Results" className="max-h-[55vh] overflow-y-auto p-2">
            {hits.map((h, i) => (
              <li key={h.href + h.name} id={`hit-${i}`} role="option" aria-selected={i === at} onMouseMove={() => setAt(i)} onClick={() => visit(h.href)} className={`cursor-pointer rounded-lg px-4 py-3 ${i === at ? 'bg-raised' : ''}`}>
                <div className="flex items-baseline justify-between gap-4"><span className="font-semibold">{h.name}</span><span className="shrink-0 text-sm text-mute">{h.sub}</span></div>
                <p className="mt-0.5 line-clamp-1 text-sm text-mute">{h.text}</p>
              </li>
            ))}
          </ul>
          {hits.length ? <button type="button" onClick={() => visit(all)} className="w-full border-t border-line px-6 py-3.5 text-left text-sm font-medium hover:bg-raised">See all results for “{q}”</button> : <p className="px-6 pb-8 pt-4 text-mute">Nothing matches “{q}”. Try a name, a title or a term like “variant”.</p>}
        </>
      ) : (
        <div className="p-5"><p className="text-sm text-mute">Try one of these</p><div className="mt-3 flex flex-wrap gap-2">{suggestions.map((s) => <button key={s} type="button" onClick={() => setQ(s)} className="min-h-10 rounded-md border border-line px-3 text-sm hover:border-gold">{s}</button>)}</div></div>
      )}
    </dialog>
  );
}
