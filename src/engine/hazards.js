// Dynamic hazards: the disaster keeps changing while the student moves.
//   Fire       - every N moves the fire spreads and blocks one more side path; smoke gets thicker.
//   Earthquake - aftershocks at set moves: the screen shakes, debris may block a side path,
//                and the student must answer an aftershock question.
// Rule-based and deterministic (same run = same events). Safety rules:
//   * never blocks an edge of the pre-mapped route shown on the map,
//   * never blocks a path touching the student's current spot or an exit,
//   * after blocking, the student must still be able to reach an exit.
import scenarios from '../data/scenarios.json';
import { NODES, isBlocked, activeRoute } from './engine.js';

const RULES = scenarios.dynamic;

export function hazardAt(scenario, turn) {
  const r = RULES[scenario.disaster]?.[scenario.severity];
  if (!r) return null;
  if (scenario.disaster === 'fire') return turn > 0 && turn % r.every === 0 ? 'spread' : null;
  return r.at.includes(turn) ? 'aftershock' : null;
}

const passable = (scenario, a, x) => x.to && !x.lock && !isBlocked(scenario, a, x.to);

function canEscape(scenario, from) {
  const seen = new Set([from]);
  const q = [from];
  while (q.length) {
    const c = q.shift();
    if (NODES[c].final) return true;
    for (const x of NODES[c].exits)
      if (passable(scenario, c, x) && !seen.has(x.to)) {
        seen.add(x.to);
        q.push(x.to);
      }
  }
  return false;
}

// Pick the next path to close. Prefers paths on the student's floor, near earlier hazards.
export function pickHazardEdge(scenario, node, turn) {
  const route = activeRoute(scenario);
  const protect = new Set();
  if (route) route.path.slice(1).forEach((n, i) => (protect.add(`${route.path[i]}>${n}`), protect.add(`${n}>${route.path[i]}`)));
  const hot = new Set(scenario.blocked.flatMap((e) => e.split('>')));
  const floor = NODES[node].floor;

  const cands = [];
  for (const [a, n] of Object.entries(NODES))
    for (const x of n.exits) {
      if (!passable(scenario, a, x) || a > x.to) continue;
      const b = x.to;
      if (protect.has(`${a}>${b}`) || a === node || b === node || NODES[a].final || NODES[b].final) continue;
      if (NODES[a].floor !== floor && NODES[b].floor !== floor) continue;
      const score = (hot.has(a) || hot.has(b) ? 2 : 0) + (NODES[a].scene === 'stairwell' || NODES[b].scene === 'stairwell' ? 1 : 0);
      cands.push({ e: `${a}>${b}`, score });
    }
  cands.sort((p, q) => q.score - p.score || (p.e < q.e ? -1 : 1));
  // deterministic rotation so different turns pick different paths
  const start = cands.length ? (turn * 7) % Math.min(cands.length, 6) : 0;
  const ordered = [...cands.slice(start), ...cands.slice(0, start)];
  for (const { e } of ordered) {
    const [a, b] = e.split('>');
    const next = { ...scenario, blocked: [...scenario.blocked, `${a}>${b}`, `${b}>${a}`] };
    if (canEscape(next, node)) return { edge: e, scenario: next };
  }
  return null;
}

export const describeEdge = (e) => {
  const [a, b] = e.split('>');
  return `between ${NODES[a].name} and ${NODES[b].name}`;
};
