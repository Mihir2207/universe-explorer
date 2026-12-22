/** For static hosts: gives every route its own HTML file, so direct links return 200. Unknown paths get 404.html. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';

const ids = (file, re) => [...readFileSync(file, 'utf8').matchAll(re)].map((m) => m[1]);
const dir = 'src/data/projects';
const routes = [
  ...['timeline', 'titles', 'characters', 'map', 'infinity-saga', 'multiverse-saga', 'secret-wars', 'compare', 'before-doomsday', 'watchlist', 'search', 'guide', 'quiz'],
  ...['start', 'glossary', 'credits', 'easter-eggs', 'battles', 'avengers', 'organizations', 'universes', 'next', 'faq'].map((g) => `guide/${g}`),
  ...readdirSync(dir).filter((f) => f !== 'index.ts').flatMap((f) => ids(`${dir}/${f}`, /^\s+id: '([^']+)', title/gm)).map((i) => `title/${i}`),
  ...ids('src/data/characters.ts', /^c\('([^']+)'/gm).map((i) => `character/${i}`),
  ...ids('src/data/entities.ts', /^\{ id: '([^']+)'/gm).map((i) => `codex/${i}`),
];
for (const r of [...routes, '404']) { const f = `dist/${r}.html`; mkdirSync(dirname(f), { recursive: true }); if (!existsSync(f)) copyFileSync('dist/index.html', f); /* some pages already have their own link preview */ }
console.log(`${routes.length} route files written`);
