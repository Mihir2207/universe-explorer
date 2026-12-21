import { useState, type ReactNode } from 'react';
import { EyeOff } from 'lucide-react';
import { buttonClass } from './ui';

/** Hides story details until the visitor chooses to see them. */
export function Spoiler({ label = 'This section has spoilers', children }: { label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return <>{children}</>;
  return (
    <div className="rounded-lg border border-dashed border-line bg-panel/60 p-6">
      <p className="flex items-center gap-2 font-medium"><EyeOff size={18} className="text-mute" />{label}</p>
      <p className="mt-1 text-sm text-mute">Hidden so nobody sees the story before watching it.</p>
      <button type="button" onClick={() => setOpen(true)} className={`${buttonClass.ghost} mt-4`}>Show spoilers</button>
    </div>
  );
}
