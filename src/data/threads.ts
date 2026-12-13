/** Curated story threads for the connection map. Each step after the first says why it follows. */
export interface Thread { id: string; title: string; blurb: string; color: string; steps: { id: string; why: string }[] }
export const threads: Thread[] = [
  { id: 'tony', title: 'Tony Stark and the Avengers', color: '#e62429', blurb: 'One man’s guilt builds a team, breaks it and saves everyone.', steps: [
    { id: 'iron-man', why: 'Tony takes responsibility for his weapons, and Fury notices.' },
    { id: 'the-avengers', why: 'Fury’s offer becomes a team. Tony flies through the portal and sees what is waiting.' },
    { id: 'avengers-age-of-ultron', why: 'Afraid of another invasion, Tony builds a machine to prevent it. The machine is Ultron.' },
    { id: 'captain-america-civil-war', why: 'The dead of Sokovia convince Tony he needs limits. Steve disagrees, and the team breaks.' },
    { id: 'avengers-infinity-war', why: 'Thanos arrives to find the Avengers divided, and wins.' },
    { id: 'avengers-endgame', why: 'Tony solves time travel and gives his life to finish what he started.' }] },
  { id: 'loki', title: 'Loki and the multiverse', color: '#22c069', blurb: 'From wanting a throne to being stuck on one.', steps: [
    { id: 'thor', why: 'Loki learns the truth about his birth and tries to earn a crown.' },
    { id: 'the-avengers', why: 'After falling from Asgard he is sent by Thanos to conquer Earth.' },
    { id: 'avengers-endgame', why: 'The time heist goes wrong, and the captured Loki of 2012 escapes.' },
    { id: 'loki-season-1', why: 'The TVA arrests him for leaving his timeline. Sylvie frees the multiverse.' },
    { id: 'loki-season-2', why: 'The freed branches are too much for the Loom, so Loki takes its place.' },
    { id: 'avengers-doomsday', why: 'Tom Hiddleston says his role in Doomsday begins from that point.' }] },
  { id: 'wanda', title: 'Wanda’s losses', color: '#ff4d6d', blurb: 'Grief with the power to rewrite reality.', steps: [
    { id: 'avengers-age-of-ultron', why: 'Wanda loses her brother and joins the Avengers. Vision is born.' },
    { id: 'captain-america-civil-war', why: 'Her mistake in Lagos leads to the Accords. She and Vision grow close.' },
    { id: 'avengers-infinity-war', why: 'She has to kill Vision, then watches Thanos do it again.' },
    { id: 'wandavision', why: 'Unable to bury him, she creates a new life for them both, and two sons.' },
    { id: 'doctor-strange-in-the-multiverse-of-madness', why: 'She hears her sons in another universe, and the Darkhold shows her how to get there.' },
    { id: 'vision-quest', why: 'Her family is reunited without her, until Doom wakes her.' }] },
  { id: 'strange', title: 'Strange’s rule-breaking', color: '#ff9d3c', blurb: 'Every shortcut sends a bill.', steps: [
    { id: 'doctor-strange', why: 'Strange reads the forbidden pages and gets away with it.' },
    { id: 'avengers-infinity-war', why: 'He sees fourteen million futures and gives up the Time Stone for the one that works.' },
    { id: 'spider-man-no-way-home', why: 'He agrees to a risky spell for Peter and opens the way to other universes.' },
    { id: 'doctor-strange-in-the-multiverse-of-madness', why: 'He learns what his variants destroyed, and is told he has caused an incursion himself.' }] },
  { id: 'quantum', title: 'Down the Quantum Realm', color: '#b46bff', blurb: 'The smallest place in the MCU and the door to everything.', steps: [
    { id: 'ant-man', why: 'Scott shrinks too far and comes back, which should be impossible.' },
    { id: 'ant-man-and-the-wasp', why: 'His link to Janet makes a rescue possible. The Snap then strands him.' },
    { id: 'avengers-endgame', why: 'Five hours inside equal five years outside, which gives the Avengers time travel.' },
    { id: 'ant-man-quantumania', why: 'Janet’s secret comes out: someone called Kang was exiled there.' },
    { id: 'loki-season-2', why: 'The TVA looks for another variant of Kang, while keeping watch on the rest.' }] },
  { id: 'four', title: 'Three universes meet', color: '#4aa8ff', blurb: 'How the Fantastic Four and X-Men reach the Avengers’ door.', steps: [
    { id: 'the-marvels', why: 'Monica is stranded in a universe with a Beast, the first X-Men link of the saga.' },
    { id: 'deadpool-and-wolverine', why: 'Earth-10005, home of the Fox X-Men, is saved from decay.' },
    { id: 'captain-america-brave-new-world', why: 'Sterns warns Sam that other worlds are coming.' },
    { id: 'thunderbolts', why: 'Fourteen months later, a ship marked with a 4 enters Earth-616.' },
    { id: 'fantastic-four-first-steps', why: 'Shows who is on that ship, and that Doom has met their son.' },
    { id: 'avengers-doomsday', why: 'The published premise brings all three universes together.' }] },
  { id: 'shield', title: 'The shield', color: '#f5c542', blurb: 'Who gets to be Captain America?', steps: [
    { id: 'captain-america-the-first-avenger', why: 'Steve Rogers is given the serum and then the shield.' },
    { id: 'captain-america-the-winter-soldier', why: 'He meets Sam and discovers that Bucky is alive.' },
    { id: 'captain-america-civil-war', why: 'He leaves the shield behind to protect Bucky.' },
    { id: 'avengers-endgame', why: 'An old Steve offers it to Sam.' },
    { id: 'the-falcon-and-the-winter-soldier', why: 'Sam gives it up, sees what Walker does with it and takes it back.' },
    { id: 'captain-america-brave-new-world', why: 'Sam is asked to rebuild the Avengers.' },
    { id: 'thunderbolts', why: 'Bucky and Walker end up on a rival team.' }] },
  { id: 'widow', title: 'The Widows', color: '#e0e0e6', blurb: 'One sister’s ending is the other’s beginning.', steps: [
    { id: 'iron-man-2', why: 'Natasha arrives undercover.' },
    { id: 'captain-america-civil-war', why: 'She lets Steve go and becomes a fugitive.' },
    { id: 'black-widow', why: 'In hiding, she finds Yelena and destroys the Red Room.' },
    { id: 'avengers-endgame', why: 'She dies for the Soul Stone.' },
    { id: 'hawkeye', why: 'Yelena comes for Clint and learns the truth.' },
    { id: 'thunderbolts', why: 'Still grieving, Yelena finds a team that needs her.' }] },
];
