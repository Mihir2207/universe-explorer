/** What has been said about the MCU after Avengers: Secret Wars. Update `asOf` whenever this file changes. */
export const asOf = '2026-12-15';
export type Status = 'announced' | 'reported';
export const statusInfo: Record<Status, { label: string; help: string }> = {
  announced: { label: 'Announced', help: 'Said publicly by Marvel Studios or the filmmakers.' },
  reported: { label: 'Reported', help: 'From trade press. Not confirmed by Marvel.' },
};

export const saga: { title: string; text: string; status: Status }[] = [
  { title: 'The Mutant Saga', text: 'Kevin Feige has used this name for the era after the Multiverse Saga, with the X-Men at its center.', status: 'announced' },
  { title: 'One universe again', text: 'Feige has said Secret Wars will leave a “streamlined, simplified, single universe that audiences can keep up with.”', status: 'announced' },
  { title: 'A new X-Men team', text: 'The X-Men will be recast rather than carried over from the Fox films, starting with the 2028 film.', status: 'announced' },
];

/** Dates Disney has reserved for Marvel Studios films that have not been named. */
export const reserved = ['2029-05-04', '2029-07-13', '2029-11-09'];

export const developing: { title: string; text: string; status: Status; see?: string[] }[] = [
  { title: 'Shang-Chi sequel', text: 'Destin Daniel Cretton said in June 2026 that it is still in development, with Dave Callaham writing.', status: 'announced', see: ['shang-chi'] },
  { title: 'Nova', text: 'Michael Waldron is writing a script for a film reworked from a planned series, and would direct it if it moves forward.', status: 'announced' },
  { title: 'Armor Wars', text: 'A James Rhodes film with Don Cheadle, first planned as a series. Development had slowed by February 2025.', status: 'announced', see: ['james-rhodes'] },
  { title: 'Fantastic Four sequel', text: 'Reported to be in development in June 2025.', status: 'reported', see: ['fantastic-four-first-steps'] },
  { title: 'Deadpool', text: 'Ryan Reynolds has said another film will happen “eventually”, with Deadpool in a supporting role. It had no writer or director when last reported.', status: 'reported', see: ['wade-wilson'] },
];

export const sources = [
  { label: 'Wikipedia: List of Marvel Cinematic Universe films', url: 'https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_films' },
  { label: 'Marvel.com: News from Hall H at San Diego Comic-Con 2026', url: 'https://www.marvel.com/articles/live-events/marvel-studios-san-diego-comic-con-2026-hall-h-recap' },
  { label: 'TheWrap: Marvel’s new X-Men cast revealed', url: 'https://thewrap.com/creative-content/movies/new-x-men-mcu-cast-adam-driver-inde-navarrette' },
];
