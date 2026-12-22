/** Colors for the strand artwork, as "r,g,b" so any opacity can be applied. */
export const PALETTES = {
  ember: { strands: ['230,36,41', '201,162,75', '120,24,32'], bright: '255,205,160', spark: '255,232,205', glow: ['255,214,170', '240,80,60', '160,22,30'], core: '255,226,190', edge: '230,36,41' },
  battle: { strands: ['139,92,246', '201,162,75', '76,44,150'], bright: '236,222,255', spark: '246,236,210', glow: ['236,222,255', '139,92,246', '70,36,140'], core: '230,214,255', edge: '139,92,246' },
  doom: { strands: ['31,168,90', '150,172,158', '14,84,48'], bright: '190,255,214', spark: '222,255,234', glow: ['190,255,214', '48,200,112', '16,110,60'], core: '196,255,218', edge: '31,168,90' },
};
export type Palette = keyof typeof PALETTES;
