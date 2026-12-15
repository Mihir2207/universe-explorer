import { projects } from './projects';

/** The five stages of the story on the home page. The years are release years. */
export const eras = [
  { years: '2008–2012', title: 'One hero, then six', id: 'iron-man', text: 'An inventor goes public with his secret. Over four years other heroes appear one at a time, until an invasion forces them into the same street.' },
  { years: '2013–2016', title: 'Cracks in the team', id: 'captain-america-civil-war', text: 'The world grows to include the stars and magic. On Earth, good intentions create Ultron, and the argument about who should be in charge splits the Avengers.' },
  { years: '2017–2019', title: 'Everything is lost, and won back', id: 'avengers-infinity-war', text: 'Thanos collects six stones and erases half of all life. Five years later the survivors travel through their own history to undo it.' },
  { years: '2021–2023', title: 'The multiverse opens', id: 'loki-season-1', text: 'One mistake during that journey frees a Loki who should have died. His story ends with countless universes, and nobody minding the borders.' },
  { years: '2024–2026', title: 'The worlds draw closer', id: 'deadpool-and-wolverine', text: 'Visitors cross over. Two teams call themselves Avengers. A family from another Earth arrives, with a man in a metal mask not far behind.' },
];

/** '2008–2012' becomes '2008-2012', for an address. */
export const yearsParam = (years: string) => years.replace('–', '-');
/** Reads '2008-2012' or '2019'. */
export function parseYears(v: string): [number, number] | null {
  const m = /^(\d{4})(?:[-–](\d{4}))?$/.exec(v.trim());
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null;
}
export const releasedIn = (release: string, [from, to]: [number, number]) => { const y = Number(release.slice(0, 4)); return y >= from && y <= to; };
export const inYears = (years: string) => projects.filter((p) => releasedIn(p.release, parseYears(years)!));
