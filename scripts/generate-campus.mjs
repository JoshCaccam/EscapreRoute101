// Builds src/data/campus.json: nodes, exits, floor-plan drawing and pre-mapped evacuation routes.
// Edit the room lists / routes below (and src/data/photos.json for the photo route), then run:
//   node scripts/generate-campus.mjs
//
// Top view (north = top), as described by the team:
//
//   [ LOUNGE (big tree, concrete seats) ][MAIN GATE][ CANTEEN ]            <- inside the campus wall
//   [2nd Bldg]=====[ 1st Bldg 1F hallway (north) ================================ ][3rd: wing hall][CLINIC]
//   [hallway |S2N ][ 111 | 112 | S1 | Faculty | 113 | 114 (into 3rd Bldg)     ]   [   hallway    ][S3N   ]
//   [ west   |Cash][                                                            ]   [   (exit to   ][311   ]
//   [        |Dean][          QUADRANGLE - Ground Floor - assembly area         ]   [   quad by 311][...   ]
//   [corner hallway -> steps down to the Quadrangle ][S2S]                          [S3S by 321/331][314   ]
//
// Floors: 0 = basement (Library, under the 2nd Bldg), 1-3, 4 = Nursing (2nd Bldg) and Cultural (3rd Bldg).
// Stairs: S1 (1st Bldg, 1F-3F), S2N Library Stairs (B-3F), S2S (2nd Bldg south, 1F-4F),
//         S3N (3rd Bldg, in front of 126 / Auditorium, 1F-3F), S3S (3rd Bldg by 321/331, 1F-4F).
// Every stair landing lets you leave on that floor (right), keep going down (forward) or go up (left).
import { readFileSync, writeFileSync } from 'node:fs';

const photos = JSON.parse(readFileSync(new URL('../src/data/photos.json', import.meta.url))).nodes;

const ORD = { 0: 'Basement', 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };
const nodes = {};
const roomZone = {};
const plan = { 0: [], 1: [], 2: [], 3: [], 4: [] };

// ---------- helpers ----------
const add = (id, n) => (nodes[id] = { exits: [], ...n });
function exit(from, dir, to, extra = {}) {
  if (!nodes[from]) throw new Error(`no node ${from}`);
  if (to !== null && !nodes[to]) throw new Error(`no node ${to} (from ${from})`);
  if (nodes[from].exits.some((x) => x.dir === dir)) throw new Error(`two exits "${dir}" at ${from}`);
  nodes[from].exits.push({ dir, to, ...extra });
}

const META = {
  'Faculty Room': { id: 'r:FAC', name: 'Faculty Room', kind: 'Office', scene: 'office', sign: 'FACULTY', short: 'FACULTY' },
  'Nursing Room': { id: 'r:NUR', name: 'Nursing Room', kind: 'Nursing Building', scene: 'nursing', sign: 'NURSING', short: 'NURSING' },
  Auditorium: { id: 'r:AUD', name: 'Auditorium', kind: 'Auditorium', scene: 'classroom', sign: 'AUDITORIUM', short: 'AUD' },
  Clinic: { id: 'r:CLN', name: 'Clinic', kind: '3rd Building · north corner', scene: 'nursing', sign: 'CLINIC', short: 'CLINIC' },
  Cultural: { id: 'r:CUL', name: 'Cultural Room', kind: '3rd Building · 4th Floor', scene: 'classroom', sign: 'CULTURAL', short: 'CULTURAL ROOM' },
  Canteen: { id: 'r:CAN', name: 'Canteen', kind: 'In front of Room 113', scene: 'canteen', sign: 'CANTEEN', short: 'CANTEEN' },
};
function roomMeta(label, b) {
  if (META[label]) return META[label];
  if (b === 3 && label.startsWith('31')) return { id: `r:${label}`, name: `Science Room ${label}`, kind: 'Science Room', scene: 'lab', sign: label, short: label };
  return { id: `r:${label}`, name: `Room ${label}`, kind: 'Classroom', scene: 'classroom', sign: label, short: label };
}
function room(label, b, f, zone, [x, y, w, h]) {
  const m = roomMeta(label, b);
  add(m.id, {
    name: m.name, kind: m.kind, building: b, floor: f, scene: m.scene, sign: m.sign, short: m.short, spawn: true,
    map: [Math.round(x + w / 2), Math.round(y + h / 2)], rect: { x, y, w, h },
  });
  exit(m.id, 'forward', zone);
  roomZone[m.id] = zone;
}
// equal rooms stacked top to bottom inside [x, y, w, h]
const column = (labels, b, f, zone, [x, y, w, h]) =>
  labels.forEach((l, i) => room(l, b, f, zone, [x, y + (h / labels.length) * i + 1, w, h / labels.length - 2]));

const hall = (id, name, b, f, map, vert = false) =>
  add(id, { name, kind: 'Hallway', building: b, floor: f, scene: 'hallway', spawn: true, map, ...(vert ? { vert: true } : {}) });

// ---------- floor plans (drawing only) ----------
const B2 = { type: 'bldg', b: 2, x: 10, y: 60, w: 82, h: 240, label: '2nd Building', lx: 50, ly: 316 };
const B1 = { type: 'bldg', b: 1, x: 92, y: 60, w: 226, h: 80, label: '1st Building', lx: 215, ly: 151 };
const B3 = { type: 'bldg', b: 3, x: 318, y: 60, w: 92, h: 240, label: '3rd Building', lx: 364, ly: 316 };
const corr = (x, y, w, h) => ({ type: 'corridor', x, y, w, h });
const box = (x, y, w, h, label, scene = 'office') => ({ type: 'room', x, y, w, h, label, scene });

plan[0].push({ ...B2, label: 'Basement (2nd Bldg)', lx: 52 }, box(12, 96, 78, 202, 'LIBRARY', 'library'));

plan[1].push(
  { type: 'wall', x: 4, y: 4, w: 408, h: 300 },
  { type: 'lounge', x: 14, y: 10, w: 176, h: 46, label: 'LOUNGE' },
  { type: 'gate', x: 196, y: 4, w: 42, h: 52, label: 'MAIN GATE' },
  B2, B1, B3,
  corr(12, 62, 348, 22), // 1st Bldg 1F hallway (north) - joins the 2nd Bldg hallway (a few steps) and the 3rd Bldg wing
  corr(12, 62, 24, 232), // 2nd Bldg 1F hallway on the west (left) side
  corr(12, 272, 108, 24), // south corner hallway to the Quadrangle
  { type: 'exit', x: 104, y: 272, w: 16, h: 24, label: '' },
  corr(336, 62, 24, 234), // 3rd Bldg wing hallway (Quadrangle side)
  box(40, 100, 52, 56, 'CASHIER'),
  box(40, 158, 52, 36, "DEAN'S"),
  box(40, 196, 52, 36, "DEAN'S"),
  box(38, 236, 26, 32, 'CR'),
  box(66, 236, 26, 32, 'CR'),
  { type: 'exit', x: 320, y: 142, w: 16, h: 24, label: '' }, // 5 steps down, in front of 311, behind 113-114
  { type: 'note', x: 76, y: 76, text: 'steps' }
);
for (const f of [2, 3]) {
  plan[f].push(
    B2, B1, B3,
    corr(66, 62, 24, 196), // 2nd Bldg hallway (Quadrangle side)
    corr(88, 250, 10, 16), // door out to the stairs
    corr(66, 114, 294, 24), // 1st Bldg hallway (Quadrangle side, rooms reversed to the north)
    corr(336, 102, 72, 24), // 3rd Bldg north-block hallway (set back from the 1st Bldg line)
    corr(336, 102, 24, 194), // 3rd Bldg wing hallway
    { type: 'stairbox', x: 96, y: 246, w: 24, h: 24 } // outside the building, in front of 224 / 234
  );
}
plan[4].push({ ...B2, label: 'Nursing Building' }, { ...B1, roof: true }, B3, corr(66, 62, 24, 196), corr(88, 250, 10, 16), corr(336, 102, 72, 24), { type: 'stairbox', x: 96, y: 246, w: 24, h: 24 });
plan[1].push({ type: 'stairbox', x: 96, y: 246, w: 24, h: 24 }); // outside, right of the CRs; no door from the 1st floor, the stairs come down to the Quadrangle

// ---------- rooms + hallways ----------
// 1st floor
hall('c:1-1W', '1st Bldg 1st Floor Hallway (West)', 1, 1, [130, 73]);
hall('c:1-1M', '1st Bldg 1st Floor Hallway (Main Gate)', 1, 1, [196, 73]);
hall('c:1-1E', '1st Bldg 1st Floor Hallway (East)', 1, 1, [290, 73]);
hall('c:3-1', '3rd Bldg 1st Floor Hallway', 3, 1, [348, 150], true);
room('111', 1, 1, 'c:1-1W', [92, 86, 38, 52]);
room('112', 1, 1, 'c:1-1W', [132, 86, 38, 52]);
room('Faculty Room', 1, 1, 'c:1-1M', [194, 86, 46, 52]);
room('113', 1, 1, 'c:1-1E', [242, 86, 46, 52]);
room('114', 1, 1, 'c:1-1E', [290, 86, 44, 52]); // reaches into the 3rd Bldg, same line as 111-112
room('Canteen', 1, 1, 'c:1-1E', [244, 12, 86, 44]);
room('Clinic', 3, 1, 'c:3-1', [362, 62, 46, 38]);
column(['311', '312', '313', '314'], 3, 1, 'c:3-1', [362, 130, 46, 166]);
add('gate:main', { name: 'Main Gate', kind: 'Exit to outside the campus', building: 0, floor: 1, scene: 'outdoor', map: [217, 22], final: true });
add('x:311', { name: 'Small steps to the Quadrangle', kind: 'Exit in front of Room 311 (5 steps down)', building: 0, floor: 1, scene: 'outdoor', map: [328, 154] });
add('quad', { name: 'Quadrangle', kind: 'Ground Floor · Assembly Area (open area)', building: 0, floor: 1, scene: 'assembly', map: [216, 222], final: true });

// 2nd and 3rd floors
const B1ROOMS = { 2: ['121', '122', '123', '124'], 3: ['131', '132', '133', '134'] };
const B3NORTH = { 2: ['125', '126'], 3: ['135', 'Auditorium'] };
const B3WING = { 2: ['321', '322', '323', '324'], 3: ['331', '332', '333', '334'] }; // north -> south, like 311-314
const B2ROOMS = { 2: ['221', '222', '223', '224'], 3: ['231', '232', '233', '234'] };
for (const f of [2, 3]) {
  hall(`c:1-${f}W`, `1st Bldg ${ORD[f]} Floor Hallway (West)`, 1, f, [130, 126]);
  hall(`c:1-${f}M`, `1st Bldg ${ORD[f]} Floor Hallway (Stairs)`, 1, f, [181, 126]);
  hall(`c:1-${f}E`, `1st Bldg ${ORD[f]} Floor Hallway (East)`, 1, f, [280, 126]);
  hall(`c:3-${f}N`, `3rd Bldg ${ORD[f]} Floor Hallway (North block)`, 3, f, [348, 114]);
  hall(`c:3-${f}`, `3rd Bldg ${ORD[f]} Floor Hallway`, 3, f, [348, 200], true);
  hall(`c:2-${f}N`, `2nd Bldg ${ORD[f]} Floor Hallway (north)`, 2, f, [78, 104], true);
  hall(`c:2-${f}S`, `2nd Bldg ${ORD[f]} Floor Hallway (south)`, 2, f, [78, 222], true);
  const [a, b, c, d] = B1ROOMS[f];
  room(a, 1, f, `c:1-${f}W`, [92, 62, 40, 50]);
  room(b, 1, f, `c:1-${f}W`, [134, 62, 36, 50]);
  room(c, 1, f, `c:1-${f}E`, [194, 62, 58, 50]);
  room(d, 1, f, `c:1-${f}E`, [254, 62, 62, 50]);
  room(B3NORTH[f][0], 3, f, `c:3-${f}N`, [320, 62, 40, 38]);
  room(B3NORTH[f][1], 3, f, `c:3-${f}N`, [362, 62, 46, 38]);
  column(B3WING[f], 3, f, `c:3-${f}`, [362, 130, 46, 166]);
  // square rooms; 221-222 open to the north part of the hallway, 223-224 to the south part
  column(B2ROOMS[f].slice(0, 2), 2, f, `c:2-${f}N`, [12, 100, 52, 99]);
  column(B2ROOMS[f].slice(2), 2, f, `c:2-${f}S`, [12, 199, 52, 99]);
}

// 4th floor
hall('c:2-4N', 'Nursing Building Hallway (north)', 2, 4, [78, 104], true);
hall('c:2-4S', 'Nursing Building Hallway (south)', 2, 4, [78, 222], true);
room('Nursing Room', 2, 4, 'c:2-4N', [12, 100, 52, 198]); // the north stairs sit above it, outside the room
hall('c:3-4', '3rd Bldg 4th Floor Hallway', 3, 4, [354, 114]);
room('Cultural', 3, 4, 'c:3-4', [320, 128, 88, 168]);

// photo route
for (const [id, n] of Object.entries(photos)) add(id, { ...n, building: 2, exits: [] });

// ---------- stairs ----------
const SHAFTS = {
  1: { b: 1, name: '1st Bldg Stairs', floors: [1, 2, 3], map: (f) => (f === 1 ? [181, 112] : [181, 87]), hall: (f) => `c:1-${f}M` },
  '2N': { b: 2, name: 'Library Stairs (north)', floors: [2, 3, 4], map: () => [52, 80], hall: (f) => `c:2-${f}N`, below: 'p:s2s-1f' },
  '2S': { b: 2, name: '2nd Bldg Stairs (south, outside)', floors: [1, 2, 3, 4], map: () => [108, 258], hall: (f) => (f === 1 ? 'quad' : `c:2-${f}S`) },
  '3N': { b: 3, name: '3rd Bldg Stairs (north, by 126)', floors: [1, 2, 3, 4], map: () => [386, 114], hall: (f) => (f === 1 ? 'c:3-1' : f === 4 ? 'c:3-4' : `c:3-${f}N`) },
  '3S': { b: 3, name: '3rd Bldg Stairs (south, by 314)', floors: [1, 2, 3], map: () => [348, 282], hall: (f) => `c:3-${f}` },
};
for (const [k, S] of Object.entries(SHAFTS))
  for (const f of S.floors)
    add(`s:${k}-${f}`, { name: `${S.name} · ${ORD[f]} Floor`, kind: 'Stairwell', building: S.b, floor: f, scene: 'stairwell', map: S.map(f) });
for (const [k, S] of Object.entries(SHAFTS))
  for (const f of S.floors) {
    const id = `s:${k}-${f}`;
    if (S.floors.includes(f - 1)) exit(id, 'forward', `s:${k}-${f - 1}`);
    else if (S.below) exit(id, 'forward', S.below);
    if (S.floors.includes(f + 1)) exit(id, 'left', `s:${k}-${f + 1}`);
    exit(id, 'right', S.hall(f)); // leave the stairs on this floor
  }

// ---------- hallway exits ----------
exit('c:1-1W', 'left', 'p:stairhall');
exit('c:1-1W', 'right', 'c:1-1M');
exit('c:1-1M', 'left', 'c:1-1W');
exit('c:1-1M', 'right', 'c:1-1E');
exit('c:1-1M', 'forward', 'gate:main');
exit('c:1-1M', 'backward', 's:1-1');
exit('c:1-1E', 'left', 'c:1-1M');
exit('c:1-1E', 'right', 'c:3-1');
exit('c:3-1', 'left', 'c:1-1E');
exit('c:3-1', 'forward', 'x:311'); // in front of 311, behind 113-114
exit('x:311', 'forward', 'quad');
exit('x:311', 'backward', 'c:3-1');
exit('c:3-1', 'right', 's:3N-1');
exit('c:3-1', 'backward', 's:3S-1');
for (const f of [2, 3]) {
  exit(`c:1-${f}W`, 'left', `c:2-${f}N`);
  exit(`c:1-${f}W`, 'right', `c:1-${f}M`);
  exit(`c:1-${f}M`, 'left', `c:1-${f}W`);
  exit(`c:1-${f}M`, 'right', `c:1-${f}E`);
  exit(`c:1-${f}M`, 'forward', `s:1-${f}`);
  exit(`c:1-${f}E`, 'left', `c:1-${f}M`);
  exit(`c:1-${f}E`, 'right', `c:3-${f}N`);
  exit(`c:3-${f}N`, 'left', `c:1-${f}E`);
  exit(`c:3-${f}N`, 'forward', `s:3N-${f}`);
  exit(`c:3-${f}N`, 'backward', `c:3-${f}`);
  exit(`c:3-${f}`, 'left', `c:3-${f}N`);
  exit(`c:3-${f}`, 'forward', `s:3S-${f}`);
  exit(`c:2-${f}N`, 'forward', `s:2N-${f}`);
  exit(`c:2-${f}N`, 'right', `c:1-${f}W`);
  exit(`c:2-${f}N`, 'backward', `c:2-${f}S`);
  exit(`c:2-${f}S`, 'backward', `c:2-${f}N`);
  exit(`c:2-${f}S`, 'forward', `s:2S-${f}`);
}
exit('c:2-4N', 'forward', 's:2N-4');
exit('c:2-4N', 'backward', 'c:2-4S');
exit('c:2-4S', 'backward', 'c:2-4N');
exit('c:2-4S', 'forward', 's:2S-4');
exit('c:3-4', 'forward', 's:3N-4');
for (const [id, n] of Object.entries(photos)) for (const x of n.exits) exit(id, x.dir, x.to, x.lock ? { lock: x.lock } : {});

// ---------- pre-mapped routes ----------
// Each plan is a list of waypoints; gaps are filled once here (shortest walk) and the full path is stored,
// so the game itself only follows stored routes.
function between(a, b) {
  const prev = { [a]: null };
  const q = [a];
  while (q.length && !(b in prev)) {
    const c = q.shift();
    for (const x of nodes[c].exits) {
      if (!x.to || x.to in prev) continue;
      if (x.to === b) prev[b] = c;
      else if (!nodes[x.to].final) (prev[x.to] = c), q.push(x.to);
    }
  }
  if (!(b in prev)) throw new Error(`no walk ${a} -> ${b}`);
  const path = [];
  for (let c = b; c; c = prev[c]) path.unshift(c);
  return path;
}
function R(id, label, wps, blockAt) {
  const w = wps.filter((x, i) => x !== wps[i - 1]);
  let path = [w[0]];
  for (let i = 1; i < w.length; i++) path = path.concat(between(w[i - 1], w[i]).slice(1));
  const [a, b] = blockAt.split('>');
  if (path.indexOf(b) !== path.indexOf(a) + 1) throw new Error(`blockAt ${blockAt} not on route ${path.join(' ')}`);
  if (new Set(path).size !== path.length) throw new Error(`route revisits a node: ${path.join(' ')}`);
  return { id, label, path, blockAt };
}

const SOUTH_EXIT = ['p:hall-end', 'p:turn', 'p:walkway', 'p:gate', 'quad']; // the team's photo route
const routes = {};
for (const f of [2, 3]) {
  const W = `c:1-${f}W`, M = `c:1-${f}M`, E = `c:1-${f}E`, N2 = `c:2-${f}N`, S2 = `c:2-${f}S`, N3 = `c:3-${f}N`, C3 = `c:3-${f}`;
  const viaS1 = (Z, id) => R(id, '1st Bldg Stairs, then the Main Gate', [Z, M, `s:1-${f}`, 's:1-1', 'c:1-1M', 'gate:main'], `${M}>s:1-${f}`);
  const viaS1Quad = (Z, id) => R(id, '1st Bldg Stairs, then the 3rd Bldg exit to the Quadrangle', [Z, M, `s:1-${f}`, 's:1-1', 'c:1-1M', 'c:1-1E', 'c:3-1', 'quad'], `${M}>s:1-${f}`);
  const viaS3N = (Z, id) => R(id, '3rd Bldg Stairs (north, by 126)', [Z, N3, `s:3N-${f}`, 's:3N-1', 'c:3-1', 'quad'], `${N3}>s:3N-${f}`);
  const viaS3S = (Z, id) => R(id, '3rd Bldg Stairs (south, by 314)', [Z, C3, `s:3S-${f}`, 's:3S-1', 'c:3-1', 'quad'], `${C3}>s:3S-${f}`);
  const viaS2S = (Z, id) => R(id, '2nd Bldg Stairs (south) down to the Quadrangle', [Z, S2, `s:2S-${f}`, 's:2S-1', 'quad'], `${S2}>s:2S-${f}`);
  const viaS2N = (Z, id) => R(id, 'Library Stairs, then the 1st Floor hallway', [Z, N2, `s:2N-${f}`, 'p:s2s-1f', 'p:stairhall', ...SOUTH_EXIT], `${N2}>s:2N-${f}`);
  for (const Z of [W, M, E]) routes[Z] = [viaS1Quad(Z, 'primary'), viaS3N(Z, 'alt1'), viaS2S(Z, 'alt2')];
  for (const Z of [N2, S2]) routes[Z] = [viaS2S(Z, 'primary'), viaS2N(Z, 'alt1'), viaS1(Z, 'alt2')];
  routes[N3] = [viaS3N(N3, 'primary'), viaS3S(N3, 'alt1'), viaS1(N3, 'alt2')];
  routes[C3] = [viaS3N(C3, 'primary'), viaS3S(C3, 'alt1'), viaS1(C3, 'alt2')]; // 321 / 331 sit next to the north stairs
}
for (const Z of ['c:2-4N', 'c:2-4S']) {
  routes[Z] = [
    R('primary', '2nd Bldg Stairs (south) all the way down', [Z, 'c:2-4S', 's:2S-4', 's:2S-1', 'quad'], 's:2S-3>s:2S-2'),
    R('alt1', 'Library Stairs (north) down to the 1st Floor hallway', [Z, 'c:2-4N', 's:2N-4', 'p:s2s-1f', 'p:stairhall', ...SOUTH_EXIT], 's:2N-3>s:2N-2'),
    R('alt2', 'Down to 3F, then the 1st Bldg Stairs', [Z, 'c:2-4N', 's:2N-4', 's:2N-3', 'c:2-3N', 'c:1-3W', 'c:1-3M', 's:1-3', 's:1-1', 'c:1-1M', 'gate:main'], 'c:1-3M>s:1-3'),
  ];
}
{
  const down3 = ['c:3-4', 's:3N-4', 's:3N-3', 'c:3-3N'];
  routes['c:3-4'] = [
    R('primary', '3rd Bldg Stairs (north) all the way down', ['c:3-4', 's:3N-4', 's:3N-1', 'c:3-1', 'quad'], 's:3N-3>s:3N-2'),
    R('alt1', 'Down to 3F, then the 3rd Bldg Stairs (south)', [...down3, 'c:3-3', 's:3S-3', 's:3S-1', 'c:3-1', 'quad'], 'c:3-3>s:3S-3'),
    R('alt2', 'Down to 3F, then the 1st Bldg Stairs', [...down3, 'c:1-3E', 'c:1-3M', 's:1-3', 's:1-1', 'c:1-1M', 'gate:main'], 'c:1-3M>s:1-3'),
  ];
}
// 1st floor: Quadrangle first, Main Gate as the alternate exit
const east1 = (Z, id) => R(id, '3rd Bldg exit near Room 311 to the Quadrangle', [Z, 'c:1-1E', 'c:3-1', 'quad'], 'c:3-1>x:311');
const gate1 = (Z, id) => R(id, 'Main Gate (outside the campus)', [Z, 'c:1-1M', 'gate:main'], 'c:1-1M>gate:main');
const west1 = (Z, id) => R(id, '2nd Bldg hallway and corner hallway to the Quadrangle', [Z, 'c:1-1W', 'p:stairhall', ...SOUTH_EXIT], 'p:walkway>p:gate');
for (const Z of ['c:1-1W', 'c:1-1M', 'c:1-1E']) routes[Z] = [east1(Z, 'primary'), gate1(Z, 'alt1'), west1(Z, 'alt2')];
routes['c:3-1'] = [
  R('primary', 'Exit near Room 311 to the Quadrangle', ['c:3-1', 'quad'], 'c:3-1>x:311'),
  gate1('c:3-1', 'alt1'),
  west1('c:3-1', 'alt2'),
];
for (const Z of ['p:stairhall', 'p:space', 'p:cashier', 'p:hall-a', 'p:hall-b', 'p:hall-end']) {
  routes[Z] = [
    R('primary', 'Hallway south to the corner hallway and the Quadrangle', [Z, ...SOUTH_EXIT], 'p:walkway>p:gate'),
    R('alt1', 'Main Gate (outside the campus)', [Z, 'p:stairhall', 'c:1-1W', 'c:1-1M', 'gate:main'], 'c:1-1M>gate:main'),
    R('alt2', 'Through the 1st Bldg to the 3rd Bldg exit', [Z, 'p:stairhall', 'c:1-1W', 'c:1-1E', 'c:3-1', 'quad'], 'c:3-1>x:311'),
  ];
}
for (const Z of ['p:lib-carrel', 'p:lib-reading', 'p:lib-shelves', 'p:lib-counter', 'p:lib-exit']) {
  const up = [Z, 'p:lib-exit', 'p:s2s-basement', 'p:s2s-1f'];
  routes[Z] = [
    R('primary', 'Library Stairs up, then the 1st Floor hallway to the Quadrangle', [...up, 'p:stairhall', ...SOUTH_EXIT], 'p:walkway>p:gate'),
    R('alt1', 'Library Stairs up, then the Main Gate', [...up, 'p:stairhall', 'c:1-1W', 'c:1-1M', 'gate:main'], 'c:1-1M>gate:main'),
    R('alt2', 'Library Stairs to 2F, then the 3rd Bldg Stairs', [...up, 's:2N-2', 'c:2-2N', 'c:1-2W', 'c:1-2E', 'c:3-2N', 's:3N-2', 's:3N-1', 'c:3-1', 'quad'], 'c:3-2N>s:3N-2'),
  ];
}

const out = {
  _note: 'GENERATED by scripts/generate-campus.mjs from its room lists and src/data/photos.json. Do not edit by hand; edit the generator and re-run.',
  geom: { w: 416, h: 322, quad: { x: 122, y: 156, w: 212, h: 142 } },
  floors: [0, 1, 2, 3, 4],
  plan,
  nodes,
  roomZone,
  routes,
};
writeFileSync(new URL('../src/data/campus.json', import.meta.url), JSON.stringify(out, null, 1));
const missing = Object.entries(nodes).filter(([k, n]) => n.spawn && !routes[roomZone[k] || k]).map(([k]) => k);
if (missing.length) throw new Error(`spawns without routes: ${missing.join(', ')}`);
console.log(`campus.json: ${Object.keys(nodes).length} nodes, ${Object.keys(routes).length} route plans`);
