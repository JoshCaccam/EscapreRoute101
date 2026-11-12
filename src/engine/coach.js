// AI Adaptive Drill Coach.
//
// Student model: Bayesian Knowledge Tracing (BKT), the probabilistic model used in intelligent
// tutoring systems. For every skill it keeps P(learned) and updates it after each observed answer:
//   posterior = P(L)(1-slip) / [P(L)(1-slip) + (1-P(L))guess]        (if the first answer was correct)
//   posterior = P(L)slip / [P(L)slip + (1-P(L))(1-guess)]            (if it was not)
//   P(L) next = posterior + (1 - posterior) * learnRate
// Skills = each protocol in the Emergency Protocol Matrix + route knowledge for each building.
//
// Recommender: picks the disaster, severity and starting location that practise the weakest skills
// and the least-known building. It never decides what is correct; the protocols do that.
// Runs fully in the browser, offline, with no LLM.
import { NODES, PROTOCOLS, SEVERITIES, DISASTERS, spawnPoints } from './engine.js';
import scenarios from '../data/scenarios.json';
import { getAttempts } from './storage.js';

const BKT = { init: 0.2, learn: 0.15, slip: 0.1, guess: 0.25 };
export const MASTERED = 0.85;

export const AREAS = {
  B1: '1st Building',
  B2: '2nd Building',
  B3: '3rd Building',
  LIB: 'Library (Basement)',
  NUR: 'Nursing Building',
};
export function areaOf(spawn) {
  const n = NODES[spawn];
  if (!n) return null;
  if (n.floor === 0) return 'LIB';
  if (n.floor === 4 && n.building === 2) return 'NUR';
  return { 1: 'B1', 2: 'B2', 3: 'B3' }[n.building] || 'B2';
}

function update(p, correct) {
  const post = correct
    ? (p * (1 - BKT.slip)) / (p * (1 - BKT.slip) + (1 - p) * BKT.guess)
    : (p * BKT.slip) / (p * BKT.slip + (1 - p) * (1 - BKT.guess));
  return post + (1 - post) * BKT.learn;
}

export function studentModel(participant) {
  const attempts = getAttempts(participant);
  const skills = {};
  const seen = {};
  for (const id of Object.keys(PROTOCOLS)) skills[id] = BKT.init;
  const areas = Object.fromEntries(Object.keys(AREAS).map((a) => [a, BKT.init]));
  const areaSeen = {};
  for (const a of attempts) {
    for (const d of a.decisions || []) {
      if (!(d.protocol in skills)) continue;
      // "safe but not the best" counts as half-learned: one correct and one missed observation
      if (d.firstGrade === 'acceptable') skills[d.protocol] = update(update(skills[d.protocol], true), false);
      else skills[d.protocol] = update(skills[d.protocol], d.firstGrade === 'best');
      seen[d.protocol] = (seen[d.protocol] || 0) + 1;
    }
    const area = areaOf(a.spawn);
    if (area) {
      areas[area] = update(areas[area], a.outcome !== 'injured' && (a.blockedTries || 0) === 0);
      areaSeen[area] = (areaSeen[area] || 0) + 1;
    }
  }
  return { attempts: attempts.length, skills, seen, areas, areaSeen };
}

// Which places practise which skill.
const SKILL_SPAWN = {
  'EQ-CLASS': (n) => n.scene === 'classroom',
  'EQ-LIB': (n) => ['lab', 'library', 'canteen'].includes(n.scene),
  'EQ-HALL': (n) => ['hallway', 'lobby'].includes(n.scene),
  'FI-DOOR': (n, id) => (scenarios.trapRooms?.fire?.extreme || []).includes(id),
  'FI-TRAP': (n, id) => (scenarios.trapRooms?.fire?.extreme || []).includes(id),
};
const NEEDS_SEVERITY = { 'EQ-STAIR': 'severe', 'FI-EXIT': 'severe', 'FI-DOOR': 'extreme', 'FI-TRAP': 'extreme' };

export function recommend(participant, model = studentModel(participant)) {
  const reasons = [];
  // 1. disaster: the one whose skills are least mastered
  const avg = (d) => {
    const ids = Object.keys(PROTOCOLS).filter((k) => PROTOCOLS[k].scenario === d);
    return ids.reduce((s, k) => s + model.skills[k], 0) / ids.length;
  };
  const disasters = Object.keys(DISASTERS).sort((a, b) => avg(a) - avg(b));
  const disaster = disasters[0];

  // 2. weakest skill in that disaster
  const weak = Object.keys(PROTOCOLS)
    .filter((k) => PROTOCOLS[k].scenario === disaster)
    .sort((a, b) => model.skills[a] - model.skills[b] || (model.seen[a] || 0) - (model.seen[b] || 0));
  const target = weak[0];
  reasons.push(
    model.seen[target]
      ? `Your weakest skill: “${PROTOCOLS[target].situation}” (${Math.round(model.skills[target] * 100)}% mastered).`
      : `You have not practised “${PROTOCOLS[target].situation}” yet.`
  );

  // 3. severity from overall mastery, raised if the target skill needs blocked routes
  const m = avg(disaster);
  let severity = m < 0.45 ? 'minor' : m < 0.75 ? 'severe' : 'extreme';
  const need = NEEDS_SEVERITY[target];
  const order = ['minor', 'severe', 'extreme'];
  if (need && order.indexOf(severity) < order.indexOf(need)) severity = need;
  reasons.push(`${SEVERITIES[severity].label}: matches your ${DISASTERS[disaster].label.toLowerCase()} mastery (${Math.round(m * 100)}%).`);

  // 4. location: least-known building, preferring a spot that trains the target skill
  const area = Object.keys(AREAS).sort((a, b) => model.areas[a] - model.areas[b] || (model.areaSeen[a] || 0) - (model.areaSeen[b] || 0))[0];
  const spawns = spawnPoints();
  const fits = SKILL_SPAWN[target];
  const pool =
    spawns.filter((s) => areaOf(s.id) === area && (!fits || fits(s, s.id))).length > 0
      ? spawns.filter((s) => areaOf(s.id) === area && (!fits || fits(s, s.id)))
      : fits
        ? spawns.filter((s) => fits(s, s.id))
        : spawns.filter((s) => areaOf(s.id) === area);
  const pick = pool[(model.attempts * 7 + 3) % pool.length];
  const where = areaOf(pick.id);
  const pct = Math.round(model.areas[where] * 100);
  reasons.push(
    !model.areaSeen[where]
      ? `${AREAS[where]}: you have not evacuated from here yet.`
      : pct < MASTERED * 100
        ? `${AREAS[where]}: you know these routes least (${pct}%).`
        : `${AREAS[where]}: this spot trains your weakest skill.`
  );

  return { disaster, severity, spawn: pick.id, target, reasons };
}

export const SKILL_LABEL = (id) => PROTOCOLS[id]?.situation || id;
