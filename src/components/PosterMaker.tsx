import { useCallback, useState } from 'react';
import { designs, drawCountdown, formats, sizeOf, wordings, type Design, type Format, type Wording } from '../lib/poster';
import { releaseDate } from '../data/secretwars';
import { ShareImage, siteName } from './Share';
import { Chip } from './ui';

const field = 'mt-1.5 min-h-11 w-full rounded-md border border-line bg-panel px-3 text-fg';
/** Whole days until the US release, counted on the visitor's own calendar. */
const daysLeft = () => Math.ceil((new Date(releaseDate).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);

export function PosterMaker() {
  const [wording, setWording] = useState<Wording>('counting'), [design, setDesign] = useState<Design>('battleworld'), [format, setFormat] = useState<Format>('story');
  const [showDays, setShowDays] = useState(true), [name, setName] = useState(''), [line, setLine] = useState('');
  const days = showDays ? daysLeft() : null;
  const draw = useCallback((c: CanvasRenderingContext2D) => drawCountdown(c, { design, format, wording, days, name, line }, siteName()), [design, format, wording, days, name, line]);
  return (
    <div className={`grid items-start gap-10 ${format === 'wide' ? 'xl:grid-cols-[1fr_36rem]' : 'lg:grid-cols-[1fr_24rem]'}`}>
      <div className="space-y-7">
        <div role="group" aria-label="Wording"><p className="mb-2 text-sm text-mute">Wording</p><div className="flex flex-wrap gap-2">{wordings.map(([id, label]) => <Chip key={id} active={wording === id} onClick={() => setWording(id)}>{label}</Chip>)}</div></div>
        <div role="group" aria-label="Shape"><p className="mb-2 text-sm text-mute">Shape</p><div className="flex flex-wrap gap-2">{formats.map(([id, label]) => <Chip key={id} active={format === id} onClick={() => setFormat(id)}>{label}</Chip>)}</div></div>
        <div role="group" aria-label="Design"><p className="mb-2 text-sm text-mute">Design</p><div className="flex flex-wrap gap-2">{designs.map(([id, label]) => <Chip key={id} active={design === id} onClick={() => setDesign(id)}>{label}</Chip>)}</div></div>
        <div role="group" aria-label="Show"><p className="mb-2 text-sm text-mute">Show</p><div className="flex flex-wrap gap-2"><Chip active={showDays} onClick={() => setShowDays(true)}>Days to go</Chip><Chip active={!showDays} onClick={() => setShowDays(false)}>Release date</Chip></div></div>
        <label className="block max-w-md text-sm text-mute">Your name (optional)<input value={name} maxLength={28} autoComplete="off" onChange={(e) => setName(e.target.value)} className={field} /></label>
        <label className="block max-w-md text-sm text-mute">One line (optional, like who you are going with)<input value={line} maxLength={70} autoComplete="off" onChange={(e) => setLine(e.target.value)} className={field} /></label>
        <p className="max-w-md text-sm text-mute">The picture is made on your device. What you type is not sent or stored anywhere.</p>
      </div>
      <ShareImage draw={draw} size={sizeOf(format)} fileName={format === 'wide' ? 'secret-wars-countdown-landscape' : 'secret-wars-countdown'} alt={`Poster reading: ${wording === 'counting' ? 'Counting down to' : 'I’ll be there for'} Avengers: Secret Wars, ${days === null ? 'December 17, 2027' : `${days} days to go`}`} />
    </div>
  );
}
