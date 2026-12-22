/** Everything on the Road to Secret Wars page. Update `asOf` whenever this file changes. */
export const asOf = '2026-12-22';
export const releaseDate = '2027-12-17T00:00:00';

export type Claim = 'official' | 'reported' | 'comics' | 'theory';
export const claimInfo: Record<Claim, { label: string; help: string }> = {
  official: { label: 'Official', help: 'Announced by Marvel Studios, said by the filmmakers, or shown on screen.' },
  reported: { label: 'Reported', help: 'From trade press or interviews. Not on Marvel’s own cast list or announcements yet.' },
  comics: { label: 'In the comics', help: 'What happens in the comics the film is named after. Not a prediction.' },
  theory: { label: 'Theory', help: 'Fan speculation, built on what is on screen. Treat it as a guess.' },
};

export const known: { claim: Claim; title: string; text: string; see?: string[] }[] = [
  { claim: 'official', title: 'December 17, 2027', text: 'The US release date, one year after Avengers: Doomsday. It is the last film of Phase 6 and closes the Multiverse Saga.', see: ['avengers-secret-wars'] },
  { claim: 'official', title: 'The same filmmakers', text: 'Anthony and Joe Russo direct both Doomsday and Secret Wars.', see: ['avengers-doomsday'] },
  { claim: 'official', title: 'Doom returns', text: 'Robert Downey Jr. is the one name on Marvel’s own Secret Wars page so far.', see: ['doctor-doom'] },
  { claim: 'official', title: 'One universe afterwards', text: 'Kevin Feige has said Secret Wars will leave a “streamlined, simplified, single universe that audiences can keep up with.”', see: ['incursions'] },
  { claim: 'reported', title: 'Cameras roll in January', text: 'Main filming is reported to start on January 6, 2027, with some work already under way.' },
  { claim: 'reported', title: 'Jean Grey', text: 'Deadline reports that Sadie Sink will shoot scenes for Secret Wars in 2027, ahead of the X-Men film in 2028.', see: ['jean-grey', 'x-men-2028'] },
  { claim: 'reported', title: 'Who else', text: 'Many actors from Doomsday have said they are back, but Marvel has not published a cast list. We add names to the film’s page as Marvel confirms them.', see: ['avengers-secret-wars'] },
];

/** Story beats of Avengers: Doomsday stated by at least two of the spoiler sources below. Hidden behind a spoiler warning. */
export const doomsdayEnding: { title: string; text: string; see: string[] }[] = [
  { title: 'Doom won', text: 'The heroes failed to stop the collision. Doom remade what was left into one world, Battleworld, and rules it from a throne.', see: ['doctor-doom'] },
  { title: 'Doom’s face', text: 'When Thor unmasked him, Doom had Tony Stark’s face, and said he has killed many Stark variants.', see: ['doctor-doom', 'tony-stark'] },
  { title: 'Steve in the pits', text: 'Doom used Steve and Peggy’s son, James, in his spell. Steve ends the film as a fighter in Battleworld’s pits.', see: ['steve-rogers', 'peggy-carter'] },
  { title: 'Who was lost', text: 'Thor, Loki, Scott Lang, Beast, Cyclops, Nightcrawler and Tobey Maguire’s Spider-Man died. Reports disagree about Professor X, Magneto, Gambit, Yelena, Namor, Shang-Chi, the Sentry and Mobius.', see: ['thor', 'loki', 'scott-lang'] },
  { title: 'A stranger arrives', text: 'In the last scene a Tony Stark variant crash-lands on Battleworld. After the credits, Red Hulks ride dinosaurs in a place that may be part of it.', see: ['tony-stark'] },
];

/** Open questions after Doomsday. Each is labeled. Hidden behind a spoiler warning. */
export const questions: { claim: Claim; title: string; text: string; see: string[] }[] = [
  { claim: 'official', title: 'Who is the Tony Stark who lands?', text: 'His ship crash-lands on Battleworld in the final scene. Where he comes from has not been explained.', see: ['tony-stark', 'doctor-doom'] },
  { claim: 'theory', title: 'Can the lost come back?', text: 'Franklin Richards brought his mother back to life in First Steps. Many fans expect that power to matter again.', see: ['franklin-richards', 'fantastic-four-first-steps'] },
  { claim: 'theory', title: 'Steve leads a rebellion', text: 'A fighter in Doom’s pits, with nothing left to lose. Fans expect him to gather the survivors.', see: ['steve-rogers'] },
  { claim: 'comics', title: 'Battleworld’s regions', text: 'In the 2015 comic, Battleworld is a patchwork of domains from destroyed universes, each with its own ruler, all answering to Doom.', see: ['incursions'] },
];

/** The two comic events the film is named after. */
export const comics: { year: string; title: string; text: string }[] = [
  { year: '1984', title: 'Secret Wars', text: 'A cosmic being called the Beyonder takes heroes and villains to a world he has built, Battleworld, and tells them to fight. Doom steals the Beyonder’s power for a while.' },
  { year: '2015', title: 'Secret Wars', text: 'Incursions destroy the multiverse. Doom saves what fragments he can and rules the result, a new Battleworld, as God Emperor, until the survivors rise against him.' },
];

export const sources = [
  { label: 'Marvel.com: Avengers: Secret Wars', url: 'https://www.marvel.com/movies/avengers-secret-wars' },
  { label: 'Comic Book Movie: Secret Wars cast so far', url: 'https://comicbookmovie.com/avengers/avengers-secret-wars/avengers-secret-wars---every-actor-and-character-confirmed-to-appear-in-the-2027-mcu-movie-a224998' },
  { label: '9to5Marvel: Secret Wars release date, cast and filming', url: 'https://www.9to5marvel.com/avengers-secret-wars/' },
  { label: 'Kotaku: Avengers: Doomsday spoilers (spoilers)', url: 'https://kotaku.com/avengers-doomsday-spoilers-deaths-doctor-doom-tony-stark-iron-man-variant-2001010457' },
  { label: 'Looper: Avengers: Doomsday ending explained (spoilers)', url: 'https://www.looper.com/2348737/avengers-doomsday-ending-explained-doctor-doom-battleworld-tony-stark/' },
  { label: 'Game Rant: Every death in Avengers: Doomsday (spoilers)', url: 'https://gamerant.com/avengers-doomsday-all-deaths/' },
  { label: 'Wikipedia: Secret Wars (1984 comic)', url: 'https://en.wikipedia.org/wiki/Secret_Wars' },
  { label: 'Wikipedia: Secret Wars (2015 comic)', url: 'https://en.wikipedia.org/wiki/Secret_Wars_(2015_comic_book)' },
];

/**
 * Characters for the prediction game: not reported dead after Doomsday. Who is actually in Secret Wars has not been
 * announced, so this is a game, not a cast list. `unclear` marks people whose fate in Doomsday reports disagree on.
 */
export const contenders: { id: string; label: string; unclear?: boolean }[] = [
  { id: 'steve-rogers', label: 'Steve Rogers' }, { id: 'doctor-doom', label: 'Doctor Doom' }, { id: 'sam-wilson', label: 'Sam Wilson' },
  { id: 'bucky-barnes', label: 'Bucky Barnes' }, { id: 'yelena-belova', label: 'Yelena Belova', unclear: true }, { id: 'reed-richards', label: 'Reed Richards' },
  { id: 'sue-storm', label: 'Sue Storm' }, { id: 'johnny-storm', label: 'Johnny Storm' }, { id: 'ben-grimm', label: 'Ben Grimm' },
  { id: 'shuri', label: 'Shuri' }, { id: 'bob-reynolds', label: 'The Sentry', unclear: true }, { id: 'stephen-strange', label: 'Doctor Strange' },
  { id: 'wanda-maximoff', label: 'Wanda Maximoff' }, { id: 'peggy-carter', label: 'Peggy Carter' }, { id: 'jean-grey', label: 'Jean Grey' },
  { id: 'magneto', label: 'Magneto', unclear: true }, { id: 'gambit', label: 'Gambit', unclear: true }, { id: 'wade-wilson', label: 'Deadpool' },
  { id: 'logan', label: 'Wolverine' },
];
