import { Link } from 'react-router-dom';
import { ordered } from '../data/projects';
import { Poster } from './Art';
import { Reveal } from './ui';

export function PhaseStrip({ phase, title, text }: { phase: number; title: string; text: string }) {
  const list = ordered.release.filter((p) => p.phase === phase);
  return (
    <Reveal className="border-t border-line py-10">
      <div className="grid gap-6 lg:grid-cols-[19rem_1fr] lg:gap-10">
        <div><h3 className="text-3xl">Phase {phase}: {title}</h3><p className="mt-3 text-mute">{text}</p><Link to={`/timeline?phase=${phase}`} className="mt-3 inline-block py-1 font-medium underline decoration-red underline-offset-4">Phase {phase} on the timeline</Link></div>
        <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-3 lg:mx-0 lg:px-0">{list.map((p) => <li key={p.id} className="w-32 shrink-0 snap-start"><Link to={`/title/${p.id}`} aria-label={p.title} className="block overflow-hidden rounded-md border border-line transition hover:border-gold"><Poster project={p} /></Link></li>)}</ul>
      </div>
    </Reveal>
  );
}
