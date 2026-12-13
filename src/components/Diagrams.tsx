import { motion } from 'motion/react';
import type { ReactNode } from 'react';

const draw = (delay = 0) => ({ initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 1.2, delay, ease: 'easeInOut' as const } });
const T = ({ x, y, children, fill = '#a3a6b0', anchor = 'start', bold }: { x: number; y: number; children: ReactNode; fill?: string; anchor?: 'start' | 'middle' | 'end'; bold?: boolean }) => <text x={x} y={y} fill={fill} fontSize="15" fontWeight={bold ? 700 : 500} textAnchor={anchor}>{children}</text>;
const Svg = ({ label, children, h = 230 }: { label: string; children: ReactNode; h?: number }) => <svg viewBox={`0 0 480 ${h}`} role="img" aria-label={label} className="w-full">{children}</svg>;

export const SacredDiagram = () => (
  <Svg label="Many similar timelines run side by side inside a narrow band, and one that strays outside is cut off.">
    <rect x="10" y="72" width="460" height="76" rx="38" fill="#c9a24b" fillOpacity="0.08" stroke="#c9a24b" strokeOpacity="0.4" />
    {[0, 1, 2, 3, 4].map((i) => <motion.path key={i} {...draw(i * 0.1)} d={`M24 ${88 + i * 11}C150 ${80 + i * 14} 300 ${100 + i * 5} 456 ${88 + i * 11}`} fill="none" stroke="#ecd08a" strokeWidth="1.8" />)}
    <motion.path {...draw(0.6)} d="M220 98C260 92 290 60 330 40" fill="none" stroke="#e62429" strokeWidth="2.5" /><path d="M322 30l18 18M340 30l-18 18" stroke="#ff5a5e" strokeWidth="3" />
    <T x={352} y={44} fill="#ff5a5e" bold>Cut by the TVA</T><T x={24} y={176} fill="#ecd08a" bold>Allowed timelines</T><T x={24} y={198}>Different in detail, same in outcome</T>
  </Svg>
);
export const BranchDiagram = () => (
  <Svg label="A timeline splits at a changed event. The original carries on, and a new branch continues beside it.">
    <motion.path {...draw()} d="M20 150H460" fill="none" stroke="#f4f2ee" strokeWidth="2.5" /><motion.path {...draw(0.6)} d="M190 150C240 150 250 70 310 70H460" fill="none" stroke="#e62429" strokeWidth="2.5" />
    <circle cx="190" cy="150" r="8" fill="#ecd08a" /><T x={190} y={182} anchor="middle" fill="#ecd08a" bold>Something changes</T><T x={460} y={52} anchor="end" fill="#ff5a5e" bold>New branch</T><T x={460} y={136} anchor="end" fill="#f4f2ee" bold>Original, unaffected</T>
  </Svg>
);
export const VariantDiagram = () => (
  <Svg label="One person at the top and three variants below who share an origin but made different choices.">
    {[[90, '#e62429', 'Rules'], [240, '#22c069', 'Runs'], [390, '#4aa8ff', 'Helps']].map(([x, c, l], i) => <g key={l}><motion.path {...draw(i * 0.15)} d={`M240 62C240 110 ${x} 90 ${x} 138`} fill="none" stroke={c as string} strokeWidth="2.2" /><circle cx={x} cy={160} r="20" fill="#111318" stroke={c as string} strokeWidth="2.5" /><T x={x as number} y={208} anchor="middle" fill="#f4f2ee" bold>{l as string}</T></g>)}
    <circle cx="240" cy="42" r="22" fill="#f4f2ee" /><T x={276} y={47} bold fill="#f4f2ee">One person, different lives</T>
  </Svg>
);
export const IncursionDiagram = () => (
  <Svg label="Two universes drawn toward one another until they overlap and are destroyed at the point of contact.">
    <defs><radialGradient id="hit"><stop offset="0" stopColor="#fff" /><stop offset=".3" stopColor="#ff9d3c" /><stop offset="1" stopColor="#e62429" stopOpacity="0" /></radialGradient></defs>
    {[[175, -40, '#e62429'], [305, 40, '#4aa8ff']].map(([x, dx, c]) => <motion.circle key={c} cx={x} cy="104" r="78" fill={c as string} fillOpacity="0.14" stroke={c as string} strokeWidth="2" initial={{ x: dx as number }} whileInView={{ x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 1.6 }} />)}
    <motion.ellipse cx="240" cy="104" rx="36" ry="60" fill="url(#hit)" initial={{ opacity: 0, scale: 0.3 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: 1.1, duration: 0.8 }} />
    <T x={92} y={212} fill="#ff5a5e" bold anchor="middle">One universe</T><T x={388} y={212} fill="#8cc8ff" bold anchor="middle">Another</T><T x={240} y={212} fill="#ecd08a" bold anchor="middle">Contact</T>
  </Svg>
);
export const QuantumDiagram = () => (
  <Svg label="Nested circles shrinking toward the Quantum Realm, with five hours inside equal to five years outside.">
    {[92, 68, 46, 27, 12].map((r, i) => <motion.circle key={r} cx="120" cy="112" r={r} fill={i === 4 ? '#ff5db1' : 'none'} stroke={i > 2 ? '#ff5db1' : '#a3a6b0'} strokeOpacity={0.3 + i * 0.17} strokeWidth="2" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }} />)}
    <path d="M132 112H240" stroke="#ff5db1" strokeWidth="1.5" strokeDasharray="4 5" /><T x={250} y={104} fill="#ff8fca" bold>Inside: 5 hours</T><T x={250} y={128} fill="#f4f2ee" bold>Outside: 5 years</T><T x={250} y={152}>What Scott Lang lived through</T>
  </Svg>
);
export const TreeDiagram = () => (
  <Svg label="Countless timelines branch outward like a tree from one point, held together by Loki.">
    {Array.from({ length: 15 }, (_, i) => { const a = -Math.PI * (0.06 + (i / 14) * 0.88), x = 240 + Math.cos(a) * 205, y = 186 + Math.sin(a) * 165; return <motion.path key={i} {...draw(i * 0.05)} d={`M240 186Q${240 + Math.cos(a) * 40} ${110 + (i % 3) * 8} ${x} ${y}`} fill="none" stroke={i % 3 ? '#3fcf8e' : '#ecd08a'} strokeWidth="2" />; })}
    <circle cx="240" cy="186" r="9" fill="#fff" /><T x={240} y={220} anchor="middle" fill="#8fe6bd" bold>Loki, at the End of Time</T>
  </Svg>
);
export const CollideMap = () => (
  <svg viewBox="0 0 700 430" role="img" aria-label="Three universes overlap: Earth-616, Earth-828 and Earth-10005, with Doctor Doom at the centre." className="w-full">
    <defs><radialGradient id="core"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".25" stopColor="#9be8b8" stopOpacity=".6" /><stop offset="1" stopColor="#22c069" stopOpacity="0" /></radialGradient></defs>
    {[[270, 160, '#e62429', -46, -26], [430, 160, '#4aa8ff', 46, -26], [350, 280, '#f5c542', 0, 46]].map(([x, y, c, dx, dy]) => <motion.circle key={c} cx={x} cy={y} r="138" fill={c as string} fillOpacity="0.1" stroke={c as string} strokeWidth="2" initial={{ x: dx as number, y: dy as number, opacity: 0 }} whileInView={{ x: 0, y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.5 }} />)}
    <motion.circle cx="350" cy="200" r="66" fill="url(#core)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1 }} />
    <g fontWeight="700" fontSize="20" textAnchor="middle" fill="#f4f2ee"><text x="212" y="140">Earth-616</text><text x="488" y="140">Earth-828</text><text x="350" y="352">Earth-10005</text></g>
    <g fontSize="15" textAnchor="middle" fill="#c9cbd2"><text x="205" y="164">Avengers,</text><text x="205" y="184">Wakandans,</text><text x="205" y="204">New Avengers</text><text x="492" y="164">Fantastic Four,</text><text x="492" y="184">Latveria</text><text x="350" y="376">X-Men</text></g>
    <text x="350" y="206" textAnchor="middle" fontSize="18" fontWeight="800" fill="#08090d">Doom</text>
  </svg>
);
