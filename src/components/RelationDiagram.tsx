import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Character } from '../data/types';
import { characterById } from '../data/characters';

export const relStyle = {
  ally: { label: 'Ally', color: '#8cc8ff' }, family: { label: 'Family', color: '#ecd08a' }, love: { label: 'Love', color: '#ff7ea8' },
  mentor: { label: 'Mentor', color: '#7fd8a4' }, rival: { label: 'Rival', color: '#ff5a5e' },
} as const;

export function RelationDiagram({ character: c }: { character: Character }) {
  const [hot, setHot] = useState<string | null>(null), go = useNavigate();
  // include links other characters declare towards this one, so the diagram is symmetrical
  const seen = new Set(c.relations.map((r) => r.id));
  const incoming = [...characterById.values()].flatMap((o) => o.relations.filter((r) => r.id === c.id && !seen.has(o.id)).map((r) => ({ id: o.id, kind: r.kind, why: r.why, from: o.name })));
  const rel = [...c.relations.map((r) => ({ ...r, from: c.name })), ...incoming].slice(0, 12);
  if (!rel.length) return <p className="text-mute">No close ties to other characters on this site so far.</p>;
  const W = 720, H = 480, cx = W / 2, cy = H / 2;
  const active = rel.find((r) => r.id === hot);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="hidden w-full sm:block" role="group" aria-label={`Relationships of ${c.name}`}>
        {rel.map((r, i) => {
          const a = (i / rel.length) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * 265, y = cy + Math.sin(a) * 185, o = characterById.get(r.id)!, st = relStyle[r.kind], on = hot === r.id;
          const mx = (cx + x) / 2 + Math.sin(a) * 22, my = (cy + y) / 2 - Math.cos(a) * 22, words = o.name.length > 12 && o.name.includes(' ') ? [o.name.slice(0, o.name.lastIndexOf(' ')), o.name.slice(o.name.lastIndexOf(' ') + 1)] : [o.name];
          return (
            <g key={r.id} opacity={hot && !on ? 0.35 : 1} className="transition-opacity">
              <path d={`M${cx} ${cy}Q${mx} ${my} ${x} ${y}`} fill="none" stroke={st.color} strokeWidth={on ? 2.5 : 1.4} className={on ? 'dash' : ''} />
              <g role="link" tabIndex={0} aria-label={`${o.name}, ${st.label}. ${r.why}`} className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-white" onMouseEnter={() => setHot(r.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(r.id)} onBlur={() => setHot(null)} onClick={() => go(`/character/${r.id}`)} onKeyDown={(e) => { if (e.key === 'Enter') go(`/character/${r.id}`); }}>
                <circle cx={x} cy={y} r="43" fill="#111318" stroke={st.color} strokeWidth={on ? 3 : 1.5} />
                {words.map((w, n) => <text key={n} x={x} y={y + 4.5 + (n - (words.length - 1) / 2) * 14} textAnchor="middle" fill="#f4f2ee" fontSize="12.5" fontWeight="600">{w}</text>)}
              </g>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="58" fill="#e62429" />
        <text x={cx} y={cy + 5} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">{c.name.length > 14 && !/^(He|The)\b/.test(c.name) ? c.name.split(' ')[0] : c.name}</text>
      </svg>
      <p className="hidden min-h-12 text-center text-mute sm:block" aria-live="polite">{active ? <><strong className="text-fg">{characterById.get(active.id)!.name}</strong> ({relStyle[active.kind].label.toLowerCase()}). {active.why}</> : 'Point at a name to see the relationship, or select it to open that character.'}</p>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-mute max-sm:justify-start">{Object.entries(relStyle).map(([k, s]) => <li key={k} className="flex items-center gap-2"><span className="h-0.5 w-5" style={{ background: s.color }} />{s.label}</li>)}</ul>
    </div>
  );
}
