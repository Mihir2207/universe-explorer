/** Everything on the Avengers: Doomsday page. Update `asOf` whenever this file changes. */
export const asOf = '2026-12-21';
export const releaseDate = '2026-12-18T00:00:00';

export type Claim = 'official' | 'interpretation' | 'theory';
export const claimInfo: Record<Claim, { label: string; help: string }> = {
  official: { label: 'Official', help: 'Announced by the studio, stated by the filmmakers, or shown on screen.' },
  interpretation: { label: 'Interpretation', help: 'A reasonable reading of what is on screen. Not confirmed.' },
  theory: { label: 'Theory', help: 'Fan speculation. Treat it as a guess.' },
};

export const facts: { claim: Claim; title: string; text: string; see?: string[] }[] = [
  { claim: 'official', title: 'Release', text: 'Opened in US cinemas on December 18, 2026, and in many other countries on December 16. Rated PG-13. Rotten Tomatoes lists it at 2 hours 30 minutes; some listings give 165 minutes.' },
  { claim: 'official', title: 'Filmmakers', text: 'Directed by Anthony and Joe Russo, written by Stephen McFeely and Michael Waldron. It is the sequel to Endgame and the 39th MCU film.' },
  { claim: 'official', title: 'Premise', text: 'As the multiverse collapses, heroes from Earth-616, Earth-828 and Earth-10005 come together against Doctor Doom.', see: ['earth-616', 'earth-828', 'earth-10005'] },
  { claim: 'official', title: 'When it takes place', text: 'Fourteen months after the main events of Thunderbolts*.', see: ['thunderbolts'] },
  { claim: 'official', title: 'What Feige said about Doom', text: 'Before release, Kevin Feige said that Downey’s Doom is not a variant of Iron Man. What the film shows is in the spoiler section below.', see: ['doctor-doom', 'tony-stark'] },
  { claim: 'official', title: 'What comes next', text: 'Avengers: Secret Wars is scheduled for December 17, 2027.', see: ['avengers-secret-wars'] },
];

export const threads: { title: string; claim: Claim; text: string; see: string[] }[] = [
  { title: 'Doom and Franklin', claim: 'official', text: 'Sue found Doom, unmasked, with her son. Why he was there has not been explained.', see: ['fantastic-four-first-steps', 'franklin-richards'] },
  { title: 'Doom and Wanda', claim: 'official', text: 'In VisionQuest’s last scene Doom awakens Wanda at Mount Wundagore and wants her power. Elizabeth Olsen has not been confirmed for Doomsday.', see: ['vision-quest', 'wanda-maximoff'] },
  { title: 'Loki is holding everything', claim: 'official', text: 'Every timeline depends on one man at the End of Time. Tom Hiddleston says this is where his part in Doomsday starts.', see: ['loki-season-2', 'loki'] },
  { title: 'Two teams, one name', claim: 'official', text: 'Sam is taking legal action over the New Avengers’ name. Both teams are in the film.', see: ['thunderbolts', 'sam-wilson', 'bucky-barnes'] },
  { title: 'The ship marked 4', claim: 'official', text: 'The Fantastic Four’s spacecraft enters Earth-616. What made them leave home is not yet known.', see: ['thunderbolts', 'reed-richards'] },
  { title: 'Steve’s second life', claim: 'official', text: 'Steve stayed in the past with Peggy. Both actors are in the film, along with an actor playing their son James.', see: ['avengers-endgame', 'steve-rogers', 'peggy-carter'] },
  { title: 'Strange’s incursion', claim: 'interpretation', text: 'Clea said that Strange caused an incursion. Since the premise involves a collapsing multiverse, the two may be related.', see: ['doctor-strange-in-the-multiverse-of-madness', 'incursions'] },
  { title: 'Sterns’s warning', claim: 'interpretation', text: 'He predicted that other worlds would come. The X-Men and the Fantastic Four arriving fits, though he named no one.', see: ['captain-america-brave-new-world', 'samuel-sterns'] },
  { title: 'Wakanda and Talokan', claim: 'interpretation', text: 'Namor accepted an alliance because he expected Wakanda to need him. Both nations are in the cast.', see: ['black-panther-wakanda-forever', 'namor', 'shuri'] },
  { title: 'Steve’s choice broke something', claim: 'theory', text: 'Many fans think his return to the past damaged the multiverse. Nothing official says so.', see: ['avengers-endgame'] },
  { title: 'The beacon in the Ten Rings', claim: 'theory', text: 'The unexplained signal might finally be answered. Shang-Chi’s presence is confirmed, but the beacon’s relevance is not.', see: ['shang-chi'] },
  { title: 'The Spider-Man in space', claim: 'theory', text: 'Ned’s app detects a Spider-Man far from Earth. Some link it to Doomsday, some to Secret Wars and some to a separate animated film.', see: ['spider-man-brand-new-day'] },
];

/** Since release. Box office figures are Disney's estimates, reported on December 20, 2026. */
export const nowShowing: { title: string; text: string }[] = [
  { title: 'A record opening', text: 'An estimated $365 million in the US over its first weekend, the biggest domestic opening ever, ahead of Spider-Man: Brand New Day’s $360 million earlier this year. Worldwide, an estimated $975 million, second only to Avengers: Endgame.' },
  { title: 'Critics were harsh', text: 'About 40% on Rotten Tomatoes from more than 300 reviews, the lowest of any Marvel Studios film there and the first Avengers film rated “rotten”. The critics’ consensus praises Robert Downey Jr. as Doom but finds the film overcrowded.' },
  { title: 'Audiences were kinder', text: 'An audience score of 83% on Rotten Tomatoes from more than 25,000 verified ratings. Opening-night audiences gave it a B CinemaScore, ending a 14-year run of A grades for Avengers films.' },
  { title: 'Stay for the credits', text: 'There is at least one scene after the credits. Several outlets report that the last one plays only in Infinity Vision screenings, so check your screening if you want to see it.' },
];

/** Story beats stated by at least two of the outlets in `sources`. Hidden behind a spoiler warning. */
export const afterRelease: { title: string; text: string; see: string[] }[] = [
  { title: 'Doom wins', text: 'The heroes fail to stop the collision. Doom remakes what is left into one world, Battleworld, and rules it from a throne.', see: ['doctor-doom', 'avengers-secret-wars'] },
  { title: 'Doom’s face', text: 'When Thor unmasks him, Doom has Tony Stark’s face. He says he has killed many Stark variants. Accounts describe them as sharing a face, not as the same person.', see: ['doctor-doom', 'tony-stark'] },
  { title: 'Why he does it', text: 'His wife and child died in an accident he blames on Steve Rogers and Peggy Carter crossing into his universe.', see: ['steve-rogers', 'peggy-carter'] },
  { title: 'Steve’s family', text: 'Steve and Peggy have a son, James. Doom uses him in his spell, and Steve ends the film fighting in Battleworld’s pits.', see: ['steve-rogers', 'avengers-endgame'] },
  { title: 'Who dies', text: 'Thor, Loki, Scott Lang, Beast, Cyclops and Nightcrawler, and the Spider-Man played by Tobey Maguire, whose world is destroyed at the start. Mystique is presumed dead.', see: ['thor', 'loki', 'scott-lang', 'peter-parker-tobey'] },
  { title: 'Not settled', text: 'Reports disagree about Professor X, Magneto, Gambit, Yelena, Namor, Shang-Chi, the Sentry and Mobius. We will update these when it is clearer.', see: ['charles-xavier', 'yelena-belova'] },
  { title: 'The last scene', text: 'A Tony Stark variant crash-lands on Battleworld. After the credits, Red Hulks ride dinosaurs in a place that may be part of Battleworld.', see: ['avengers-secret-wars'] },
];

export const remember: { title: string; text: string; see: string[] }[] = [
  { title: 'Changing the past makes a branch', text: 'You cannot undo your own history. You create another version beside it.', see: ['avengers-endgame'] },
  { title: 'Crossing universes is dangerous', text: 'Enough interference causes an incursion, and universes collide.', see: ['doctor-strange-in-the-multiverse-of-madness'] },
  { title: 'Tony and Natasha are dead', text: 'Both deaths in Endgame have held. The man in the green cloak is someone else.', see: ['avengers-endgame'] },
  { title: 'Sam is Captain America', text: 'He has no serum, he was asked to rebuild the Avengers, and Bucky is on the other team.', see: ['captain-america-brave-new-world'] },
  { title: 'Bob is two people', text: 'The Sentry may be the strongest hero alive. The Void is the price.', see: ['thunderbolts'] },
  { title: 'Franklin can raise the dead', text: 'He brought his mother back as a newborn. Galactus and Doom both took an interest.', see: ['fantastic-four-first-steps'] },
  { title: 'The X-Men have their own universe', text: 'Earth-10005 was saved by Deadpool and Wolverine in 2024.', see: ['deadpool-and-wolverine'] },
  { title: 'Shuri is Black Panther', text: 'T’Challa died of an illness. M’Baku went to claim the throne.', see: ['black-panther-wakanda-forever'] },
  { title: 'Thor is a father', text: 'He is raising Love, who was brought back to life by Eternity.', see: ['thor-love-and-thunder'] },
  { title: 'Loki is no longer a villain', text: 'He gave up everyone he loved to keep the multiverse alive.', see: ['loki-season-2'] },
];

export const sources = [
  { label: 'Rotten Tomatoes: Avengers: Doomsday', url: 'https://www.rottentomatoes.com/m/avengers_doomsday' },
  { label: 'Rotten Tomatoes: Weekend box office (December 20, 2026)', url: 'https://editorial.rottentomatoes.com/article/weekend-box-office-avengers-doomsday-week-1/' },
  { label: 'ABC News: Avengers: Doomsday breaks box office records', url: 'https://abcnews.com/GMA/Culture/avengers-doomsday-breaks-box-office-records/story?id=139078702' },
  { label: 'Collider: Avengers: Doomsday CinemaScore', url: 'https://collider.com/avengers-doomsday-cinemascore/' },
  { label: 'Kotaku: Avengers: Doomsday spoilers (spoilers)', url: 'https://kotaku.com/avengers-doomsday-spoilers-deaths-doctor-doom-tony-stark-iron-man-variant-2001010457' },
  { label: 'Looper: Avengers: Doomsday ending explained (spoilers)', url: 'https://www.looper.com/2348737/avengers-doomsday-ending-explained-doctor-doom-battleworld-tony-stark/' },
  { label: 'Game Rant: Every death in Avengers: Doomsday (spoilers)', url: 'https://gamerant.com/avengers-doomsday-all-deaths/' },
  { label: 'Disney: official film page', url: 'https://movies.disney.com/avengers-doomsday' },
  { label: 'Wikipedia: Avengers: Doomsday', url: 'https://en.wikipedia.org/wiki/Avengers:_Doomsday' },
  { label: 'Wikipedia: MCU Phase Six', url: 'https://en.wikipedia.org/wiki/Marvel_Cinematic_Universe:_Phase_Six' },
  { label: 'Wikipedia: VisionQuest', url: 'https://en.wikipedia.org/wiki/VisionQuest' },
  { label: 'Wikipedia: Spider-Man: Brand New Day', url: 'https://en.wikipedia.org/wiki/Spider-Man:_Brand_New_Day' },
];
