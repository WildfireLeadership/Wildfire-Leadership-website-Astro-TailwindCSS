/**
 * The Equip Homes quilt: twelve house blocks, one for each week, after the old "schoolhouse"
 * quilt pattern. Each block is pieced from flat colours and small prints. The twelve blocks sit in
 * a ring around Stephanie's picture (a four by four quilt with her as the centre patch).
 */
const C = {
  green: '#0f6a45', brick: '#a8432f', navy: '#27425c', plum: '#7c3d54', gold: '#d9992b',
  leaf: '#6c9150', teal: '#3a7a80', rose: '#d98a80', night: '#1d3324',
  sky: '#cfe0e6', blush: '#f5d9d1', mint: '#d5e6d6', butter: '#f8e6b0', cloth: '#f1ebdd', white: '#fffdf8',
};

/** Small prints laid over a piece of cloth, like the fabrics in a scrap basket. */
const PRINTS = {
  dot: (c) => `<circle cx="2.5" cy="2.5" r=".85" fill="${c}"/><circle cx="7.5" cy="7.5" r=".85" fill="${c}"/>`,
  check: (c) => `<rect width="5" height="10" fill="${c}" opacity=".45"/><rect width="10" height="5" fill="${c}" opacity=".45"/>`,
  stripe: (c) => `<rect x="1" width="1.5" height="10" fill="${c}"/><rect x="6" width="1.5" height="10" fill="${c}"/>`,
  sprig: (c) => `<path d="M5 8.5V4M5 6.6 3 5M5 5.6 7 4" stroke="${c}" stroke-width=".7" fill="none" stroke-linecap="round"/><circle cx="5" cy="2.8" r="1.1" fill="${c}"/>`,
};

// [shape, ground, ground print, wall, wall print, roof, roof print, door]
const BLOCKS = [
  ['school', 'sky', 'dot:white', 'brick', '', 'navy', 'stripe:#3b5a77', 'butter'],
  ['cottage', 'butter', '', 'green', 'dot:#2f8a62', 'brick', '', 'white'],
  ['tall', 'blush', 'sprig:#e2a79b', 'navy', '', 'gold', 'check:#c17f16', 'blush'],
  ['school', 'mint', '', 'white', 'stripe:#cfdccb', 'green', 'dot:#2f8a62', 'brick'],
  ['tall', 'cloth', 'dot:#d9cfb8', 'leaf', '', 'plum', '', 'butter'],
  ['cottage', 'sky', '', 'white', 'check:#f1c9c0', 'brick', 'stripe:#bd5c48', 'green'],
  ['cottage', 'mint', 'sprig:#9cc3a3', 'gold', '', 'navy', '', 'white'],
  ['school', 'blush', '', 'teal', 'dot:#5a979c', 'plum', 'check:#64293f', 'butter'],
  ['school', 'butter', 'dot:#e8c964', 'plum', '', 'green', '', 'blush'],
  ['tall', 'sky', 'stripe:#bcd3db', 'brick', 'dot:#c4644f', 'leaf', '', 'white'],
  ['cottage', 'blush', 'dot:white', 'teal', '', 'gold', 'stripe:#c58519', 'navy'],
  ['school', 'cloth', 'sprig:#a9bd97', 'rose', '', 'navy', 'dot:#486884', 'green'],
];

export const BLOCK_COUNT = BLOCKS.length;

export function houseBlock(i, prefix = 'q') {
  const [shape, ground, gp, wall, wp, roof, rp, door] = BLOCKS[i];
  const col = (n) => C[n] ?? n;
  const defs = [];
  const cloth = (key, base, print) => {
    if (!print) return col(base);
    const [kind, ink] = print.split(':');
    const id = `${prefix}${i}${key}`;
    defs.push(`<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${col(base)}"/>${PRINTS[kind](col(ink))}</pattern>`);
    return `url(#${id})`;
  };
  const g = cloth('g', ground, gp), w = cloth('w', wall, wp), r = cloth('r', roof, rp), d = col(door);
  const seam = 'stroke="#fffdf8" stroke-opacity=".55" stroke-width=".7" stroke-linejoin="round"';
  const win = (x, y, ww = 9, h = 11) => `<rect class="win" x="${x}" y="${y}" width="${ww}" height="${h}" fill="${C.butter}" ${seam}/>`;
  let house;
  if (shape === 'school') {
    house = `<path d="M60 18h8v16h-8zM78 18h8v16h-8z" fill="${d}" ${seam}/>
<path d="M30 28h55l9 24H46z" fill="${r}" ${seam}/><path d="M30 28 46 52H12z" fill="${w}" ${seam}/>
<path d="M14 52h30v34H14z" fill="${w}" ${seam}/><path d="M46 52h44v34H46z" fill="${w}" ${seam}/>
<path d="M23 62h12v24H23z" fill="${d}" ${seam}/>${win(54, 61)}${win(72, 61)}`;
  } else if (shape === 'cottage') {
    house = `<path d="M66 16h10v24H66z" fill="${d}" ${seam}/><path d="M50 17 92 50H8z" fill="${r}" ${seam}/>
<path d="M16 50h68v36H16z" fill="${w}" ${seam}/><path d="M43 60h14v26H43z" fill="${d}" ${seam}/>${win(25, 59, 10, 12)}${win(65, 59, 10, 12)}`;
  } else {
    house = `<path d="M36 12h8v18h-8z" fill="${d}" ${seam}/><path d="M34 20h32l12 18H22z" fill="${r}" ${seam}/>
<path d="M26 38h48v48H26z" fill="${w}" ${seam}/><path d="M44 66h12v20H44z" fill="${d}" ${seam}/>${win(33, 45)}${win(45.5, 45)}${win(58, 45)}${win(32, 66, 8)}${win(60, 66, 8)}`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>${defs.join('')}</defs>
<path d="M0 0h100v100H0z" fill="${g}"/><path d="M0 86h100v14H0z" fill="${C.leaf}" ${seam}/>${house}
<rect x="4" y="4" width="92" height="92" fill="none" stroke="#fffdf8" stroke-width="1" stroke-dasharray="3.2 2.6" stroke-linecap="round" opacity=".9"/></svg>`;
}
