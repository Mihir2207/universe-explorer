import { projects, projectById, influences } from '../data/projects';
import { characters, characterById } from '../data/characters';
import { entities, entityById } from '../data/entities';
import { glossary } from '../data/guide';
import type { Character, Entity, Project } from '../data/types';

/** One lookup over every addressable thing on the site. */
export type Kind = 'project' | 'character' | 'stone' | 'org' | 'event' | 'universe';
export interface Ref { id: string; kind: Kind; name: string; sub: string; href: string; villain?: boolean }

const fromProject = (p: Project): Ref => ({ id: p.id, kind: 'project', name: p.title, sub: `${typeLabel(p)} · ${p.release.slice(0, 4)}`, href: `/title/${p.id}` });
const fromCharacter = (c: Character): Ref => ({ id: c.id, kind: 'character', name: c.name, sub: c.alias, href: `/character/${c.id}`, villain: c.villain });
const fromEntity = (e: Entity): Ref => ({ id: e.id, kind: e.kind, name: e.name, sub: e.tagline, href: `/codex/${e.id}` });

export function typeLabel(p: Project) {
  if (p.type === 'movie') return 'Film';
  return (p.animated ? 'Animated ' : '') + (p.type === 'series' ? (p.animated ? 'series' : 'Series') : 'Special');
}

/**
 * Characters, projects and entities live in separate id spaces and three ids overlap
 * (a title and its hero can share a name), so links resolve projects first unless told otherwise.
 */
export function resolve(id: string, prefer?: 'character'): Ref | undefined {
  const c = characterById.get(id), p = projectById.get(id), e = entityById.get(id);
  if (prefer === 'character' && c) return fromCharacter(c);
  return p ? fromProject(p) : c ? fromCharacter(c) : e ? fromEntity(e) : undefined;
}
export const nodeKey = (r: Ref) => `${r.kind === 'character' ? 'c' : r.kind === 'project' ? 'p' : 'e'}:${r.id}`;

export const allRefs: Ref[] = [...projects.map(fromProject), ...characters.map(fromCharacter), ...entities.map(fromEntity)];
export const refByKey = new Map(allRefs.map((r) => [nodeKey(r), r]));

export interface Edge { source: string; target: string; why: string }

function buildEdges(): Edge[] {
  const out = new Map<string, Edge>();
  const add = (a: Ref | undefined, b: Ref | undefined, why: string) => {
    if (!a || !b) return;
    const s = nodeKey(a), t = nodeKey(b);
    const k = [s, t].sort().join('|');
    if (s !== t && !out.has(k)) out.set(k, { source: s, target: t, why });
  };
  for (const p of projects) {
    for (const [id, why] of Object.entries(p.prev)) add(resolve(id), fromProject(p), why);
    for (const [id, why] of [...Object.entries(p.villains), ...Object.entries(p.cast)]) {
      const c = characterById.get(id);
      if (c) add(fromCharacter(c), fromProject(p), why);
    }
  }
  for (const c of characters) for (const r of c.relations) add(fromCharacter(c), resolve(r.id, 'character'), r.why);
  for (const e of entities) for (const [id, why] of Object.entries(e.links)) add(fromEntity(e), resolve(id), why);
  return [...out.values()];
}
export const edges = buildEdges();

const adjacency = new Map<string, { key: string; why: string; incoming: boolean }[]>();
for (const e of edges) {
  (adjacency.get(e.source) ?? adjacency.set(e.source, []).get(e.source)!).push({ key: e.target, why: e.why, incoming: false });
  (adjacency.get(e.target) ?? adjacency.set(e.target, []).get(e.target)!).push({ key: e.source, why: e.why, incoming: true });
}
export const neighbours = (key: string) => adjacency.get(key) ?? [];

export function appearances(c: Character): Project[] {
  return projects
    .filter((p) => c.id in p.cast || c.id in p.villains || c.also?.includes(p.id))
    .sort((a, b) => a.release.localeCompare(b.release));
}

// ---- search ----
export interface SearchHit extends Ref { text: string; category: Category }
export const categories = ['Films', 'Series', 'Characters', 'Villains', 'Infinity Stones', 'Organizations', 'Events', 'Universes', 'Concepts'] as const;
export type Category = (typeof categories)[number];
type Doc = SearchHit & { title: string; hay: string };

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'.]/g, '');
const entityCat: Record<Entity['kind'], Category> = { stone: 'Infinity Stones', org: 'Organizations', event: 'Events', universe: 'Universes' };

const docs: Doc[] = [
  ...projects.map((p): Doc => ({ ...fromProject(p), text: p.synopsis, category: p.type === 'movie' ? 'Films' : 'Series', title: fold(p.title), hay: fold([p.synopsis, p.overview, ...p.events].join(' ')) })),
  ...characters.map((c): Doc => ({ ...fromCharacter(c), text: c.bio, category: c.villain ? 'Villains' : 'Characters', title: fold(`${c.name} ${c.alias}`), hay: fold([c.actor, c.bio, ...c.powers].join(' ')) })),
  ...entities.map((e): Doc => ({ ...fromEntity(e), text: e.body[0], category: entityCat[e.kind], title: fold(e.name), hay: fold([e.tagline, ...e.body].join(' ')) })),
  ...glossary.map((g): Doc => ({ id: g.id, kind: 'event', name: g.term, sub: 'Glossary', href: `/guide/glossary#${g.id}`, text: g.def, category: 'Concepts', title: fold(g.term), hay: fold(g.def) })),
];

export function search(query: string, category?: Category, limit = 40): SearchHit[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: [number, Doc][] = [];
  for (const d of docs) {
    if (category && d.category !== category) continue;
    let score = 0;
    for (const w of words) {
      const t = d.title.split(/\W+/);
      const s = t.includes(w) ? 12 : t.some((x) => x.startsWith(w)) ? 8 : d.title.includes(w) ? 5 : d.hay.includes(w) ? 1 : 0;
      if (!s) { score = -1; break; }
      score += s;
    }
    if (score < 0) continue;
    if (d.title === words.join(' ')) score += 20;
    scored.push([score, d]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).slice(0, limit).map(([, d]) => d);
}

export { influences };
