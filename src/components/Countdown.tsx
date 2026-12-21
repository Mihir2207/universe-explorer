import { useEffect, useState } from 'react';
import { releaseDate } from '../data/doomsday';

/** Counts down to a US release. Defaults to Avengers: Doomsday. */
export function Countdown({ to = releaseDate, done = 'Now in cinemas' }: { to?: string; done?: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.floor((target - now) / 1000);
  if (s <= 0) return <p className="font-display text-3xl font-extrabold">{done}</p>;
  const parts = [[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'hours'], [Math.floor(s / 60) % 60, 'minutes'], [s % 60, 'seconds']] as const;
  return (
    <div role="timer" aria-label={`${parts[0][0]} days until release in the United States`} className="flex gap-5 sm:gap-8">
      {parts.map(([n, l]) => (
        <div key={l} aria-hidden><div className="font-display text-5xl font-extrabold tabular-nums sm:text-7xl">{String(n).padStart(2, '0')}</div><div className="mt-1 text-sm text-mute">{l}</div></div>
      ))}
    </div>
  );
}
