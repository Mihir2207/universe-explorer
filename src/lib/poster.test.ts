import { expect, it } from 'vitest';
import { twoLines } from './poster';
import { previewTags, previews } from './previews';
import { ROUND, questions } from '../data/quiz';
import { resolve } from './library';

it('splits a long comment near the middle and keeps every word', () => {
  expect(twoLines('Short', () => true)).toEqual(['Short']);
  const [a, b] = twoLines('I will need a few days to recover from that one', () => false);
  expect(`${a} ${b}`).toBe('I will need a few days to recover from that one');
  expect(Math.abs(a.length - b.length)).toBeLessThan(10);
});
it('escapes preview text and uses full addresses', () => {
  const html = previewTags({ ...previews[0], title: 'A "b" <c>' });
  expect(html).toContain('A &quot;b&quot; &lt;c>');
  expect(html).toMatch(/og:image" content="https:\/\//);
});
it('has enough quiz questions, with distinct answers and working links', () => {
  expect(questions.length).toBeGreaterThanOrEqual(ROUND * 2);
  expect(questions.filter((q) => new Set(q.a).size !== 4 || !q.see.length)).toEqual([]);
  expect(questions.flatMap((q) => q.see).filter((i) => !resolve(i))).toEqual([]);
});
