import { Link, useParams } from 'react-router-dom';
import { Waypoints } from 'lucide-react';
import { entities, entityById } from '../data/entities';
import { neighbours, refByKey } from '../lib/library';
import { useTitle } from '../lib/hooks';
import { PageHead, RefLink, Section, buttonClass } from '../components/ui';
import NotFound from './NotFound';

const label = { stone: 'Infinity Stones', org: 'Organizations', event: 'Events', universe: 'Universes' };
export default function Codex() {
  const { id = '' } = useParams(), e = entityById.get(id);
  useTitle(e?.name ?? 'Not found');
  if (!e) return <NotFound />;
  const links = neighbours(`e:${e.id}`).map((n) => ({ ...n, ref: refByKey.get(n.key)! }));
  const group = (kinds: string[]) => links.filter((l) => kinds.includes(l.ref.kind));
  const Col = ({ title, items }: { title: string; items: typeof links }) => items.length ? <div><h3 className="text-2xl">{title}</h3><ul className="mt-4 space-y-4">{items.map((l) => <li key={l.key}><RefLink id={l.ref.id} prefer={l.ref.kind === 'character' ? 'character' : undefined} /><p className="text-mute">{l.why}</p></li>)}</ul></div> : null;
  return (
    <>
      <PageHead title={e.name}><p className="font-display text-2xl font-semibold" style={{ color: e.color ?? '#ecd08a' }}>{e.tagline}</p></PageHead>
      <div className="wrap max-w-none"><div className="max-w-3xl space-y-4 text-xl leading-relaxed">{e.body.map((b) => <p key={b}>{b}</p>)}</div><Link to={`/map?node=e:${e.id}`} className={`${buttonClass.ghost} mt-7`}><Waypoints size={18} />See it on the map</Link></div>
      <Section title="Connected to"><div className="grid gap-10 md:grid-cols-3"><Col title="Titles" items={group(['project'])} /><Col title="Characters" items={group(['character'])} /><Col title="More" items={group(['stone', 'org', 'event', 'universe'])} /></div></Section>
      <Section title={`Other ${label[e.kind].toLowerCase()}`}><ul className="flex flex-wrap gap-x-6 gap-y-3">{entities.filter((x) => x.kind === e.kind && x.id !== e.id).map((x) => <li key={x.id}><RefLink id={x.id} /></li>)}</ul></Section>
    </>
  );
}
