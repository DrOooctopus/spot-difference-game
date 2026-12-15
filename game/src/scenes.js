// Mirrorharbor scene recipes: six hand-tuned harbors, each procedurally
// populated from a seed so every visit deals a fresh pair of pictures.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const PANEL_W = 612;
export const PANEL_H = 500;

export const LEVELS = [
  {
    name: 'Harbor Dawn', diffs: 5, seconds: 150, density: 46,
    sky: ['#f7c873', '#f9e3b0'], far: '#c98a5e', mid: '#7d5a4a',
    ground: '#4c6b74', water: '#5d8a94', sun: '#fff3c4', night: false,
    palette: ['#c94f38', '#e8a13a', '#3e7d8c', '#7a9e4f', '#e5dcc3', '#8c4a6b'],
  },
  {
    name: 'Market Noon', diffs: 6, seconds: 165, density: 56,
    sky: ['#8ec9e8', '#dff2fb'], far: '#9db8a4', mid: '#6d8a72',
    ground: '#b09a72', water: '#7fb3c8', sun: '#fffbe0', night: false,
    palette: ['#d94f30', '#f2b134', '#2e86ab', '#5da85d', '#f4ead8', '#a03d63'],
  },
  {
    name: 'Lantern Dusk', diffs: 7, seconds: 180, density: 64,
    sky: ['#3d3a6e', '#c96f4a'], far: '#4a4468', mid: '#38304f',
    ground: '#2e3a4a', water: '#31455e', sun: '#ffd9a0', night: true,
    palette: ['#e86a4a', '#f2b134', '#4aa3a2', '#e5dcc3', '#b5658f', '#7a9e4f'],
  },
  {
    name: 'Orchard Rain', diffs: 8, seconds: 195, density: 72,
    sky: ['#7d94a8', '#c3d2d8'], far: '#5d7466', mid: '#43584c',
    ground: '#4a6741', water: '#5d7d84', sun: '#e8ecec', night: false,
    palette: ['#b94a3a', '#e0a83a', '#3e7d8c', '#88b04b', '#e5dcc3', '#6b4a8c'],
  },
  {
    name: 'Observatory Night', diffs: 9, seconds: 210, density: 80,
    sky: ['#131a38', '#2c3a66'], far: '#232c4a', mid: '#1a2138',
    ground: '#1e2a3a', water: '#22344c', sun: '#f4ead8', night: true,
    palette: ['#e86a4a', '#f2c14e', '#5db8c4', '#a8c686', '#f4ead8', '#c48ab5'],
  },
  {
    name: 'Festival Finale', diffs: 10, seconds: 225, density: 90,
    sky: ['#2a2350', '#8c4a6b'], far: '#3a3058', mid: '#2c2444',
    ground: '#2e3a4a', water: '#2c4258', sun: '#ffe9b0', night: true,
    palette: ['#ff6b4a', '#ffc94d', '#4ad0c4', '#a8e063', '#fff4e0', '#ff8ab5'],
  },
];

const KINDS = [
  'house', 'tree', 'lamp', 'boat', 'crate', 'balloon', 'bird',
  'flower', 'sign', 'barrel', 'umbrella', 'cat', 'kite', 'buoy',
];

// Fixed anchor slots keep compositions readable; the seed jitters each one.
const SLOTS = [
  [70, 150], [150, 128], [235, 158], [330, 120], [420, 150], [510, 132],
  [105, 238], [205, 252], [300, 232], [405, 250], [500, 236], [560, 262],
  [60, 340], [150, 362], [248, 338], [345, 366], [448, 344], [545, 368],
  [110, 438], [228, 452], [360, 440], [478, 456], [565, 432],
];

function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

export function buildScene(levelIndex, seed) {
  const level = LEVELS[levelIndex];
  const rng = makeRng(seed);
  const objects = [];

  // Sky furniture: clouds or stars, a sun or moon, distant birds.
  for (let i = 0; i < 7; i++) {
    objects.push({
      kind: level.night ? 'star' : 'cloud',
      x: 40 + rng() * (PANEL_W - 80), y: 34 + rng() * 96,
      s: 0.7 + rng() * 0.9, color: '#ffffff', flip: rng() < 0.5,
      variant: Math.floor(rng() * 3),
    });
  }
  objects.push({
    kind: level.night ? 'moon' : 'sun',
    x: 480 + rng() * 70, y: 62 + rng() * 30, s: 1,
    color: level.sun, flip: false, variant: 0, fixed: true,
  });

  // Anchor objects: the big readable shapes differences hide among.
  const slotOrder = SLOTS.map((_, i) => i);
  for (let i = slotOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slotOrder[i], slotOrder[j]] = [slotOrder[j], slotOrder[i]];
  }
  const anchors = Math.min(SLOTS.length, 14 + levelIndex * 2);
  for (let i = 0; i < anchors; i++) {
    const [sx, sy] = SLOTS[slotOrder[i]];
    objects.push({
      kind: pick(rng, KINDS),
      x: sx + (rng() - 0.5) * 34, y: sy + (rng() - 0.5) * 22,
      s: 0.85 + rng() * 0.55, color: pick(rng, level.palette),
      flip: rng() < 0.5, variant: Math.floor(rng() * 3),
    });
  }

  // Fine detail: windows, dots, tufts and pebbles that reward close looking.
  const detailKinds = ['window', 'tuft', 'pebble', 'dot', 'shell'];
  for (let i = objects.length; i < level.density; i++) {
    objects.push({
      kind: pick(rng, detailKinds),
      x: 26 + rng() * (PANEL_W - 52), y: 120 + rng() * (PANEL_H - 150),
      s: 0.6 + rng() * 0.8, color: pick(rng, level.palette),
      flip: rng() < 0.5, variant: Math.floor(rng() * 3),
    });
  }
  objects.sort((a, b) => a.y - b.y);
  return { level, objects };
}

const MUTATIONS = ['recolor', 'vanish', 'resize', 'flip', 'shift', 'variant'];

function radiusOf(obj) {
  const big = ['house', 'tree', 'boat', 'umbrella', 'kite', 'balloon'];
  return (big.includes(obj.kind) ? 34 : 24) * obj.s;
}

// Returns the twin object list plus the difference records to hunt.
export function makeTwin(scene, seed) {
  const rng = makeRng(seed ^ 0x9e3779b9);
  const twin = scene.objects.map((o) => ({ ...o }));
  const candidates = twin
    .map((o, i) => i)
    .filter((i) => !twin[i].fixed && twin[i].kind !== 'star');
  const diffs = [];
  const used = [];

  let guard = 0;
  while (diffs.length < scene.level.diffs && guard++ < 400) {
    const idx = candidates[Math.floor(rng() * candidates.length)];
    const obj = twin[idx];
    if (used.some((u) => Math.hypot(u.x - obj.x, u.y - obj.y) < 78)) continue;
    const type = pick(rng, MUTATIONS);
    const before = { ...obj };
    if (type === 'recolor') {
      const others = scene.level.palette.filter((c) => c !== obj.color);
      obj.color = pick(rng, others);
    } else if (type === 'vanish') {
      obj.gone = true;
    } else if (type === 'resize') {
      obj.s = obj.s * (rng() < 0.5 ? 0.62 : 1.5);
    } else if (type === 'flip') {
      obj.flip = !obj.flip;
      if (obj.kind === 'dot' || obj.kind === 'pebble') obj.variant = (obj.variant + 1) % 3;
    } else if (type === 'shift') {
      obj.x += (rng() < 0.5 ? -1 : 1) * (16 + rng() * 12);
      obj.y += (rng() - 0.5) * 14;
    } else {
      obj.variant = (obj.variant + 1 + Math.floor(rng() * 2)) % 3;
    }
    if (JSON.stringify(before) === JSON.stringify(obj)) continue;
    used.push(obj);
    diffs.push({
      x: (before.x + obj.x) / 2, y: (before.y + obj.y) / 2,
      r: Math.max(26, radiusOf(before)), type, kind: obj.kind, found: false,
    });
  }
  return { twin, diffs };
}

export const DIFF_LABELS = {
  recolor: 'changed colour', vanish: 'vanished', resize: 'changed size',
  flip: 'flipped over', shift: 'moved', variant: 'changed detail',
};
