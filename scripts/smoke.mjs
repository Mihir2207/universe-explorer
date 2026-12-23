/** Drives the production build in Chrome: every route, then each interactive feature. Run `npm run build` first. */
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';

const server = await preview({ preview: { port: 4319, strictPort: true }, logLevel: 'error' });
const base = 'http://localhost:4319';
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const problems = [], passed = [];
const check = (name, ok, extra = '') => { (ok ? passed : problems).push(`${name} ${ok ? '' : extra}`); };
/** Waits for lazy pages and transitions, and still reports false if the thing never appears. */
const seen = (loc) => loc.first().waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false);
const watch = (page) => {
  // Vercel serves this script only on its own hosting
  void page.route('**/_vercel/insights/**', (r) => r.fulfill({ contentType: 'application/javascript', body: '' }));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`console ${page.url()}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => problems.push(`pageerror ${page.url()}: ${e.message}`));
};
const shots = process.argv.includes('--shots');
if (shots) mkdirSync('.shots', { recursive: true });

// Collect ids from the data source so new content is covered automatically.
const ids = (files, re) => files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(re)].map((m) => m[1]));
const titles = ids(readdirSync('src/data/projects').filter((f) => f !== 'index.ts').map((f) => `src/data/projects/${f}`), /^\s+id: '([^']+)', title/gm);
const chars = ids(['src/data/characters.ts'], /^c\('([^']+)'/gm), codex = ids(['src/data/entities.ts'], /^\{ id: '([^']+)'/gm);
const guides = ['start', 'glossary', 'credits', 'easter-eggs', 'battles', 'avengers', 'organizations', 'universes', 'next', 'faq'];
const main = ['/', '/timeline', '/timeline?order=chrono', '/titles', '/characters', '/map', '/map?view=all', '/map?node=c:loki', '/infinity-saga', '/multiverse-saga', '/secret-wars', '/compare', '/watchlist', '/quiz', '/search?q=loki', ...guides.map((g) => `/guide/${g}`)];
const routes = [...main, ...titles.map((i) => `/title/${i}`), ...chars.map((i) => `/character/${i}`), ...codex.map((i) => `/codex/${i}`)];

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await ctx.newPage(); watch(page);
const links = new Set();
for (const r of routes) {
  await page.goto(base + r); await page.waitForSelector('h1');
  if ((await page.title()).startsWith('Page not found') || (await page.title()).startsWith('Not found')) problems.push(`404 ${r}`);
  for (const h of await page.$$eval('a[href^="/"]', (a) => a.map((x) => x.getAttribute('href').split('#')[0]))) links.add(h);
}
const known = new Set(routes.map((r) => r.split('?')[0]));
check('every internal link leads to a known route', [...links].every((l) => known.has(l.split('?')[0])), [...links].filter((l) => !known.has(l.split('?')[0])).join(', '));
await page.goto(`${base}/nope`); check('unknown address shows the 404 page', await seen(page.getByText('This branch was pruned')));

// home year ranges open the timeline for those years
await page.goto(`${base}/`); await page.getByRole('link', { name: 'Titles released 2008–2012' }).click();
check('year range opens filtered timeline', await seen(page.getByText(/^6 of \d+ titles, released 2008–2012$/)) && (await page.locator('article h3').last().innerText()) === 'The Avengers', page.url());

// the main menu leads to what comes next
await page.goto(`${base}/`); await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'What’s next' }).click();
check('what’s next opens with Secret Wars', await seen(page.getByRole('heading', { name: 'Avengers: Secret Wars', level: 3 })), page.url());

// spoilers stay hidden until asked for
await page.goto(`${base}/title/avengers-doomsday`); await page.getByRole('heading', { name: 'The story' }).waitFor();
const hidden = !(await page.getByText('Doom kills him').count());
await page.locator('#story').getByRole('button', { name: 'Show spoilers' }).click();
check('film spoilers hidden until asked', hidden && await seen(page.getByText(/Doom kills him/)));
await page.goto(`${base}/character/thor`); await page.getByRole('heading', { name: 'After Avengers: Doomsday' }).waitFor();
check('character spoiler hidden', !(await page.getByText(/Killed by Doom/).count()));

// timeline
await page.goto(`${base}/timeline`);
const first = () => page.locator('article h3').first().innerText();
check('release order starts with Iron Man', (await first()) === 'Iron Man');
await page.getByRole('button', { name: 'Story order' }).click();
check('story order starts with Eyes of Wakanda', await seen(page.locator('article').first().getByRole('heading', { name: 'Eyes of Wakanda' })));
await page.getByLabel('Format', { exact: true }).locator('visible=true').last().selectOption('movie'); await page.getByLabel('Phase', { exact: true }).locator('visible=true').last().selectOption('1');
const six = () => page.waitForFunction(() => document.querySelectorAll('article').length === 6, null, { timeout: 4000 }).then(() => true, () => false);
check('filters combine', await six(), String(await page.locator('article').count()));
await page.getByRole('button', { name: 'Read the story' }).first().click();
check('entry expands', await seen(page.getByText('After the credits').first()));
await page.reload(); await page.waitForSelector('article'); check('filters survive a reload', await six());
await page.getByRole('button', { name: 'Clear filters' }).click();
await page.getByLabel('Character', { exact: true }).locator('visible=true').last().selectOption('loki'); await page.waitForTimeout(600);
check('a quick change after clearing keeps only the new filter', new URL(page.url()).search === '?who=loki', page.url());
check('character filter works', (await page.locator('article').count()) > 4);

// tracking
await page.goto(`${base}/title/iron-man`);
await page.getByRole('button', { name: 'Mark as watched' }).click(); await page.getByRole('button', { name: 'Add to watchlist' }).click();
await page.goto(`${base}/watchlist`); await page.reload(); await page.waitForSelector('h1');
check('progress persists', await seen(page.getByText('You have watched 1 of')));
check('watchlist lists the saved title', await seen(page.getByRole('link', { name: 'Iron Man', exact: true })));
await page.getByRole('button', { name: 'Reset progress' }).click(); await page.getByRole('button', { name: 'Remove it' }).click();
check('reset clears progress', await seen(page.getByText('Your watchlist is empty')));

// search
await page.goto(base); await page.waitForSelector('h1'); await page.keyboard.press('/');
await page.getByRole('combobox').fill('kingpin'); await page.keyboard.press('Enter');
await page.waitForURL('**/character/wilson-fisk'); check('search opens a result from the keyboard', true);

// map
await page.goto(`${base}/map?view=all`); const nodes = page.locator('svg [role=button]'); await nodes.first().waitFor();
const n0 = await nodes.count(); check('full map draws the whole library', n0 > 180, String(n0));
await page.getByRole('button', { name: 'Characters', exact: true }).click(); check('map legend filters', (await nodes.count()) < n0);
await page.goto(`${base}/map?node=c:loki`); await page.getByRole('region', { name: 'Connections of Loki Laufeyson' }).getByRole('button', { name: /^Thor: / }).first().click();
check('picking a connection moves the map', /node=p/.test(page.url()), page.url());
await page.goto(`${base}/map?node=c:loki`); await page.locator('svg [role=button][aria-label^="Sylvie"]').click();
check('clicking a node opens it', /sylvie/.test(page.url()), page.url());
await page.goto(`${base}/map`); await page.getByRole('button', { name: 'Loki and the multiverse' }).click(); check('threads switch', await seen(page.getByRole('heading', { name: 'Loki and the multiverse' })));

// other controls
await page.goto(`${base}/infinity-saga`); await page.getByRole('tab', { name: 'Soul' }).click(); check('stone explorer switches', await seen(page.getByRole('heading', { name: 'Soul Stone' })));
await page.goto(`${base}/secret-wars`); await page.getByRole('heading', { name: 'Where Doomsday left things' }).waitFor(); const swHidden = !(await page.getByText('Doom remade what was left').count());
await page.locator('#doomsday').getByRole('button', { name: 'Show spoilers' }).click(); check('Secret Wars page hides Doomsday spoilers until asked', swHidden && await seen(page.getByText(/Doom remade what was left/)));
await page.goto(`${base}/before-doomsday`); check('old Doomsday address goes to the film page', await page.waitForURL(/\/title\/avengers-doomsday$/, { timeout: 5000 }).then(() => true, () => false), page.url());
await page.goto(`${base}/secret-wars`);
await page.getByRole('button', { name: 'Save unwatched essentials' }).click(); await page.goto(`${base}/watchlist`); check('essentials can be saved at once', await seen(page.getByRole('button', { name: /Watchlist \(1\d\)/ })));

// poster maker
await page.goto(`${base}/secret-wars`); const poster = page.getByRole('img', { name: /^Poster reading/ }); await poster.waitFor();
const before = await poster.getAttribute('src');
const changed = async (old) => { try { await page.waitForFunction((o) => { const s = document.querySelector('img[alt^="Poster reading"]')?.src; return s && s !== o; }, old, { timeout: 5000 }); return true; } catch { return false; } };
for (const d of ['Eclipse', 'Collision', 'Incursion', 'Portal', 'Shattered', 'Cosmos', 'Battleworld']) { const old = await poster.getAttribute('src'); await page.getByRole('button', { name: d, exact: true }).click(); check(`poster design ${d}`, await changed(old)); }
await page.getByRole('button', { name: 'I’ll be there' }).click(); await page.getByLabel('Your name (optional)').fill('Sam'); await page.waitForTimeout(700);
check('poster is 9:16', await poster.evaluate((i) => i.naturalWidth === 1080 && i.naturalHeight === 1920) && (await poster.getAttribute('src')) !== before);
const [saved] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save', exact: true }).click()]);
check('poster saves as a file', saved.suggestedFilename() === 'secret-wars-countdown.jpg');
{ const old = await poster.getAttribute('src'); await page.getByRole('button', { name: 'Landscape (16:9)' }).click(); await changed(old); check('landscape poster is 16:9', await poster.evaluate((i) => i.naturalWidth === 1920 && i.naturalHeight === 1080)); }

// title page section bar, map full screen and list
await page.goto(`${base}/title/avengers-endgame`); await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'Characters' }).click();
check('title section bar follows the page', await page.waitForFunction(() => document.querySelector('[aria-current="true"]')?.textContent === 'Characters', null, { timeout: 4000 }).then(() => true, () => false));
await page.goto(`${base}/map?node=c:loki`); await page.getByRole('button', { name: 'Full screen' }).click();
check('map opens full screen', await seen(page.getByRole('dialog', { name: 'Connection map, full screen' })));
await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'List', exact: true }).click(); check('map shows a list view', await seen(page.getByRole('region', { name: 'Connections of Loki Laufeyson' })));

// predictions
await page.goto(`${base}/secret-wars`); await page.locator('#predict').getByRole('button', { name: 'Show spoilers' }).click();
for (const n of ['Steve Rogers', 'Doctor Doom', 'Shuri']) await page.getByRole('group', { name: `${n}: survives or falls` }).getByRole('button', { name: n === 'Doctor Doom' ? 'Falls' : 'Survives' }).click();
await page.getByRole('button', { name: 'Make Shuri the hero of the film' }).click();
check('prediction card is made', await seen(page.getByRole('img', { name: 'Prediction card: survives Steve Rogers, Shuri; falls Doctor Doom' })));
await page.reload(); await page.locator('#predict').getByRole('button', { name: 'Show spoilers' }).click(); check('predictions are kept on this device', await seen(page.getByText('3 of 19 picked, hero: Shuri.', { exact: false })));

// compare
await page.goto(`${base}/compare?a=steve-rogers&b=bucky-barnes`); check('compare finds shared titles', await seen(page.getByRole('heading', { name: /^Seen together in \d+ titles$/ })));
check('compare shows their direct relationship', await seen(page.getByText('From Steve Rogers’s page').or(page.getByText('From Bucky Barnes’s page')).first()));
await page.getByRole('button', { name: 'Swap the two characters' }).click(); check('compare swaps', await page.waitForURL(/a=bucky-barnes&b=steve-rogers/, { timeout: 4000 }).then(() => true, () => false), page.url());
await page.goto(`${base}/compare?a=groot&b=wong`); check('compare finds a chain on the map', await seen(page.getByRole('heading', { name: /^How the map connects them, in \d+ steps$/ })));

// quiz
await page.goto(`${base}/quiz`); let points = 0;
for (let i = 0; i < 10; i++) { await page.getByText(`Question ${i + 1} of 10`).waitFor(); await page.getByRole('group', { name: 'Answers' }).getByRole('button').first().click(); if (await page.getByText('Correct', { exact: true }).count()) points++; await page.getByRole('button', { name: /Next question|See your score/ }).click(); }
check('quiz counts the score', await seen(page.getByRole('heading', { name: `You got ${points} out of 10` })), `expected ${points}`);
check('quiz makes a score card', await seen(page.getByRole('img', { name: /^Score card/ })));

// link previews
for (const [r, want] of [['/', 'og/home.jpg'], ['/secret-wars', 'og/secret-wars.jpg'], ['/quiz', 'og/quiz.jpg']]) { const html = await (await fetch(base + r)).text(); check(`link preview for ${r}`, html.includes(want) && (await fetch(`${base}/${want}`)).headers.get('content-type') === 'image/jpeg'); }

const theme = () => page.evaluate(() => document.documentElement.dataset.theme ?? 'none');
await page.goto(`${base}/secret-wars`); await page.waitForSelector('h1'); const on = await theme();
await page.getByRole('link', { name: 'Timeline', exact: true }).first().click(); await page.getByRole('heading', { level: 1, name: 'Timeline' }).waitFor(); await page.waitForTimeout(500);
check('purple theme applies only to the Secret Wars page', on === 'battleworld' && (await theme()) === 'none', `${on}, then ${await theme()}`);

// small screens: nothing may overflow sideways, and the drawer must work
for (const [w, h] of [[360, 760], [390, 844], [820, 1180], [1280, 800]]) {
  const p = await (await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 900 })).newPage(); watch(p);
  for (const r of [...main, '/title/avengers-endgame', '/title/doctor-strange-in-the-multiverse-of-madness', '/character/loki', '/character/franklin-richards', '/codex/tva']) {
    await p.goto(base + r); await p.waitForSelector('h1');
    const over = await p.evaluate(() => [...document.querySelectorAll('main *, header *')].filter((e) => { const b = e.getBoundingClientRect(); if (b.width === 0 || b.right <= innerWidth + 1) return false; for (let x = e; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).overflowX !== 'visible') return false; return true; }).slice(0, 2).map((e) => `${e.tagName}.${String(e.className?.baseVal ?? e.className).slice(0, 60)}`));
    if (over.length) problems.push(`overflow at ${w}px on ${r}: ${over}`);
  }
  if (w < 1280) { await p.goto(base); await p.getByRole('button', { name: 'Open menu' }).click(); await p.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Characters' }).click(); await p.waitForURL('**/characters'); check(`menu works at ${w}px`, true); }
  await p.close();
}

if (shots) {
  for (const [tag, w, h] of [['d', 1440, 900], ['m', 390, 844]]) {
    const p = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
    for (const [name, r] of [['home', '/'], ['timeline', '/timeline'], ['titles', '/titles'], ['title', '/title/avengers-endgame'], ['characters', '/characters'], ['character', '/character/loki'], ['threads', '/map'], ['focus', '/map?node=c:wanda-maximoff'], ['all', '/map?view=all'], ['infinity', '/infinity-saga'], ['multiverse', '/multiverse-saga'], ['secretwars', '/secret-wars'], ['watchlist', '/watchlist'], ['search', '/search?q=incursion'], ['quiz', '/quiz']]) {
      await p.goto(base + r); await p.waitForSelector('h1'); await p.waitForTimeout(1400); await p.screenshot({ path: `.shots/${tag}-${name}-top.png` });
      const H = await p.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < H; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
      await p.waitForTimeout(900);
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: `.shots/${tag}-${name}-full.png`, fullPage: true });
    }
    await p.close();
  }
}

await browser.close(); await new Promise((r) => server.httpServer.close(r));
console.log(`${routes.length} routes and ${links.size} distinct links visited, ${passed.length} checks passed`);
if (problems.length) { console.error([...new Set(problems)].slice(0, 40).join('\n')); process.exit(1); }
process.exit(0);
