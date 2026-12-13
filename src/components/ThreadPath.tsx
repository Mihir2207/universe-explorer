import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { Thread } from '../data/threads';
import { projectById } from '../data/projects';
import { Poster } from './Art';

/** One story told as a chain, with the reason for each link written on the link itself. */
export function ThreadPath({ thread: t, onPick }: { thread: Thread; onPick: (id: string) => void }) {
  return (
    <ol className="relative">
      {t.steps.map((s, i) => {
        const p = projectById.get(s.id)!;
        return (
          <motion.li key={t.id + s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.09, duration: 0.45 }} className="relative grid grid-cols-[5.5rem_1fr] gap-5 pb-12 last:pb-0 sm:grid-cols-[7rem_1fr] sm:gap-8">
            {i < t.steps.length - 1 && (
              <svg aria-hidden className="absolute left-[2.75rem] top-10 h-full w-2 -translate-x-1/2 overflow-visible sm:left-14" preserveAspectRatio="none" viewBox="0 0 8 100">
                <motion.line x1="4" y1="0" x2="4" y2="100" stroke={t.color} strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.09 + 0.3 }} className="dash" />
              </svg>
            )}
            <Link to={`/title/${p.id}`} tabIndex={-1} aria-hidden className="relative z-[1] self-start overflow-hidden rounded-md border border-line transition hover:scale-105"><Poster project={p} /></Link>
            <div className="self-center">
              <p className="text-sm text-mute">{p.release.slice(0, 4)}</p>
              <h3 className="mt-0.5 text-2xl sm:text-3xl"><Link to={`/title/${p.id}`} className="hover:text-gold-light">{p.title}</Link></h3>
              <p className="mt-2 max-w-xl text-lg text-fg/85">{s.why}</p>
              <button type="button" onClick={() => onPick(`p:${p.id}`)} className="mt-1 min-h-10 text-sm font-medium text-mute underline underline-offset-4 hover:text-fg">Everything connected to this</button>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
