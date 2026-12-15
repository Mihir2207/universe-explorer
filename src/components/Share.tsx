import { useEffect, useRef, useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
import { STORY, fontsReady } from '../lib/poster';
import { buttonClass } from './ui';

export const siteUrl = (path = '') => `${location.origin}${import.meta.env.BASE_URL}${path}`;
export const siteName = () => siteUrl().replace(/^https?:\/\//, '').replace(/\/$/, '');
const cancelled = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/** Opens the phone's share menu, or copies the link where there is none. */
export function ShareLink({ path, title, text, className = buttonClass.ghost, children }: { path: string; title: string; text: string; className?: string; children: string }) {
  const [state, setState] = useState<'' | 'copied' | 'failed'>('');
  const url = siteUrl(path);
  const copy = () => navigator.clipboard.writeText(url).then(() => setState('copied'), () => setState('failed'));
  const share = async () => {
    if (!navigator.share) return copy().catch(() => setState('failed'));
    try { await navigator.share({ title, text, url }); } catch (e) { if (!cancelled(e)) await copy(); }
  };
  useEffect(() => { if (state !== 'copied') return; const t = setTimeout(() => setState(''), 2500); return () => clearTimeout(t); }, [state]);
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button type="button" onClick={() => void share()} className={className}>{state === 'copied' ? <Check size={18} /> : <Share2 size={18} />}<span aria-live="polite">{state === 'copied' ? 'Link copied' : children}</span></button>
      {state === 'failed' && <span role="status" className="select-all break-all text-sm text-mute">{url}</span>}
    </span>
  );
}

/** Shows a picture (9:16 unless `size` says otherwise) with buttons to share or save it. `draw` must be memoized: a new function means a new picture. */
export function ShareImage({ draw, alt, fileName, size = STORY }: { draw: (c: CanvasRenderingContext2D) => void; alt: string; fileName: string; size?: { w: number; h: number } }) {
  const [src, setSrc] = useState(''), [error, setError] = useState(false), file = useRef<File | null>(null);
  useEffect(() => {
    let live = true;
    // The file is prepared ahead of time, because a share menu may only open directly after a tap.
    const t = setTimeout(async () => {
      try {
        await fontsReady();
        const canvas = document.createElement('canvas'); canvas.width = size.w; canvas.height = size.h;
        draw(canvas.getContext('2d')!);
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.93));
        if (!blob) throw new Error('No image');
        // A data URL, unlike a blob URL, can be saved by pressing and holding inside Instagram's browser.
        const url = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = no; r.readAsDataURL(blob); });
        if (live) { file.current = new File([blob], `${fileName}.jpg`, { type: 'image/jpeg' }); setSrc(url); setError(false); }
      } catch { if (live) setError(true); }
    }, 120);
    return () => { live = false; clearTimeout(t); };
  }, [draw, fileName, size]);

  const save = () => { const a = document.createElement('a'); a.href = src; a.download = `${fileName}.jpg`; document.body.append(a); a.click(); a.remove(); };
  const share = async () => {
    const data = { files: [file.current!] };
    if (!navigator.canShare?.(data)) return save();
    try { await navigator.share(data); } catch (e) { if (!cancelled(e)) save(); }
  };
  return (
    <div className={`mx-auto w-full ${size.w > size.h ? 'max-w-2xl' : 'max-w-sm'}`}>
      <div style={{ aspectRatio: `${size.w} / ${size.h}` }} className="overflow-hidden rounded-xl border border-line bg-panel">{src && <img src={src} alt={alt} width={size.w} height={size.h} className="size-full" />}</div>
      {error ? <p role="alert" className="mt-4 text-mute">Your browser could not make the picture. Try opening this page in Chrome or Safari.</p> : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" disabled={!src} onClick={() => void share()} className={buttonClass.primary}><Share2 size={18} />Share</button>
            <button type="button" disabled={!src} onClick={save} className={buttonClass.ghost}><Download size={18} />Save</button>
          </div>
          <p className="mt-3 text-sm text-mute">On a phone, you can also press and hold the picture to save it.</p>
        </>
      )}
    </div>
  );
}
