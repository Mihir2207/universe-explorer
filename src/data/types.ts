export type ProjectType = 'movie' | 'series' | 'special';
export type Saga = 'infinity' | 'multiverse' | 'mutant' | 'legacy';
/** core: Marvel Studios continuity. alt: canon, but set in another universe. disputed: placement or canonicity is debated. */
export type Canon = 'core' | 'alt' | 'disputed';
export type Tier = 'essential' | 'recommended' | 'optional';

export interface Project {
  id: string;
  title: string;
  type: ProjectType;
  animated?: boolean;
  release: string; // ISO date
  upcoming?: boolean;
  /** Recently released: the story, events and credits are hidden until the visitor asks. */
  spoilers?: boolean;
  /** A trailer picked by hand from an official channel, for titles where TMDB lists none. YouTube id and channel name. */
  trailer?: { id: string; by: string };
  phase: number | null; // null = produced outside the numbered phases
  saga: Saga;
  /** Human-readable in-universe date. */
  setting: string;
  /** Sort key for the in-universe order. */
  chrono: number;
  /** True when sources disagree about the in-universe date. */
  looseDate?: boolean;
  canon: Canon;
  canonNote?: string;
  multiverse?: boolean;
  synopsis: string;
  overview: string;
  story: string[];
  /** Keys are character ids where a character page exists, otherwise a plain name. */
  cast: Record<string, string>;
  villains: Record<string, string>;
  events: string[];
  growth: string;
  references: string;
  eggs: string[];
  credits: string[];
  /** Earlier projects this one depends on, with the reason. Forward links are derived from these. */
  prev: Record<string, string>;
  legacy: string;
  remember: string[];
  doomsday?: { tier: Tier; why: string };
  /** Overrides for metadata lookup when the display title differs. */
  lookup?: { title: string; year?: number };
}

export interface Character {
  id: string;
  name: string;
  alias: string;
  actor: string;
  group: 'Avengers' | 'Cosmic' | 'Mystic' | 'Street' | 'Multiverse' | 'Wakanda & Talokan' | 'New Avengers' | 'Mutants' | 'Villains' | 'Allies';
  villain?: boolean;
  universe: string;
  first: string;
  bio: string;
  powers: string[];
  origin: string;
  evolution: string[];
  relations: { id: string; kind: 'ally' | 'family' | 'rival' | 'mentor' | 'love'; why: string }[];
  battles: string[];
  status: string;
  /** Extra appearances not already listed in a project's cast. */
  also?: string[];
  inDoomsday?: boolean;
  /** What Avengers: Doomsday shows for them. Hidden behind a spoiler warning. */
  afterDoomsday?: string;
}

export type EntityKind = 'stone' | 'org' | 'event' | 'universe';
export interface Entity {
  id: string;
  kind: EntityKind;
  name: string;
  tagline: string;
  body: string[];
  color?: string;
  /** Keys are project, character or entity ids; values explain the link. */
  links: Record<string, string>;
}
