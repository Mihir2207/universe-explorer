import { describe, expect, it } from 'vitest';
import { projects, projectById, ordered } from './projects';
import { characters, characterById } from './characters';
import { entities } from './entities';
import { glossary, faqs, starts, battles, rosters } from './guide';
import * as dd from './doomsday';
import { threads } from './threads';
import { edges, refByKey, resolve, search, allRefs, neighbours, nodeKey } from '../lib/library';

const dupes = (ids: string[]) => ids.filter((x, i) => ids.indexOf(x) !== i);

describe('content integrity', () => {
  it('has unique ids', () => {
    expect(dupes(projects.map((p) => p.id))).toEqual([]);
    expect(dupes(characters.map((p) => p.id))).toEqual([]);
    expect(dupes(entities.map((p) => p.id))).toEqual([]);
    expect(entities.filter((e) => projectById.has(e.id) || characterById.has(e.id))).toEqual([]);
  });
  it('resolves every project link, and never points forward in story dependencies to itself', () => {
    const bad: string[] = [];
    for (const p of projects) {
      for (const k of Object.keys(p.prev)) if (!projectById.has(k) || k === p.id) bad.push(`${p.id} prev ${k}`);
      // ids are lowercase slugs; display names start with a capital
      for (const k of [...Object.keys(p.cast), ...Object.keys(p.villains)]) if (/^[a-z]/.test(k) && !characterById.has(k)) bad.push(`${p.id} cast ${k}`);
    }
    expect(bad).toEqual([]);
  });
  it('resolves every character link', () => {
    const bad: string[] = [];
    for (const c of characters) {
      if (!projectById.has(c.first)) bad.push(`${c.id} first ${c.first}`);
      for (const r of c.relations) if (!characterById.has(r.id)) bad.push(`${c.id} rel ${r.id}`);
      for (const a of c.also ?? []) if (!projectById.has(a)) bad.push(`${c.id} also ${a}`);
    }
    expect(bad).toEqual([]);
  });
  it('resolves entity, guide, doomsday and thread links', () => {
    const ids = [
      ...entities.flatMap((e) => Object.keys(e.links)), ...glossary.flatMap((g) => g.see ?? []), ...faqs.flatMap((f) => f.see ?? []),
      ...starts.flatMap((s) => s.ids), ...battles.map((b) => b.project), ...rosters.flatMap((r) => [r.project, ...r.members]),
      ...dd.facts.flatMap((f) => f.see ?? []), ...dd.threads.flatMap((f) => f.see), ...dd.remember.flatMap((f) => f.see),
      ...threads.flatMap((t) => t.steps.map((s) => s.id)),
    ];
    expect(ids.filter((i) => !resolve(i))).toEqual([]);
  });
  it('fills all twelve detail sections for every title', () => {
    for (const p of projects) {
      expect(p.story.length, p.id).toBeGreaterThan(0);
      for (const f of ['overview', 'growth', 'references', 'legacy', 'synopsis'] as const) expect(p[f].length, `${p.id}.${f}`).toBeGreaterThan(3);
      expect(p.credits.length && p.eggs.length && p.remember.length && p.events.length, p.id).toBeTruthy();
      expect(p.release).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it('covers every announced Doomsday character with a page', () => {
    const cast = Object.keys(projectById.get('avengers-doomsday')!.cast);
    expect(characters.filter((c) => c.inDoomsday).map((c) => c.id).filter((i) => !cast.includes(i) && i !== 'doctor-doom')).toEqual([]);
  });
});

describe('library', () => {
  it('orders both timelines', () => {
    expect(ordered.release[0].id).toBe('iron-man');
    expect(ordered.chrono[0].id).toBe('eyes-of-wakanda');
    expect(ordered.release).toHaveLength(projects.length);
  });
  it('gives every edge two real ends and a reason', () => {
    for (const e of edges) expect(refByKey.has(e.source) && refByKey.has(e.target) && e.why.length > 3).toBe(true);
  });
  // X-Men '97 is set in its own universe, and no story link has been announced for Ghost Rider yet.
  it('leaves nothing but known loners unconnected', () => {
    expect(allRefs.filter((r) => neighbours(nodeKey(r)).length === 0).map((r) => r.id)).toEqual(['ghost-rider-2028', 'x-men-97']);
  });
  it('finds things by name, alias, accent-free spelling and concept', () => {
    expect(search('iron man')[0].id).toMatch(/iron-man|tony-stark/);
    expect(search('tchalla')[0].id).toBe('tchalla');
    expect(search('incursion')[0].name).toMatch(/Incursion/);
    expect(search('mind stone')[0].id).toBe('mind-stone');
    expect(search('kingpin', 'Villains')[0].id).toBe('wilson-fisk');
    expect(search('zzzz')).toEqual([]);
  });
});
