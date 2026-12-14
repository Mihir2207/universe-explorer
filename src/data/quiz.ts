export interface Question { q: string; /** The first answer is the right one. They are shuffled when shown. */ a: [string, string, string, string]; why: string; see: string[] }

export const ROUND = 10;
export const questions: Question[] = [
  { q: 'Which Infinity Stone is set in Vision’s forehead?', a: ['Mind', 'Soul', 'Reality', 'Power'], why: 'It came from Loki’s scepter and helped bring Vision to life.', see: ['mind-stone', 'vision'] },
  { q: 'Which stone was hidden inside the Tesseract?', a: ['Space', 'Time', 'Power', 'Mind'], why: 'It opens a path between any two places, which is how Loki’s army reached New York.', see: ['space-stone'] },
  { q: 'Which stone does Peter Quill steal inside the Orb?', a: ['Power', 'Reality', 'Soul', 'Space'], why: 'He takes it from Morag, and Ronan wants it.', see: ['power-stone', 'guardians-of-the-galaxy'] },
  { q: 'Where is the Soul Stone found?', a: ['Vormir', 'Morag', 'Titan', 'Knowhere'], why: 'It demands the sacrifice of someone you love. Both Gamora and Natasha die there.', see: ['soul-stone'] },
  { q: 'How many futures does Doctor Strange look at on Titan?', a: ['14,000,605', '1,000,000', '616', '3,000'], why: 'The heroes win in only one of them.', see: ['avengers-infinity-war', 'stephen-strange'] },
  { q: 'Which weapon does Thor have made on Nidavellir?', a: ['Stormbreaker', 'Mjolnir', 'Gungnir', 'Hofund'], why: 'Groot gives his own arm for the handle.', see: ['avengers-infinity-war', 'thor'] },
  { q: 'How long passes between the Snap and everyone’s return?', a: ['Five years', 'One year', 'Three years', 'Ten years'], why: 'The gap shapes most of the stories in Phase 4.', see: ['the-blip', 'avengers-endgame'] },
  { q: 'Whose deaths, caused by Bucky, tear the team apart in Civil War?', a: ['Howard and Maria Stark', 'T’Chaka and Ramonda', 'Frigga and Odin', 'Ben and May Parker'], why: 'Tony learns that Steve had known and kept it from him.', see: ['captain-america-civil-war', 'bucky-barnes'] },
  { q: 'Which country’s capital does Ultron lift into the sky?', a: ['Sokovia', 'Latveria', 'Wakanda', 'Madripoor'], why: 'The destruction leads to the Sokovia Accords.', see: ['avengers-age-of-ultron', 'sokovia'] },
  { q: 'Who uses the name Ronin after losing a family?', a: ['Clint Barton', 'Frank Castle', 'Matt Murdock', 'Bucky Barnes'], why: 'Clint hunts criminals during the five years after the Snap.', see: ['clint-barton', 'hawkeye'] },
  { q: 'Who receives the shield from an elderly Steve Rogers?', a: ['Sam Wilson', 'Bucky Barnes', 'John Walker', 'Peggy Carter'], why: 'Sam gives it up at first, then takes it back.', see: ['sam-wilson', 'the-falcon-and-the-winter-soldier'] },
  { q: 'Which town does Wanda take over with her magic?', a: ['Westview', 'Eastview', 'Lagos', 'New Asgard'], why: 'She turns it into a sitcom while grieving for Vision.', see: ['wandavision', 'westview'] },
  { q: 'Who does Sylvie kill at the Citadel at the End of Time?', a: ['He Who Remains', 'Mobius', 'Renslayer', 'Thanos'], why: 'His death lets the timeline branch without limit.', see: ['he-who-remains', 'loki-season-1'] },
  { q: 'What does the TVA call a moment that creates a new branch?', a: ['A nexus event', 'An incursion', 'A blip', 'A convergence'], why: 'TVA agents track these and prune the branch.', see: ['nexus-event', 'tva'] },
  { q: 'What is it called when two universes collide?', a: ['An incursion', 'A nexus event', 'A variant', 'A pruning'], why: 'One or both universes are destroyed.', see: ['incursions'] },
  { q: 'Where do things pruned by the TVA end up?', a: ['The Void', 'The Quantum Realm', 'The Dark Dimension', 'The Mirror Dimension'], why: 'Loki, Deadpool and Wolverine have all been there.', see: ['the-void', 'deadpool-and-wolverine'] },
  { q: 'Which universe do the Fantastic Four of First Steps come from?', a: ['Earth-828', 'Earth-616', 'Earth-838', 'Earth-10005'], why: 'It is a 1960s world with one team of heroes.', see: ['earth-828', 'fantastic-four-first-steps'] },
  { q: 'Which universe is home to Deadpool and the older X-Men films?', a: ['Earth-10005', 'Earth-838', 'Earth-828', 'Earth-616'], why: 'Its X-Men are among the heroes in Doomsday.', see: ['earth-10005'] },
  { q: 'Who does Bob Reynolds become when his darker side takes over?', a: ['The Void', 'The Hood', 'Red Hulk', 'The Leader'], why: 'The Sentry and the Void are both Bob.', see: ['bob-reynolds', 'thunderbolts'] },
  { q: 'What name does Valentina give the Thunderbolts in public?', a: ['The New Avengers', 'The Illuminati', 'The Defenders', 'Damage Control'], why: 'Sam Wilson disputes their right to use it.', see: ['new-avengers', 'valentina'] },
  { q: 'Which underwater nation does Namor rule?', a: ['Talokan', 'Atlantis', 'Ta Lo', 'Lemuria'], why: 'The comics use Atlantis. The film created Talokan instead.', see: ['namor', 'black-panther-wakanda-forever'] },
  { q: 'Which metal is Wakanda built on?', a: ['Vibranium', 'Adamantium', 'Uru', 'Titanium'], why: 'It is also what Steve’s shield is made of.', see: ['black-panther'] },
  { q: 'What does the world forget at the end of No Way Home?', a: ['Who Peter Parker is', 'That Spider-Man exists', 'The Snap', 'That magic is real'], why: 'It is the only way to stop people arriving from other universes.', see: ['spider-man-no-way-home', 'memory-spell'] },
  { q: 'Which film first showed Thanos?', a: ['The Avengers', 'Guardians of the Galaxy', 'Thor', 'Iron Man 2'], why: 'He turns and smiles in a scene during the credits.', see: ['the-avengers', 'thanos'] },
  { q: 'Which program trained both Natasha and Yelena as spies?', a: ['The Red Room', 'Hydra', 'S.H.I.E.L.D.', 'S.W.O.R.D.'], why: 'It took girls from their families and trained them as Widows.', see: ['red-room', 'yelena-belova'] },
  { q: 'Who plays Doctor Doom in Avengers: Doomsday?', a: ['Robert Downey Jr.', 'Pedro Pascal', 'Cillian Murphy', 'Jonathan Majors'], why: 'Kevin Feige has said this Doom is not a variant of Tony Stark.', see: ['doctor-doom'] },
];
export const rankFor = (score: number) => score === 10 ? 'Watcher of worlds' : score >= 8 ? 'Sorcerer Supreme' : score >= 6 ? 'Avenger' : score >= 4 ? 'S.H.I.E.L.D. agent' : 'New recruit';
