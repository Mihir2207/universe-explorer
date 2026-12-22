# MCU Universe Explorer

An unofficial, interactive guide to the Marvel Cinematic Universe, from *Iron Man* (2008) to *Avengers: Doomsday* (2026) and what Marvel has announced after it. It covers 73 titles, 103 characters, and the stones, organizations, events and universes that link them. Every connection has a written reason.

React 19, TypeScript, Vite, Tailwind CSS 4, Motion, React Router, d3-force and Lucide.

## Run it

Requires Node 20.19 or later.

```bash
npm install
cp .env.example .env   # optional, see below
npm run dev
```

| Command | Does |
| --- | --- |
| `npm run dev` | Development server, including the image API |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serves the production build, including the image API |
| `npm test` | Content integrity and unit tests |
| `npm run test:e2e` | Visits every route in Chrome and tries each feature. Build first. Set `CHROME_PATH` if Chrome is not installed in the usual place. Add `-- --shots` for screenshots in `.shots/` |

## Pictures (TMDB)

The site works without a key and shows its own abstract artwork. To load real posters, backdrops and cast portraits:

1. Create a free account at [themoviedb.org](https://www.themoviedb.org) and request a key under Settings, API.
2. Put either the read access token or the API key in `.env` as `TMDB_API_TOKEN`.
3. Restart the dev server.

| Variable | Required | Notes |
| --- | --- | --- |
| `TMDB_API_TOKEN` | No | Read only on the server. Never add a `VITE_` prefix, because that would publish it in the browser bundle. |

The browser calls `/api/tmdb`, and `server/tmdb.ts` calls TMDB. It allows only title and person searches and accepts only exact name matches, so a missing picture falls back to artwork and never to the wrong film. Character images are photos of the actor, described as such in the alt text. Check TMDB's terms before any commercial use.

## Deploy

**Vercel:** import the repository. `vercel.json` sets the build, SPA routing and caching, and `api/tmdb.ts` becomes a Node function. Add `TMDB_API_TOKEN` under Settings, Environment Variables, then redeploy.

**Netlify:** import the repository. `netlify.toml` covers the same, with `netlify/functions/tmdb.ts`. Add the variable under Site configuration, Environment variables.

**GitHub Pages:** `.github/workflows/pages.yml` tests, builds and publishes every push to `main`. Pages cannot run the image function, so this version always uses the abstract artwork.

## Structure

```
server/tmdb.ts      TMDB lookup shared by dev, Vercel and Netlify
src/data/           All content, typed. projects/ is split by phase
src/lib/library.ts  Links, graph edges and search, derived from the data
src/lib/progress.ts Watch progress behind a storage adapter
src/lib/art.ts      Image loading
src/components/     Shared interface, graph, diagrams and canvas
src/pages/          One file per route, loaded on demand
scripts/smoke.mjs   Browser test
```

**Add a title:** add an object to the right file in `src/data/projects/`. Routes, timeline, search, map and forward links follow from it. `prev` holds the earlier titles it depends on and why. "What it leads to" is derived, so never write it twice. `npm test` fails on any broken reference.

**Keeping it current:** for each new release, fill in its entry in `src/data/projects/`, remove `upcoming`, and set `spoilers: true` for the first weeks so the story stays hidden. Put what the film shows for a character in its `after` option. Update `asOf` in `secretwars.ts` and `next.ts` whenever they change. The Road to Secret Wars page (`/secret-wars`) is the countdown hub until that film opens.

**Link previews:** the text is in `src/lib/previews.ts`, along with `SITE`, the public address. Change `SITE` if you move to another domain. `node scripts/og.mjs` redraws the pictures.

**Posters and score cards:** drawn in the browser by `src/lib/poster.ts`. Nothing a visitor types leaves their device.

**Add accounts:** implement `ProgressAdapter` (load, save, subscribe) against your backend and pass it to `createProgressStore`. Async sources already work, and no component changes.

## Accuracy

- Text is original commentary. Nothing is quoted from scripts.
- Facts about 2026 releases were checked on December 13, 2026, mostly against Wikipedia. Earlier titles were written from general knowledge and have not been individually fact-checked against a source.
- In-universe dates are often not official. Uncertain ones are marked approximate.
- Continuity is labeled main, another universe, or disputed. Secret Wars claims are labeled official, reported, in the comics, or theory.

## Release checklist

- [ ] `npm test`, `npm run build` and `npm run test:e2e` pass
- [ ] `TMDB_API_TOKEN` is set on the host, and posters appear
- [ ] `/title/iron-man` loads directly by URL on the deployed site
- [ ] Timeline switches order, and filters survive a reload
- [ ] Map opens a node and lists reasons
- [ ] Watched and saved titles survive a reload
- [ ] Search opens with `/` and works with the keyboard
- [ ] The Secret Wars and What's next "last checked" dates are current

Not affiliated with or endorsed by Marvel, Disney or Sony. This product uses the TMDB API but is not endorsed or certified by TMDB.
