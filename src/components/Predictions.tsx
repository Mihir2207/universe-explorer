import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { contenders } from '../data/secretwars';
import { characterById } from '../data/characters';
import { drawPredictions } from '../lib/poster';
import { Portrait } from './Art';
import { ShareImage, siteName } from './Share';
import { buttonClass } from './ui';

type Pick = 'lives' | 'falls';
interface Saved { picks: Record<string, Pick>; hero: string }
const KEY = 'secret-wars-predictions';
const load = (): Saved => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? ''); if (v && typeof v.picks === 'object') return { picks: v.picks, hero: typeof v.hero === 'string' ? v.hero : '' }; } catch { /* nothing saved yet */ } return { picks: {}, hero: '' }; };
const label = (id: string) => contenders.find((c) => c.id === id)?.label ?? id;

/** Who survives Secret Wars? Picks are kept on this device only. */
export function Predictions() {
  const [{ picks, hero }, setState] = useState<Saved>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ picks, hero })); } catch { /* private mode */ } }, [picks, hero]);
  const choose = (id: string, v: Pick) => setState((s) => { const next = { ...s.picks }; if (next[id] === v) delete next[id]; else next[id] = v; return { picks: next, hero: s.hero === id && next[id] === 'falls' ? '' : s.hero }; });
  const crown = (id: string) => setState((s) => ({ picks: s.picks[id] === 'falls' ? { ...s.picks, [id]: 'lives' } : s.picks, hero: s.hero === id ? '' : id }));
  const lives = contenders.filter((c) => picks[c.id] === 'lives').map((c) => c.label), falls = contenders.filter((c) => picks[c.id] === 'falls').map((c) => c.label);
  const count = lives.length + falls.length;
  const draw = useCallback((c: CanvasRenderingContext2D) => drawPredictions(c, { lives, falls, hero: hero ? label(hero) : undefined }, siteName()), [lives.join(), falls.join(), hero]); // eslint-disable-line
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_22rem]">
      <div>
        <p className="mb-5 text-sm text-mute">{count} of {contenders.length} picked{hero ? `, hero: ${label(hero)}` : ''}. Who is in the film has not been announced, so these are guesses, kept on this device only.</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {contenders.map(({ id, label: name, unclear }) => {
            const c = characterById.get(id)!, p = picks[id];
            return (
              <li key={id} className={`overflow-hidden rounded-lg border bg-panel transition ${p === 'lives' ? 'border-[#3fcf8e]/70' : p === 'falls' ? 'border-[#ff5a6e]/70' : 'border-line'}`}>
                <div className="relative"><div className={`aspect-[4/3] overflow-hidden transition ${p === 'falls' ? 'grayscale' : ''}`}><Portrait character={c} /></div>
                  <button type="button" onClick={() => crown(id)} aria-pressed={hero === id} aria-label={`Make ${name} the hero of the film`} title="Hero of the film" className={`absolute right-2 top-2 grid size-10 place-items-center rounded-full backdrop-blur ${hero === id ? 'bg-gold text-ink' : 'bg-ink/70 text-fg'}`}><Star size={18} fill={hero === id ? 'currentColor' : 'none'} /></button></div>
                <div className="p-3"><p className="font-display text-lg font-bold leading-tight">{name}</p>{unclear && <p className="text-xs text-mute">Fate after Doomsday unclear</p>}
                  <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label={`${name}: survives or falls`}>
                    <button type="button" aria-pressed={p === 'lives'} onClick={() => choose(id, 'lives')} className={`min-h-10 rounded text-sm font-semibold ${p === 'lives' ? 'bg-[#1f9d63] text-white' : 'border border-line text-mute hover:text-fg'}`}>Survives</button>
                    <button type="button" aria-pressed={p === 'falls'} onClick={() => choose(id, 'falls')} className={`min-h-10 rounded text-sm font-semibold ${p === 'falls' ? 'bg-[#c23a4e] text-white' : 'border border-line text-mute hover:text-fg'}`}>Falls</button>
                  </div></div>
              </li>
            );
          })}
        </ul>
        {count > 0 && <button type="button" onClick={() => setState({ picks: {}, hero: '' })} className={`${buttonClass.ghost} mt-6`}><RotateCcw size={18} />Start again</button>}
      </div>
      <div className="lg:sticky lg:top-24">
        {count >= 3 ? <ShareImage draw={draw} fileName="secret-wars-predictions" alt={`Prediction card: survives ${lives.join(', ') || 'no one'}; falls ${falls.join(', ') || 'no one'}`} />
          : <div className="mx-auto grid aspect-[9/16] w-full max-w-sm place-items-center rounded-xl border border-dashed border-line p-8 text-center text-mute">Make at least three picks to get your card.</div>}
      </div>
    </div>
  );
}
