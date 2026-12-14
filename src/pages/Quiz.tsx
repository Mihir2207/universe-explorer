import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { PageHead, RefRow, buttonClass } from '../components/ui';
import { ShareImage, ShareLink, siteName } from '../components/Share';
import { ROUND, questions, rankFor, type Question } from '../data/quiz';
import { drawScore } from '../lib/poster';
import { useTitle } from '../lib/hooks';

function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
type Item = Question & { options: string[] };
const newRound = (): Item[] => shuffle(questions).slice(0, ROUND).map((q) => ({ ...q, options: shuffle(q.a) }));

function Result({ score, again }: { score: number; again: () => void }) {
  const rank = rankFor(score), head = useRef<HTMLHeadingElement>(null);
  const draw = useCallback((c: CanvasRenderingContext2D) => drawScore(c, { score, total: ROUND, rank }, siteName()), [score, rank]);
  useEffect(() => head.current?.focus(), []);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
      <div>
        <h2 ref={head} tabIndex={-1} className="text-5xl outline-none sm:text-6xl">You got {score} out of {ROUND}</h2>
        <p className="mt-4 font-display text-3xl font-bold text-gold-light">{rank}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={again} className={buttonClass.primary}><RotateCcw size={18} />Play again</button>
          <ShareLink path="quiz" title="MCU quiz" text={`I got ${score} out of ${ROUND} on this MCU quiz. Can you beat it?`}>Challenge a friend</ShareLink>
          <Link to="/before-doomsday" className={buttonClass.gold}>Prepare for Doomsday</Link>
        </div>
      </div>
      <ShareImage draw={draw} fileName="mcu-quiz-score" alt={`Score card: ${score} out of ${ROUND}, ${rank}`} />
    </div>
  );
}

export default function Quiz() {
  useTitle('MCU quiz');
  const [round, setRound] = useState(newRound), [at, setAt] = useState(0), [picked, setPicked] = useState<string | null>(null), [score, setScore] = useState(0);
  const head = useRef<HTMLHeadingElement>(null), item = round[at];
  const next = () => { setPicked(null); setAt(at + 1); };
  useEffect(() => { if (at) head.current?.focus(); }, [at]);
  return (
    <>
      <PageHead title="MCU quiz">Ten questions, different every time. The answers contain spoilers for films and series already out.</PageHead>
      <div className="wrap pb-20 pt-4">
        {!item ? <Result score={score} again={() => { setRound(newRound()); setAt(0); setPicked(null); setScore(0); }} /> : (
          <div className="max-w-3xl">
            <p className="text-sm text-mute">Question {at + 1} of {ROUND}. Score {score}.</p>
            <div aria-hidden className="mt-3 h-1 rounded bg-line"><div className="h-full rounded bg-red transition-[width] duration-500" style={{ width: `${((at + (picked ? 1 : 0)) / ROUND) * 100}%` }} /></div>
            <h2 ref={head} tabIndex={-1} className="mt-8 text-4xl outline-none sm:text-5xl">{item.q}</h2>
            <div role="group" aria-label="Answers" className="mt-8 grid gap-3 sm:grid-cols-2">
              {item.options.map((o) => {
                const right = o === item.a[0], mine = o === picked;
                return (
                  <button key={o} type="button" disabled={!!picked} onClick={() => { setPicked(o); if (right) setScore(score + 1); }}
                    className={`flex min-h-14 items-center justify-between gap-3 rounded-md border px-4 py-3 text-left font-medium transition disabled:cursor-default ${!picked ? 'border-line bg-panel hover:border-gold' : right ? 'border-[#3fcf8e] bg-[#3fcf8e]/15' : mine ? 'border-red-text bg-red/15' : 'border-line bg-panel text-mute'}`}>
                    {o}{picked && right && <Check aria-label="Correct answer" size={20} className="shrink-0 text-[#8fe6bd]" />}{mine && !right && <X aria-label="Your answer" size={20} className="shrink-0 text-red-text" />}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">{picked && <div className="mt-7"><p className="font-display text-2xl font-bold">{picked === item.a[0] ? 'Correct' : `The answer is ${item.a[0]}`}</p><p className="mt-1.5 text-fg/85">{item.why}</p><RefRow ids={item.see} /></div>}</div>
            {picked && <button type="button" onClick={next} className={`${buttonClass.primary} mt-7`}>{at + 1 === ROUND ? 'See your score' : 'Next question'}<ArrowRight size={18} /></button>}
          </div>
        )}
      </div>
    </>
  );
}
