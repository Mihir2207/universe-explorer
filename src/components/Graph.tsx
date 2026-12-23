import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';
import { Expand, Maximize, Minus, Plus, Shrink } from 'lucide-react';
import { edges, neighbours, refByKey, type Edge, type Kind, type Ref } from '../lib/library';

export const kindStyle: Record<Kind | 'villain', { label: string; color: string }> = {
  project: { label: 'Films and series', color: '#e62429' }, character: { label: 'Characters', color: '#f4f2ee' }, villain: { label: 'Villains', color: '#b46bff' },
  stone: { label: 'Infinity Stones', color: '#f5c542' }, org: { label: 'Organizations', color: '#4aa8ff' }, event: { label: 'Events', color: '#ff9d3c' }, universe: { label: 'Universes', color: '#3fcf8e' },
};
export const styleOf = (r: Ref) => kindStyle[r.villain ? 'villain' : r.kind];

interface Node extends SimulationNodeDatum { key: string; ref: Ref; r: number; x: number; y: number }

/** Lays out the nodes once, synchronously, so the picture is stable and costs nothing while idle. */
function layout(keys: string[], links: Edge[], center?: string, narrow = false): Map<string, Node> {
  const deg = new Map<string, number>();
  for (const l of links) { deg.set(l.source, (deg.get(l.source) ?? 0) + 1); deg.set(l.target, (deg.get(l.target) ?? 0) + 1); }
  const nodes = keys.map((key, i): Node => {
    const a = i * 2.39996, d = 24 * Math.sqrt(i + 1);
    const node: Node = { key, ref: refByKey.get(key)!, r: key === center ? (narrow ? 34 : 30) : center ? (narrow ? 19 : 15) : (6 + Math.sqrt(deg.get(key) ?? 1) * 2.1) * (narrow ? 1.25 : 1), x: Math.cos(a) * d, y: Math.sin(a) * d };
    if (key === center) { node.fx = 0; node.fy = 0; }
    return node;
  });
  forceSimulation(nodes)
    .force('link', forceLink<Node, { source: string; target: string }>(links.map((l) => ({ source: l.source, target: l.target }))).id((n) => n.key).distance(center ? (narrow ? 190 : 165) : 62).strength(center ? 0.5 : 0.11))
    .force('charge', forceManyBody().strength(center ? -900 : -210))
    .force('collide', forceCollide<Node>((n) => n.r + (center ? 34 : 9)))
    .force('x', forceX(0).strength(narrow ? (center ? 0.3 : 0.14) : center ? 0.03 : 0.05)).force('y', forceY(0).strength(narrow ? 0.02 : center ? 0.07 : 0.08))
    .force('center', center ? null : forceCenter(0, 0))
    .stop().tick(center ? 260 : 200);
  return new Map(nodes.map((n) => [n.key, n]));
}

export function Graph({ kinds, selected, focus, onSelect }: { kinds: Set<string>; selected: string | null; focus: boolean; onSelect: (key: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 900, h: 640 }), [view, setView] = useState({ x: 0, y: 0, k: 1 }), [hover, setHover] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const was = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    addEventListener('keydown', on);
    return () => { document.body.style.overflow = was; removeEventListener('keydown', on); };
  }, [full]);
  const narrow = size.w < 560;
  const drag = useRef({ on: false, moved: false, pointers: new Map<number, { x: number; y: number }>() });

  const { nodes, links } = useMemo(() => {
    const shown = (k: string) => { const r = refByKey.get(k)!; return kinds.has(r.villain ? 'villain' : r.kind); };
    let keys: string[];
    if (focus && selected) keys = [selected, ...neighbours(selected).map((n) => n.key).filter(shown)];
    else keys = [...refByKey.keys()].filter(shown);
    const set = new Set(keys);
    const links = edges.filter((e) => set.has(e.source) && set.has(e.target));
    return { nodes: layout(keys, links, focus ? selected ?? undefined : undefined, narrow), links };
    // in full view a selection only highlights, so it must not trigger a new layout
  }, [kinds, focus, focus ? selected : null, narrow]); // eslint-disable-line

  const fit = useCallback(() => {
    const ns = [...nodes.values()];
    if (!ns.length) return;
    const xs = ns.map((n) => n.x), ys = ns.map((n) => n.y), pad = focus ? 80 : 40;
    const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    const k = Math.min(size.w / (x1 - x0), size.h / (y1 - y0), 1.5);
    setView({ k, x: size.w / 2 - ((x0 + x1) / 2) * k, y: size.h / 2 - ((y0 + y1) / 2) * k });
  }, [nodes, size, focus]);
  useEffect(fit, [fit]);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height })); ro.observe(box.current!); return () => ro.disconnect(); }, []);

  const zoom = useCallback((f: number, px?: number, py?: number) => setView((v) => {
    const k = Math.min(4, Math.max(0.12, v.k * f)), r = k / v.k, cx = px ?? size.w / 2, cy = py ?? size.h / 2;
    return { k, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r };
  }), [size]);
  useEffect(() => {
    const el = box.current!;
    // wheel zooms only with a modifier (which is also what a trackpad pinch sends), so the page can still scroll
    const on = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const b = el.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.006), e.clientX - b.left, e.clientY - b.top); };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, [zoom]);

  const hot = hover ?? selected;
  const near = useMemo(() => new Set(hot ? [hot, ...neighbours(hot).map((n) => n.key)] : []), [hot]);
  const btn = 'grid size-11 place-items-center rounded-md border border-line bg-panel/90 hover:border-mute';
  const list = [...nodes.values()];
  // In the full view, name the best-connected nodes first and skip any label that would cover another.
  const hubs = new Set<string>(), placed: { x: number; y: number; w: number }[] = [];
  if (!focus) for (const n of [...list].sort((a, b) => b.r - a.r).slice(0, 60)) {
    const x = n.x * view.k, y = n.y * view.k, w = Math.min(n.ref.name.length, 30) * 7.2 + 12;
    if (hubs.size >= (narrow ? 7 : 18) || placed.some((q) => Math.abs(q.x - x) < (q.w + w) / 2 && Math.abs(q.y - y) < 24)) continue;
    placed.push({ x, y, w }); hubs.add(n.key);
  }
  const maxLabel = narrow ? 17 : 30;
  return (
    <div ref={box} role={full ? 'dialog' : undefined} aria-modal={full || undefined} aria-label={full ? 'Connection map, full screen' : undefined} className={`touch-none select-none overflow-hidden bg-[radial-gradient(circle_at_center,#14161d,#08090d_75%)] ${full ? 'fixed inset-0 z-[70] h-dvh' : 'relative h-[68vh] min-h-[28rem] rounded-xl border border-line'}`}>
      <svg width="100%" height="100%" role="group" aria-label={`Connection graph with ${list.length} items`} className="cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => { drag.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag.current.on = true; drag.current.moved = false; }}
        onPointerMove={(e) => {
          const d = drag.current, p = d.pointers.get(e.pointerId);
          if (!d.on || !p) return;
          const dx = e.clientX - p.x, dy = e.clientY - p.y;
          if (!d.moved && Math.hypot(dx, dy) < 4) return;
          if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
          if (d.pointers.size === 2) {
            const o = [...d.pointers].find(([id]) => id !== e.pointerId)![1], b = box.current!.getBoundingClientRect();
            zoom(Math.hypot(e.clientX - o.x, e.clientY - o.y) / Math.max(1, Math.hypot(p.x - o.x, p.y - o.y)), (e.clientX + o.x) / 2 - b.left, (e.clientY + o.y) / 2 - b.top);
          } else setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
          d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onPointerUp={(e) => { drag.current.pointers.delete(e.pointerId); if (!drag.current.pointers.size) drag.current.on = false; }}
        onPointerCancel={(e) => { drag.current.pointers.delete(e.pointerId); drag.current.on = false; }}
        onClick={(e) => { if (!drag.current.moved && e.target === e.currentTarget && !focus) onSelect(null); }}>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {links.map((l) => {
            const a = nodes.get(l.source)!, b = nodes.get(l.target)!, on = hot && (l.source === hot || l.target === hot);
            return <path key={l.source + l.target} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} fill="none" stroke={on ? '#ecd08a' : '#8a8f9c'} strokeWidth={(on ? 1.7 : 0.7) / Math.max(view.k, 0.45)} strokeOpacity={on ? 0.9 : hot ? (focus ? 0.12 : 0.05) : 0.2} className={on ? 'dash' : ''} />;
          })}
          {list.map((n) => {
            const s = styleOf(n.ref), dim = hot && !near.has(n.key);
            return (
              <g key={n.key} role="button" tabIndex={focus || n.r > 12 ? 0 : -1} aria-label={`${n.ref.name}, ${s.label}`} transform={`translate(${n.x} ${n.y})`} opacity={dim ? 0.22 : 1} className="cursor-pointer outline-none transition-opacity [&:focus-visible>circle]:stroke-white [&:focus-visible>circle]:[stroke-width:4]"
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(n.key); }} onPointerLeave={() => setHover(null)} onClick={() => { if (!drag.current.moved) { setHover(null); onSelect(n.key); } }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(n.key); } }}>
                <circle r={n.r} fill={n.key === selected ? s.color : '#14171e'} stroke={s.color} strokeWidth={n.key === selected ? 4 : 2} />
                <circle r={Math.max(n.r * 0.35, 2.4)} fill={n.key === selected ? '#08090d' : s.color} />
              </g>
            );
          })}
          {/* a separate layer, so circles never cover names */}
          {list.filter((n) => focus ? !hover || near.has(n.key) : hot ? n.key === hot || (near.has(n.key) && view.k > 0.5) : hubs.has(n.key) || view.k > 1.3).map((n) => (
            <text key={n.key} x={n.x} y={n.y + n.r + 15 / Math.max(view.k, 0.5)} textAnchor="middle" fontSize={(narrow ? 12.5 : 12.5) / Math.min(Math.max(view.k, 0.5), 1.4)} fontWeight="600" fill="#f4f2ee" stroke="#08090d" strokeWidth={3.5 / Math.max(view.k, 0.5)} paintOrder="stroke" className="pointer-events-none">{n.ref.name.length > maxLabel ? `${n.ref.name.slice(0, maxLabel - 2).trimEnd()}…` : n.ref.name}</text>
          ))}
        </g>
      </svg>
      <div className="absolute bottom-3 right-3 flex gap-1.5"><button type="button" aria-label="Zoom out" onClick={() => zoom(0.75)} className={btn}><Minus size={18} /></button><button type="button" aria-label="Zoom in" onClick={() => zoom(1.33)} className={btn}><Plus size={18} /></button><button type="button" aria-label="Fit to view" onClick={fit} className={btn}><Maximize size={17} /></button><button type="button" aria-label={full ? 'Exit full screen' : 'Full screen'} aria-pressed={full} onClick={() => setFull((f) => !f)} className={btn}>{full ? <Shrink size={17} /> : <Expand size={17} />}</button></div>
      {full && selected && <div className="glass absolute left-3 top-3 max-w-[70%] rounded-lg border border-line px-3 py-2"><p className="text-xs text-mute">Showing</p><p className="font-display text-lg font-bold leading-tight">{refByKey.get(selected)?.name}</p></div>}
    </div>
  );
}
