import { asOf, developing, reserved, saga, sources, statusInfo, type Status } from '../data/next';
import { ordered } from '../data/projects';
import { projectById } from '../data/projects';
import { Countdown } from '../components/Countdown';
import { BattleworldField } from '../components/BattleworldField';
import { Link } from 'react-router-dom';
import { ProjectCard, RefRow, buttonClass, fmtDate } from '../components/ui';

const tagClass: Record<Status, string> = { announced: 'text-[#8fe6bd] border-[#3fcf8e]/50', reported: 'text-gold-light border-gold/60' };
const Tag = ({ s }: { s: Status }) => <span title={statusInfo[s].help} className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${tagClass[s]}`}>{statusInfo[s].label}</span>;
const H = ({ children }: { children: string }) => <h2 className="mb-6 text-4xl">{children}</h2>;

const secretWars = projectById.get('avengers-secret-wars')!.release;

export function WhatsNext() {
  const dated = ordered.release.filter((p) => p.saga === 'mutant');
  return (
    <div className="space-y-16">
      <p className="max-w-2xl text-mute">Only what has been announced or reported, checked {fmtDate(asOf)}. Plans this far ahead often change, and no story has been revealed for any of these.</p>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">{(Object.keys(statusInfo) as Status[]).map((s) => <div key={s}><dt><Tag s={s} /></dt><dd className="mt-1.5 text-mute">{statusInfo[s].help}</dd></div>)}</dl>
      <section><H>Next up</H>
        <div className="relative grid items-center gap-8 overflow-hidden rounded-2xl border border-line bg-panel p-6 sm:grid-cols-[11rem_1fr] sm:p-8">
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60"><BattleworldField focus={{ x: 0.85, y: 0.5 }} /></div>
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-panel via-panel/85 to-panel/30" />
          <div className="relative w-40 sm:w-auto"><ProjectCard project={projectById.get('avengers-secret-wars')!} /></div>
          <div className="relative"><p className="text-sm text-mute">US release, {fmtDate(secretWars)}</p><h3 className="mt-1 text-4xl">Avengers: Secret Wars</h3>
            <p className="mt-3 max-w-xl text-mute">The last film of Phase 6 and the end of the Multiverse Saga, directed by Anthony and Joe Russo. No story has been announced. It follows Avengers: Doomsday.</p>
            <div className="mt-6"><Countdown to={`${secretWars}T00:00:00`} /></div><Link to="/secret-wars" className={`${buttonClass.primary} mt-6`}>The road to Secret Wars</Link></div>
        </div>
      </section>
      <section><H>The next saga</H><ul className="grid gap-4 md:grid-cols-3">{saga.map((x) => <li key={x.title} className="rise rounded-xl border border-line bg-panel p-6 transition hover:border-gold/50"><Tag s={x.status} /><h3 className="mt-3 text-2xl">{x.title}</h3><p className="mt-2 text-mute">{x.text}</p></li>)}</ul></section>
      <section><H>Films with a release date</H><div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">{dated.map((p) => <ProjectCard key={p.id} project={p} note={<>{fmtDate(p.release)}. Marvel has said 2028, and this is Disney’s scheduled date.</>} />)}</div></section>
      <section><H>Dates waiting for a film</H><p className="max-w-2xl text-mute">Disney has reserved these dates for Marvel Studios films that have not been named: {reserved.map(fmtDate).join(', ')}. Any guess at what goes there is speculation.</p></section>
      <section><H>In development, without a date</H><ul>{developing.map((d) => <li key={d.title} className="grid gap-x-8 gap-y-2 border-t border-line py-5 md:grid-cols-[16rem_1fr]"><div><h3 className="text-2xl">{d.title}</h3><div className="mt-2"><Tag s={d.status} /></div></div><div><p className="text-fg/85">{d.text}</p><RefRow ids={d.see} /></div></li>)}</ul></section>
      <section><H>Sources</H><ul className="space-y-2">{sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="inline-block py-1 underline decoration-red underline-offset-4">{s.label}</a></li>)}</ul></section>
    </div>
  );
}
