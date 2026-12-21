/** Redraws the link preview pictures in public/og. Only needed after changing their design: `node scripts/og.mjs`. */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
const server = await (await createServer({ server: { port: 4330 }, logLevel: 'error' })).listen();
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), page = await browser.newPage();
await page.goto('http://localhost:4330/'); await page.waitForSelector('h1');
for (const [name, lines, sub, palette] of [['home', ['THE MCU,', 'CONNECTED'], 'Timelines, characters, and why it all links together', 'ember'], ['before-doomsday', ['AVENGERS:', 'DOOMSDAY'], 'What happened, with spoilers hidden, and a poster to share', 'doom'], ['quiz', ['MCU', 'QUIZ'], 'Can you get 10 out of 10?', 'ember']]) {
  const url = await page.evaluate(async (a) => (await import('/scripts/og-draw.ts')).drawPreview(...a), [lines, sub, palette]);
  const data = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`public/og/${name}.jpg`, data); console.log(name, Math.round(data.length / 1024), 'KB');
}
await browser.close(); await server.close(); process.exit(0);
