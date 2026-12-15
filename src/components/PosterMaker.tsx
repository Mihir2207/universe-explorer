import { useCallback, useState } from 'react';
import { Star } from 'lucide-react';
import { designs, drawWatched, formats, sizeOf, type Design, type Format } from '../lib/poster';
import { ShareImage, siteName } from './Share';
import { Chip } from './ui';

const field = 'mt-1.5 min-h-11 w-full rounded-md border border-line bg-panel px-3 text-fg';

export function PosterMaker() {
  const [seen, setSeen] = useState(true), [design, setDesign] = useState<Design>('eclipse'), [format, setFormat] = useState<Format>('story');
  const [rating, setRating] = useState(0), [name, setName] = useState(''), [line, setLine] = useState('');
  const draw = useCallback((c: CanvasRenderingContext2D) => drawWatched(c, { design, format, seen, name, line, rating }, siteName()), [design, format, seen, name, line, rating]);
  return (
    <div className={`grid items-start gap-10 ${format === 'wide' ? 'xl:grid-cols-[1fr_36rem]' : 'lg:grid-cols-[1fr_24rem]'}`}>
      <div className="space-y-7">
        <div role="group" aria-label="Wording"><p className="mb-2 text-sm text-mute">Wording</p><div className="flex flex-wrap gap-2"><Chip active={seen} onClick={() => setSeen(true)}>I’ve watched it</Chip><Chip active={!seen} onClick={() => setSeen(false)}>I’m watching it</Chip></div></div>
        <div role="group" aria-label="Shape"><p className="mb-2 text-sm text-mute">Shape</p><div className="flex flex-wrap gap-2">{formats.map(([id, label]) => <Chip key={id} active={format === id} onClick={() => setFormat(id)}>{label}</Chip>)}</div></div>
        <div role="group" aria-label="Design"><p className="mb-2 text-sm text-mute">Design</p><div className="flex flex-wrap gap-2">{designs.map(([id, label]) => <Chip key={id} active={design === id} onClick={() => setDesign(id)}>{label}</Chip>)}</div></div>
        {seen && (
          <div role="group" aria-label="Your rating"><p className="mb-1 text-sm text-mute">Your rating (optional)</p>
            <div className="-ml-2 flex">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`} aria-pressed={rating === n} onClick={() => setRating(rating === n ? 0 : n)} className="grid size-11 place-items-center rounded text-gold-light"><Star size={28} fill={n <= rating ? 'currentColor' : 'none'} /></button>)}</div>
          </div>
        )}
        <label className="block max-w-md text-sm text-mute">Your name (optional)<input value={name} maxLength={28} autoComplete="off" onChange={(e) => setName(e.target.value)} className={field} /></label>
        <label className="block max-w-md text-sm text-mute">One line about it (optional, no spoilers please)<input value={line} maxLength={70} autoComplete="off" onChange={(e) => setLine(e.target.value)} className={field} /></label>
        <p className="max-w-md text-sm text-mute">The picture is made on your device. What you type is not sent or stored anywhere.</p>
      </div>
      <ShareImage draw={draw} size={sizeOf(format)} fileName={format === 'wide' ? 'avengers-doomsday-poster-landscape' : 'avengers-doomsday-poster'} alt={`Poster reading: ${seen ? 'I’ve watched' : 'I’m watching'} Avengers: Doomsday${seen && rating ? `, ${rating} out of 5 stars` : ''}`} />
    </div>
  );
}
