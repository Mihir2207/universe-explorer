/** What chat and social apps show when a link is shared. They do not run JavaScript, so this is written into the HTML at build time. */
export const SITE = 'https://universe-explorer-nine.vercel.app';
export interface Preview { path: string; title: string; text: string; image: string; alt: string }
export const previews: Preview[] = [
  { path: '', title: 'MCU Universe Explorer', text: 'An unofficial, interactive guide to the Marvel Cinematic Universe: every film and series, its characters, how they connect, and what comes next.', image: 'home', alt: 'The MCU, connected. Glowing timelines meeting at one bright point.' },
  { path: 'before-doomsday', title: 'Avengers: Doomsday: what to know and what happened', text: 'Avengers: Doomsday is in cinemas. What to know, what happened with spoilers hidden, and a poster to share once you have seen it.', image: 'before-doomsday', alt: 'Avengers: Doomsday. Green timelines meeting at one bright point.' },
  { path: 'quiz', title: 'MCU quiz: can you get 10 out of 10?', text: 'Ten questions about the Marvel Cinematic Universe, different every time.', image: 'quiz', alt: 'MCU quiz. Can you get 10 out of 10?' },
];
export function previewTags(p: Preview, site = SITE) {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const meta = (key: 'name' | 'property', k: string, v: string) => `<meta ${key}="${k}" content="${esc(v)}" />`;
  return [
    `<title>${esc(p.title)}</title>`, meta('name', 'description', p.text), meta('property', 'og:type', 'website'), meta('property', 'og:site_name', 'MCU Universe Explorer'),
    meta('property', 'og:title', p.title), meta('property', 'og:description', p.text), meta('property', 'og:url', `${site}/${p.path}`),
    meta('property', 'og:image', `${site}/og/${p.image}.jpg`), meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630'), meta('property', 'og:image:alt', p.alt),
    meta('name', 'twitter:card', 'summary_large_image'),
  ].join('\n    ');
}
