import type { Project } from '../types';

/**
 * Films announced for after Avengers: Secret Wars. Only announced facts: no plots have been revealed.
 * TMDB lists these under other names, so `lookup` gives the names and year it uses there.
 * Marvel has said each opens in 2028. The exact days are Disney's scheduled dates, as reported in December 2026.
 */
const tbd = { growth: 'To be added after release.', references: 'To be added after release.', eggs: ['To be added after release.'], credits: ['To be added after release.'] };
export const phase7: Project[] = [
{
  id: 'x-men-2028', title: 'X-Men (2028)', type: 'movie', release: '2028-05-05', upcoming: true, phase: 7, saga: 'mutant', setting: 'Not announced', chrono: 120, canon: 'core', lookup: { title: 'Untitled X-Men Film', year: 2028 }, ...tbd,
  synopsis: 'A new, younger X-Men team, recast for the MCU after Secret Wars.',
  overview: 'Marvel Studios’ first X-Men film, announced as the start of what Kevin Feige calls the Mutant Saga. Directed by Jake Schreier, who made Thunderbolts*. Kevin Feige has said it follows the “reset” in Secret Wars and calls it “a very youth-oriented, focused and cast movie.” The title has not been announced.',
  story: ['Not yet released. No plot has been announced.'],
  cast: { 'jean-grey': 'Sadie Sink returns after Spider-Man: Brand New Day. Kevin Feige has called it “Jean Grey’s story.”', 'cyclops-2028': 'Announced.', 'charles-xavier-2028': 'Announced.', 'emma-frost': 'Announced.', rogue: 'Announced.', storm: 'Announced.', angel: 'Reported, not yet announced by Marvel.', iceman: 'Reported, not yet announced by Marvel.' },
  villains: { 'nathaniel-milbury': 'Announced as Nathaniel Milbury. Reported to be Mister Sinister.' },
  events: ['Release: May 5, 2028 (US)', 'Main cast revealed at D23, August 2026'],
  prev: { 'avengers-secret-wars': 'Kevin Feige has said this film follows the reset in Secret Wars.' },
  legacy: 'Announced as the start of the Mutant Saga.', remember: ['The Fox X-Men films and Earth-10005 are a separate universe. This is a new team.'],
},
{
  id: 'ghost-rider-2028', title: 'Ghost Rider (2028)', type: 'movie', release: '2028-07-28', upcoming: true, phase: 7, saga: 'mutant', setting: 'Not announced', chrono: 121, canon: 'core', lookup: { title: 'Ghost Rider', year: 2028 }, ...tbd,
  synopsis: 'Ryan Gosling stars in a new Ghost Rider film from Shawn Levy.',
  overview: 'Announced at San Diego Comic-Con in July 2026. Directed by Shawn Levy, who made Deadpool & Wolverine, and written by Jonathan Tropper. The two Ghost Rider films starring Nicolas Cage were made by Sony before Marvel Studios regained the rights.',
  story: ['Not yet released. No plot has been announced.'],
  cast: { 'johnny-blaze': 'Ryan Gosling in the title role. The name Johnny Blaze is reported.' }, villains: {},
  events: ['Release: July 28, 2028 (US)', 'Announced at San Diego Comic-Con, July 2026'],
  prev: {}, legacy: 'No connection to other titles has been announced.', remember: ['Nothing to catch up on yet.'],
},
{
  id: 'black-panther-3', title: 'Black Panther III', type: 'movie', release: '2028-12-15', upcoming: true, phase: 7, saga: 'mutant', setting: 'Not announced', chrono: 122, canon: 'core', lookup: { title: 'Black Panther 3', year: 2028 }, ...tbd,
  synopsis: 'T’Challa’s son grows up to take on the mantle of Black Panther.',
  overview: 'Written and directed by Ryan Coogler, announced at San Diego Comic-Con in July 2026. David Jonsson plays the adult Toussaint, T’Challa’s son, who becomes the new Black Panther. Coogler said the film follows him as he comes of age. Black Panther III is a working title.',
  story: ['Not yet released. No plot has been announced beyond the premise above.'],
  cast: { toussaint: 'David Jonsson, as T’Challa’s son, grown up.', shuri: 'Letitia Wright appeared at the announcement.', mbaku: 'Winston Duke appeared at the announcement.' }, villains: {},
  events: ['Release: December 15, 2028 (US)', 'Announced at San Diego Comic-Con, July 2026'],
  prev: { 'black-panther-wakanda-forever': 'Toussaint was introduced there, as a child.', 'black-panther': 'The third film in the series.' },
  legacy: 'The first Black Panther film with Toussaint in the role.', remember: ['T’Challa had a son with Nakia, raised in Haiti and revealed at the end of Wakanda Forever.'],
},
];
