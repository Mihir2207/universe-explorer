import { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { Project } from '../data/types';
import { artConfigured, useArt } from '../lib/art';
import { projectQuery } from './Art';

/**
 * A trailer box for a title page. The picture comes from TMDB, and YouTube is only contacted once the
 * visitor presses play, in a privacy-enhanced player. Hidden on hosts without the TMDB function.
 */
export function Trailer({ project: p, bare }: { project: Project; bare?: boolean }) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  useEffect(() => { let live = true; void artConfigured().then((ok) => live && setConfigured(ok)); return () => { live = false; }; }, []);
  const found = useArt(configured ? { ...projectQuery(p), trailer: !p.trailer } : null);
  // a hand-picked official trailer wins over the lookup
  const art = found && p.trailer ? { ...found, trailer: p.trailer.id, trailerBy: p.trailer.by } : found;
  const dialog = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  if (configured === false) return null;
  const box = `relative ${bare ? '' : 'mt-3'} block aspect-video w-full overflow-hidden rounded-lg border border-line bg-panel`;
  if (!art) return <div className={`${box} animate-pulse`} role="status" aria-label="Looking for the trailer" />;
  if (!art.trailer) return <div className={`${box} grid place-items-center p-3 text-center text-sm text-mute`}>{p.upcoming ? 'No trailer yet' : 'No trailer found'}</div>;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${box} group`} aria-label={`Play the ${p.title} trailer`}>
        {art.backdrop && <img src={art.backdrop} alt="" className="absolute inset-0 size-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-90" />}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
        <span className="absolute inset-0 grid place-items-center"><span className="grid size-12 place-items-center rounded-full bg-red text-white shadow-[0_0_24px_rgb(230_36_41/0.6)] transition group-hover:scale-110"><Play size={22} fill="currentColor" className="ml-0.5" /></span></span>
        <span className="absolute bottom-2 left-3 text-sm font-semibold">Watch the trailer</span>
      </button>
      <dialog ref={dialog} onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && setOpen(false)} aria-label={`${p.title} trailer`}
        className="m-auto w-[min(92vw,70rem)] overflow-visible bg-transparent p-0 backdrop:bg-black/85 backdrop:backdrop-blur-sm">
        <div className="mb-3 flex items-center justify-between gap-4"><p className="font-display text-2xl font-bold text-fg">{p.title}</p>
          <button type="button" autoFocus onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-md text-fg hover:bg-raised" aria-label="Close the trailer"><X size={22} /></button></div>
        <div className="aspect-video w-full overflow-hidden rounded-xl border border-line bg-black">
          {open && <iframe src={`https://www.youtube-nocookie.com/embed/${art.trailer}?autoplay=1&rel=0&modestbranding=1`} title={`${p.title} trailer`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="size-full" />}
        </div>
        <p className="mt-2 text-sm text-mute">{art.trailerBy ? <>From {art.trailerBy} on YouTube.</> : 'Plays from YouTube.'}</p>
      </dialog>
    </>
  );
}
