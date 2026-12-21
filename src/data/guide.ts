export interface Term { id: string; term: string; def: string; see?: string[] }
export const glossary: Term[] = [
  { id: 'accords', term: 'Sokovia Accords', def: 'A 2016 treaty placing superheroes under UN supervision. She-Hulk mentions that it has been repealed.', see: ['captain-america-civil-war'] },
  { id: 'adamantium', term: 'Adamantium', def: 'An extremely strong metal found in the Celestial’s body in the Indian Ocean, and the metal on Wolverine’s skeleton.', see: ['captain-america-brave-new-world'] },
  { id: 'anchor', term: 'Anchor being', def: 'A person so important to a universe that it slowly decays after they die. So far, only a rogue TVA agent has used the term.', see: ['deadpool-and-wolverine'] },
  { id: 'arc-reactor', term: 'Arc reactor', def: 'The compact energy source that powers Iron Man’s armor and once protected Tony’s heart.', see: ['iron-man'] },
  { id: 'blip', term: 'The Blip', def: 'The five-year disappearance and return of half of all life. Often confused with the Snap, which is the moment it began.', see: ['avengers-endgame'] },
  { id: 'branch', term: 'Branch timeline', def: 'A new reality created when events go differently. Changing the past creates a branch and leaves your own past as it was.', see: ['avengers-endgame', 'loki-season-1'] },
  { id: 'celestial', term: 'Celestial', def: 'Ancient cosmic beings who create suns and life. Ego, Arishem and Tiamut are examples.', see: ['eternals', 'guardians-of-the-galaxy-vol-2'] },
  { id: 'chaos-magic', term: 'Chaos magic', def: 'Magic that creates and rewrites reality rather than borrowing energy for spells. It defines the Scarlet Witch.', see: ['wandavision'] },
  { id: 'darkhold', term: 'Darkhold', def: 'A book of forbidden spells that corrupts whoever uses it. Wanda destroyed it across the multiverse.', see: ['doctor-strange-in-the-multiverse-of-madness'] },
  { id: 'dreamwalking', term: 'Dreamwalking', def: 'A Darkhold spell that lets you take control of your variant in another universe.', see: ['doctor-strange-in-the-multiverse-of-madness'] },
  { id: 'incursion', term: 'Incursion', def: 'A collision between two universes caused by too much interference. One or both are destroyed.', see: ['doctor-strange-in-the-multiverse-of-madness'] },
  { id: 'multiverse', term: 'Multiverse', def: 'The collection of all universes. Some, like Earth-828, are separate worlds, and others are branches of one timeline.', see: ['loki-season-1'] },
  { id: 'mutant', term: 'Mutant', def: 'A person born with a gene that gives them powers. Kamala Khan, Namor and Jean Grey are the main examples on Earth-616.', see: ['ms-marvel', 'spider-man-brand-new-day'] },
  { id: 'nexus', term: 'Nexus event', def: 'The TVA’s term for a choice that would create a branch if left alone.', see: ['loki-season-1'] },
  { id: 'phase', term: 'Phase', def: 'A group of releases planned together. Three phases make a saga.' },
  { id: 'pruning', term: 'Pruning', def: 'Removing a person or branch from the timeline. People are sent to the Void, not killed outright.', see: ['loki-season-1'] },
  { id: 'pym', term: 'Pym particles', def: 'The substance that lets Ant-Man change size, and allowed the Avengers to enter the Quantum Realm.', see: ['ant-man'] },
  { id: 'sacred', term: 'Sacred Timeline', def: 'The bundle of similar timelines that He Who Remains protected, all of which led to him and to no other Kang.', see: ['loki-season-1'] },
  { id: 'skrull', term: 'Skrull', def: 'Shapeshifting aliens whose world was destroyed. Some live among humans.', see: ['captain-marvel', 'secret-invasion'] },
  { id: 'loom', term: 'Temporal Loom', def: 'The machine that wove raw time into one timeline, and was designed to destroy the others. Loki replaced it.', see: ['loki-season-2'] },
  { id: 'variant', term: 'Variant', def: 'Another version of a person from a different timeline or universe. They may look entirely different.', see: ['loki-season-1'] },
  { id: 'vibranium', term: 'Vibranium', def: 'A metal that absorbs vibration. The foundation of Wakandan and Talokanil technology, and of Captain America’s shield.', see: ['black-panther'] },
];

export const faqs: { q: string; a: string; see?: string[] }[] = [
  { q: 'Do I need to watch everything before Doomsday?', a: 'No. The essential list on the Avengers: Doomsday page covers what the film is known to build on. Everything else adds depth.' },
  { q: 'Is Doctor Doom a version of Tony Stark?', a: 'Kevin Feige has said he is not a variant of Tony, although Robert Downey Jr. plays both. Doom comes from Earth-828.', see: ['doctor-doom'] },
  { q: 'Release order or chronological order?', a: 'Release order for a first viewing. Later films assume you know what audiences knew at the time, and chronological order spoils several reveals, starting with Captain Marvel.' },
  { q: 'Are the Netflix shows canon?', a: 'Yes. Marvel Studios has placed them on its official timeline, and Daredevil: Born Again continues their story directly.', see: ['daredevil-netflix'] },
  { q: 'Is Agents of S.H.I.E.L.D. canon?', a: 'It is disputed. It was made to connect with the films, but later seasons contradict them and the studio has not given a clear answer.', see: ['agents-of-shield'] },
  { q: 'Which X-Men are in Doomsday?', a: 'The ones from the former Fox films, whose universe is called Earth-10005. Jean Grey in Brand New Day is from the main universe and is a different person. X-Men ’97 is separate again.', see: ['deadpool-and-wolverine', 'jean-grey'] },
  { q: 'What happened to Kang?', a: 'He was planned as the saga’s main villain. The studio dismissed the actor in December 2023 and later changed the story to Doctor Doom. The Council of Kangs remains unresolved.', see: ['kang'] },
  { q: 'Which Loki is alive?', a: 'The one who escaped in 2012 during Endgame. The Loki who appeared in Ragnarok and Infinity War is dead.', see: ['loki'] },
  { q: 'Did Steve Rogers change the past?', a: 'The film leaves it open. Its writers and directors have given different explanations of whether he lived in a branch or in the main timeline. He is in Doomsday, so this may be addressed.', see: ['avengers-endgame'] },
  { q: 'Is Wanda alive?', a: 'Yes. VisionQuest’s finale shows her at Mount Wundagore being awakened by Doom.', see: ['vision-quest'] },
  { q: 'What about Sony’s Venom, Morbius and Madame Web?', a: 'They take place in other universes and are not part of the MCU. Venom briefly crossed over in the No Way Home credits.' },
];

export const starts: { title: string; time: string; who: string; ids: string[]; note: string }[] = [
  { title: 'The express route', time: '6 films', who: 'For someone who wants to see Doomsday with a friend next week.', ids: ['the-avengers', 'avengers-infinity-war', 'avengers-endgame', 'fantastic-four-first-steps', 'thunderbolts', 'deadpool-and-wolverine'], note: 'You will miss nuance. You will know who is who and what is at stake.' },
  { title: 'The main story', time: '14 titles', who: 'For beginners who want the plot to make sense.', ids: ['iron-man', 'captain-america-the-first-avenger', 'the-avengers', 'captain-america-the-winter-soldier', 'guardians-of-the-galaxy', 'avengers-age-of-ultron', 'captain-america-civil-war', 'thor-ragnarok', 'black-panther', 'avengers-infinity-war', 'avengers-endgame', 'loki-season-1', 'loki-season-2', 'thunderbolts'], note: 'The best balance between time and understanding. Add the Doomsday essentials afterwards.' },
  { title: 'The Wanda and Vision path', time: '7 titles', who: 'For viewers who prefer character to spectacle.', ids: ['avengers-age-of-ultron', 'captain-america-civil-war', 'avengers-infinity-war', 'wandavision', 'doctor-strange-in-the-multiverse-of-madness', 'agatha-all-along', 'vision-quest'], note: 'A complete tragedy about grief that ends at Doom’s door.' },
  { title: 'The standalone sampler', time: '5 titles', who: 'For the curious who do not want homework.', ids: ['iron-man', 'guardians-of-the-galaxy', 'black-panther', 'moon-knight', 'fantastic-four-first-steps'], note: 'Each works with no background at all.' },
];

export const battles: { name: string; year: string; project: string; sides: string; result: string; weight: string }[] = [
  { name: 'Battle of Harlem', year: '2011', project: 'the-incredible-hulk', sides: 'Hulk vs. Abomination', result: 'Hulk wins and flees.', weight: 'Persuades the government that monsters need managing.' },
  { name: 'Battle of New York', year: '2012', project: 'the-avengers', sides: 'Avengers vs. Loki and the Chitauri', result: 'The portal is closed.', weight: 'The founding event of the modern MCU.' },
  { name: 'Battle of Greenwich', year: '2013', project: 'thor-the-dark-world', sides: 'Thor vs. Malekith', result: 'The Aether is secured.', weight: 'Puts a second Stone in safe hands, or so it seems.' },
  { name: 'Battle at the Triskelion', year: '2014', project: 'captain-america-the-winter-soldier', sides: 'Steve, Natasha and Sam vs. Hydra', result: 'Project Insight and S.H.I.E.L.D. are destroyed.', weight: 'Ends the age of trusted institutions.' },
  { name: 'Battle of Xandar', year: '2014', project: 'guardians-of-the-galaxy', sides: 'Guardians and Nova Corps vs. Ronan', result: 'Ronan is destroyed.', weight: 'Creates a family, and draws Thanos’s attention.' },
  { name: 'Battle of Sokovia', year: '2015', project: 'avengers-age-of-ultron', sides: 'Avengers vs. Ultron', result: 'Ultron is stopped and the city is lost.', weight: 'Leads to the Accords, Zemo and the end of the team.' },
  { name: 'Airport battle', year: '2016', project: 'captain-america-civil-war', sides: 'Team Cap vs. Team Iron Man', result: 'Steve and Bucky escape.', weight: 'The Avengers are divided when Thanos arrives.' },
  { name: 'Ragnarok', year: '2017', project: 'thor-ragnarok', sides: 'Thor’s Revengers vs. Hela', result: 'Asgard is destroyed to stop her.', weight: 'Makes a people into refugees.' },
  { name: 'Battle of Titan', year: '2018', project: 'avengers-infinity-war', sides: 'Tony, Strange, Peter and the Guardians vs. Thanos', result: 'Thanos takes the Time Stone.', weight: 'Won in Strange’s single future by being lost here.' },
  { name: 'Battle of Wakanda', year: '2018', project: 'avengers-infinity-war', sides: 'Avengers and Wakanda vs. the Black Order', result: 'The Snap.', weight: 'The heroes’ greatest defeat.' },
  { name: 'Battle of Earth', year: '2023', project: 'avengers-endgame', sides: 'Everyone vs. Thanos', result: 'Tony’s sacrifice ends it.', weight: 'Closes the Infinity Saga.' },
  { name: 'Statue of Liberty', year: '2024', project: 'spider-man-no-way-home', sides: 'Three Spider-Men vs. five villains', result: 'All are cured.', weight: 'Costs Peter his identity.' },
  { name: 'Siege of Kamar-Taj', year: '2024', project: 'doctor-strange-in-the-multiverse-of-madness', sides: 'Sorcerers vs. the Scarlet Witch', result: 'Wanda wins.', weight: 'Shows how far she is beyond everyone else.' },
  { name: 'War with Talokan', year: '2025', project: 'black-panther-wakanda-forever', sides: 'Wakanda vs. Talokan', result: 'Shuri spares Namor.', weight: 'Turns two vibranium powers into uneasy allies.' },
  { name: 'Galactus in New York', year: '1960s, Earth-828', project: 'fantastic-four-first-steps', sides: 'Fantastic Four vs. Galactus', result: 'He is sent to the far edge of space.', weight: 'Reveals Franklin’s power.' },
  { name: 'The Void in New York', year: '2027', project: 'thunderbolts', sides: 'Thunderbolts vs. the Void', result: 'Bob is pulled back by his friends.', weight: 'Creates the New Avengers.' },
  { name: 'Roosevelt Island', year: '2028', project: 'spider-man-brand-new-day', sides: 'Spider-Man vs. the Hand and Jean Grey', result: 'Jean chooses to stop.', weight: 'Exposes Damage Control.' },
];

export const rosters: { year: string; name: string; project: string; members: string[]; note: string }[] = [
  { year: '2012', name: 'The original six', project: 'the-avengers', members: ['tony-stark', 'steve-rogers', 'thor', 'bruce-banner', 'natasha-romanoff', 'clint-barton'], note: 'Brought together by Fury, united by Coulson’s death.' },
  { year: '2015', name: 'The second team', project: 'avengers-age-of-ultron', members: ['steve-rogers', 'natasha-romanoff', 'sam-wilson', 'james-rhodes', 'wanda-maximoff', 'vision'], note: 'Trained at the new compound after Sokovia. It lasts a year.' },
  { year: '2016', name: 'The split', project: 'captain-america-civil-war', members: ['steve-rogers', 'tony-stark', 'bucky-barnes', 'sam-wilson', 'peter-parker', 'tchalla', 'scott-lang', 'clint-barton'], note: 'Two sides, several recruits and no winner.' },
  { year: '2018–2023', name: 'The survivors', project: 'avengers-endgame', members: ['natasha-romanoff', 'steve-rogers', 'james-rhodes', 'nebula', 'rocket', 'carol-danvers', 'okoye'], note: 'Natasha coordinates what is left from the compound.' },
  { year: '2023', name: 'Everyone', project: 'avengers-endgame', members: ['tony-stark', 'steve-rogers', 'thor', 'carol-danvers', 'stephen-strange', 'peter-parker', 'wanda-maximoff', 'tchalla', 'sam-wilson', 'scott-lang', 'peter-quill', 'valkyrie'], note: 'The only time all of them fight together.' },
  { year: '2027', name: 'The New Avengers', project: 'thunderbolts', members: ['yelena-belova', 'bucky-barnes', 'john-walker', 'ava-starr', 'red-guardian', 'bob-reynolds'], note: 'A public relations emergency that turned into a team.' },
  { year: '2027–2028', name: 'Sam’s Avengers', project: 'captain-america-brave-new-world', members: ['sam-wilson', 'joaquin-torres'], note: 'Being assembled off screen. The Doomsday cast descriptions also call Shang-Chi and Ant-Man Avengers, but the full roster has not been shown.' },
];
