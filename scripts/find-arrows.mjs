// Finds the arrow buttons that are drawn into the scene images (brown circle + cream/orange/maroon arrow)
// so the game can place its clickable arrows exactly on top of them.
// Usage: node scripts/find-arrows.mjs public/scenes/*.png
import { readPng } from './png.mjs';

const brown = (r, g, b) => r >= 60 && r <= 190 && g / r > 0.5 && g / r < 0.64 && b / r > 0.4 && b / r < 0.56;
const cream = (r, g, b) => r > 240 && g > 238 && b > 190 && b < 220;
const orange = (r, g, b) => r > 230 && g > 100 && g < 175 && b < 60;
const maroon = (r, g, b) => r > 90 && r < 190 && g < 40 && b < 40;

export function findArrows(path) {
  const img = readPng(path);
  const { width: W, height: H, data } = img;
  const at = (x, y) => { const i = (y * W + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const glyph = new Uint8Array(W * H); // 2 cream, 3 orange, 4 maroon
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const [r, g, b] = at(x, y);
      glyph[y * W + x] = cream(r, g, b) ? 2 : orange(r, g, b) ? 3 : maroon(r, g, b) ? 4 : 0;
    }
  // group glyph pixels that lie within 6px of each other
  const seen = new Uint8Array(W * H);
  const found = [];
  const R = 6;
  for (let s0 = 0; s0 < W * H; s0++) {
    if (!glyph[s0] || seen[s0]) continue;
    let minX = W, minY = H, maxX = 0, maxY = 0, n = 0, sx = 0, sy = 0;
    const cnt = [0, 0, 0, 0, 0];
    const stack = [s0];
    seen[s0] = 1;
    while (stack.length) {
      const p = stack.pop();
      const x = p % W, y = (p / W) | 0;
      n++; cnt[glyph[p]]++; sx += x; sy += y;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (!seen[q] && glyph[q] === glyph[p]) { seen[q] = 1; stack.push(q); }
        }
    }
    const w = maxX - minX + 1, h = maxY - minY + 1;
    if (n < 120 || w < 18 || h < 18 || w > 50 || h > 50) continue;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    // the glyph must sit in a dark brown disc: sample 16 points on a ring around it
    const rad = Math.max(w, h) / 2 + 6;
    let ring = 0;
    for (let k = 0; k < 16; k++) {
      const x = Math.round(cx + Math.cos((k / 16) * 2 * Math.PI) * rad), y = Math.round(cy + Math.sin((k / 16) * 2 * Math.PI) * rad);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const [r, g, b] = at(x, y);
      if (r >= 40 && r <= 200 && r > g + 15 && g >= b - 12 && g / r < 0.68) ring++;
    }
    if (ring < (process.env.RING ? +process.env.RING : 3)) continue;
    // the arrowhead is the heavier end of the glyph
    const ox = sx / n - cx, oy = sy / n - cy;
    const dir = w > h ? (ox < 0 ? 'left' : 'right') : oy < 0 ? 'forward' : 'backward';
    const color = cnt[3] > cnt[2] && cnt[3] > cnt[4] ? 'orange' : cnt[4] > cnt[2] ? 'maroon' : 'cream';
    found.push({ dir, x: +(cx / W * 100).toFixed(2), y: +(cy / H * 100).toFixed(2), d: +(((Math.max(w, h) + 26) / W) * 100).toFixed(2), color, px: [Math.round(cx), Math.round(cy)], wh: [w, h], ring });
  }
  return { width: W, height: H, arrows: found };
}

if (process.argv[1] && process.argv[1].endsWith('find-arrows.mjs')) {
  for (const f of process.argv.slice(2)) {
    const r = findArrows(f);
    console.log(f.split(/[\\/]/).pop(), `${r.width}x${r.height}`, JSON.stringify(r.arrows.map(({ dir, color, px }) => dir + ":" + color + "@" + px)));
  }
}
