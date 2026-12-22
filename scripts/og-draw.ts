import { fontsReady, paintStrands } from '../src/lib/poster';
import type { Palette } from '../src/lib/palettes';
import { paintBattleworld } from '../src/lib/battleworld';

/** 1200x630 picture for link previews. */
export async function drawPreview(lines: string[], sub: string, palette: Palette): Promise<string> {
  await fontsReady();
  const el = document.createElement('canvas'); el.width = 1200; el.height = 630;
  const c = el.getContext('2d')!, doom = palette === 'doom', battle = palette === 'battle';
  c.fillStyle = battle ? '#08060d' : doom ? '#050a07' : '#08090d'; c.fillRect(0, 0, 1200, 630);
  if (battle) paintBattleworld(c, { w: 1200, h: 630, cx: 930, cy: 300, R: 210, spin: 0.9, time: 0 }); else paintStrands(c, 1200, 630, 930, 250, palette, 70);
  const g = c.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, battle ? 'rgba(8,6,13,.9)' : doom ? 'rgba(5,10,7,.9)' : 'rgba(8,9,13,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1200, 630);
  const t = c.createLinearGradient(0, 130, 0, 480); t.addColorStop(0, '#f6fbf7'); t.addColorStop(1, battle ? '#d9b25e' : doom ? '#4fb67c' : '#ecd08a'); c.fillStyle = t;
  c.font = '900 190px "Big Shoulders Variable"'; lines.forEach((l, i) => c.fillText(l, 70, 265 + i * 170));
  c.fillStyle = '#f4f2ee'; c.font = '600 34px "Instrument Sans Variable"'; c.fillText(sub, 74, 530);
  c.fillStyle = 'rgba(244,242,238,.6)'; c.font = '500 24px "Instrument Sans Variable"'; c.fillText('Unofficial fan guide', 74, 574);
  return el.toDataURL('image/jpeg', 0.86);
}
