import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useScroll } from 'motion/react';
import { Menu, Search, X } from 'lucide-react';
import { SearchDialog } from './SearchDialog';

export const nav: [to: string, label: string][] = [
  ['/', 'Home'], ['/timeline', 'Timeline'], ['/titles', 'Movies & Series'], ['/characters', 'Characters'], ['/map', 'Map'],
  ['/infinity-saga', 'Infinity Saga'], ['/multiverse-saga', 'Multiverse Saga'], ['/secret-wars', 'Secret Wars'], ['/guide/next', 'What’s next'], ['/watchlist', 'Watchlist'],
];
const more: [string, string][] = [
  ['/quiz', 'MCU quiz'], ['/compare', 'Compare characters'], ['/guide/start', 'Where to start'], ['/guide/glossary', 'Glossary'], ['/guide/credits', 'Post-credit scenes'], ['/guide/easter-eggs', 'Easter eggs'], ['/guide/battles', 'Battles'],
  ['/guide/avengers', 'Avengers teams'], ['/guide/organizations', 'Organizations'], ['/guide/universes', 'Universes'], ['/guide/faq', 'Questions'],
];

export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-[70vh] place-items-center">
      <svg width="240" height="80" viewBox="0 0 240 80" aria-hidden>
        {[8, 24, 56, 72].map((y, i) => <motion.path key={y} d={`M0 ${y}C90 ${y} 110 40 160 40H240`} fill="none" stroke={i % 2 ? '#c9a24b' : '#e62429'} strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, repeat: Infinity, repeatType: 'reverse', delay: i * 0.08 }} />)}
      </svg>
    </div>
  );
}

const Brand = () => (
  <Link to="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-xl font-extrabold">
    <svg width="34" height="24" viewBox="0 0 34 24" aria-hidden fill="none" strokeWidth="2" strokeLinecap="round"><path d="M1 2C13 2 14 12 25 12M1 22C13 22 14 12 25 12" stroke="#e62429" className="in-data-[theme=battleworld]:stroke-[#9b6bff]" /><path d="M1 8.5C11 8.5 14 12 25 12M1 15.5C11 15.5 14 12 25 12" stroke="#c9a24b" className="in-data-[theme=battleworld]:stroke-[#d9b25e]" /><circle cx="28" cy="12" r="3.5" fill="#fff" /></svg>
    Universe Explorer
  </Link>
);

export function Layout() {
  const outlet = useOutlet(), { pathname, hash } = useLocation();
  const routeKey = pathname.startsWith('/guide') ? '/guide' : pathname;
  const [menu, setMenu] = useState(false), [finder, setFinder] = useState(false), [solid, setSolid] = useState(false);
  const { scrollYProgress } = useScroll();
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const on = () => setSolid(scrollY > 24);
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); setFinder(false); if (!hash) scrollTo({ top: 0, behavior: 'instant' }); }, [pathname, hash]);
  useEffect(() => {
    if (!hash) return;
    // the target may be on a page that is still loading or animating in
    let tries = 0;
    const t = setInterval(() => { const el = document.getElementById(decodeURIComponent(hash.slice(1))); if (el || ++tries > 30) { clearInterval(t); el?.scrollIntoView(); } }, 100);
    return () => clearInterval(t);
  }, [pathname, hash]);
  useEffect(() => { const d = drawer.current; if (menu) d?.showModal(); else d?.close(); }, [menu]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, select, textarea');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setFinder(true); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, []);

  return (
    <>
      <a href="#main" className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-md bg-fg px-4 py-2 font-semibold text-ink focus:translate-y-0">Skip to content</a>
      <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${solid ? 'glass border-line' : 'border-transparent'}`}>
        <div className="mx-auto flex h-16 max-w-[96rem] items-center justify-between gap-5 px-[clamp(1.1rem,3vw,2.5rem)]">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative whitespace-nowrap rounded px-2.5 py-2 text-sm font-medium transition ${isActive ? 'text-fg after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:bg-red' : to === '/secret-wars' ? 'text-gold-light hover:text-fg' : 'text-mute hover:text-fg'}`}>{label}</NavLink>
            ))}
          </nav>
          <div className="flex gap-1">
            <button type="button" onClick={() => setFinder(true)} aria-label="Search" title="Search (press /)" className="grid size-11 place-items-center rounded-md text-mute hover:bg-raised hover:text-fg"><Search size={20} /></button>
            <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-md text-fg hover:bg-raised xl:hidden"><Menu size={22} /></button>
          </div>
        </div>
        <motion.div aria-hidden className="h-px origin-left bg-red" style={{ scaleX: scrollYProgress }} />
      </header>

      <dialog ref={drawer} onClose={() => setMenu(false)} onClick={(e) => { if (e.target === drawer.current) setMenu(false); }} aria-label="Menu" className="m-0 ml-auto h-dvh max-h-none w-[min(24rem,100%)] bg-panel p-5 text-fg backdrop:bg-ink/75">
        <div className="mb-4 flex justify-end"><button type="button" onClick={() => setMenu(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-md hover:bg-raised"><X /></button></div>
        <nav aria-label="Mobile">
          {nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenu(false)} className={({ isActive }) => `block border-l-2 px-4 py-2.5 font-display text-2xl font-bold ${isActive ? 'border-red text-fg' : 'border-line text-mute'}`}>{label}</NavLink>)}
        </nav>
        <nav aria-label="Guides" className="mt-6 grid grid-cols-2 gap-x-3 border-t border-line pt-4">{more.map(([to, l]) => <Link key={to} to={to} onClick={() => setMenu(false)} className="py-2.5 text-sm text-mute hover:text-fg">{l}</Link>)}</nav>
      </dialog>
      <SearchDialog open={finder} onClose={() => setFinder(false)} />

      {/* a thin light sweeps along the top on every page change */}
      <AnimatePresence initial={false}>
        <motion.div key={routeKey} aria-hidden className="sweep pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left" initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: [1, 1, 0] }} transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1], opacity: { duration: 0.9, times: [0, 0.7, 1] } }} />
      </AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" tabIndex={-1} key={routeKey} initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }, transitionEnd: { filter: 'none', transform: 'none' } }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.18, ease: 'easeIn' } }} className="min-h-screen outline-none">
          <Suspense fallback={<Loading />}>{outlet}</Suspense>
        </motion.main>
      </AnimatePresence>

      <footer className="mt-16 border-t border-line bg-panel">
        <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-md">
            <Brand />
            <p className="mt-4 text-sm leading-relaxed text-mute">An unofficial fan reference. Not affiliated with or endorsed by Marvel, Disney or Sony. All characters and titles belong to their owners. Explanations are original commentary, and placeholder artwork is abstract and generated by this site.</p>
            <p className="mt-3 text-sm leading-relaxed text-mute">This product uses the TMDB API but is not endorsed or certified by <a className="underline hover:text-fg" href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDB</a>.</p>
          </div>
          {[['Explore', nav.slice(1)], ['Guides', more]].map(([h, links]) => (
            <nav key={h as string} aria-label={h as string}><h2 className="text-xl">{h as string}</h2><ul className="mt-3 grid grid-cols-2 gap-x-4">{(links as [string, string][]).map(([to, l]) => <li key={to}><Link to={to} className="inline-block py-1.5 text-sm text-mute hover:text-fg">{l}</Link></li>)}</ul></nav>
          ))}
        </div>
      </footer>
    </>
  );
}
