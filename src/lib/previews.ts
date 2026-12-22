/** What chat and social apps show when a link is shared. They do not run JavaScript, so this is written into the HTML at build time. */
export const SITE = 'https://universe-explorer-nine.vercel.app';
export interface Preview { path: string; title: string; text: string; image: string; alt: string }
export const previews: Preview[] = [
  { path: '', title: 'MCU Universe Explorer', text: 'An unofficial, interactive guide to the Marvel Cinematic Universe: every film and series, its characters, how they connect, and what comes next.', image: 'home', alt: 'The MCU, connected. Glowing timelines meeting at one bright point.' },
  { path: 'secret-wars', title: 'The road to Avengers: Secret Wars', text: 'The countdown to Avengers: Secret Wars: what is known, what is only reported, how to catch up, and a poster to share.', image: 'secret-wars', alt: 'The road to Secret Wars. A patchwork planet glowing purple and gold.' },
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
