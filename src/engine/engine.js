// Rule-based decision-evaluation engine.
// Deterministic program logic: no machine learning, no LLM. Every correct answer comes from
// protocols.json (the Emergency Protocol Matrix); routes come from building.json (pre-mapped,
// no real-time pathfinding).
import campus from '../data/campus.json';
import scenarios from '../data/scenarios.json';
import protocols from '../data/protocols.json';

export const NODES = campus.nodes;
export const PLAN = campus.plan;
export const GEOM = campus.geom;
export const FLOORS = campus.floors;
export const SEVERITIES = scenarios.severities;
export const DISASTERS = scenarios.disasters;
export const PROTOCOLS = protocols.rows;
const SEVERITY_ORDER = ['minor', 'severe', 'extreme'];

export const spawnPoints = () =>
  Object.entries(NODES)
    .filter(([, n]) => n.spawn)
    .map(([id, n]) => ({ id, ...n }));

const edge = (a, b) => `${a}>${b}`;

// Pre-mapped routes for a starting point. A room uses the plan of the hallway it opens onto.
export function routesFor(spawn) {
  const zone = campus.roomZone[spawn];
  const plans = campus.routes[zone || spawn] || [];
  return zone ? plans.map((r) => ({ ...r, path: [spawn, ...r.path] })) : plans;
}

// Severity decides how many of the spawn's pre-mapped routes are blocked (0, 1 or 2).
export function buildScenario({ disaster, severity, spawn }) {
  const blocked = new Set();
  const block = (e) => {
    const [a, b] = e.split('>');
    blocked.add(edge(a, b));
    blocked.add(edge(b, a));
  };
  const plans = routesFor(spawn);
  // Always leave at least one pre-mapped route open (Extreme: primary + one alternate blocked).
  plans
    .slice(0, Math.min(SEVERITIES[severity].blockRoutes, plans.length - 1))
    .forEach((r) => block(r.blockAt));
  // Hot door / fire right outside: the room itself is cut off (stay-and-signal case).
  const trap = scenarios.trapRooms?.[disaster]?.[severity] || [];
  if (trap.includes(spawn)) block(edge(spawn, campus.roomZone[spawn]));
  // Minor fire = a small fire right where the student is (the hallway outside a room).
  const fireNode = disaster === 'fire' && severity === 'minor' ? campus.roomZone[spawn] || spawn : null;
  return { disaster, severity, spawn, blocked: [...blocked], fireNode };
}

export const isBlocked = (scenario, from, to) => scenario.blocked.includes(edge(from, to));

// A permanently locked exit (e.g. a door that is not an exit route) is never passable.
export const isLocked = (exit) => !!exit.lock;
export const isPassable = (scenario, nodeId, exit) => !exit.lock && !isBlocked(scenario, nodeId, exit.to);

export const isTrapped = (scenario, nodeId) =>
  NODES[nodeId].exits.length > 0 && NODES[nodeId].exits.every((x) => !isPassable(scenario, nodeId, x));

// The first pre-mapped route from the spawn that is still fully open (primary, then alternates).
export function activeRoute(scenario) {
  const routes = routesFor(scenario.spawn);
  return (
    routes.find((r) => r.path.every((n, i) => i === 0 || !isBlocked(scenario, r.path[i - 1], n))) || null
  );
}

export function primaryBlockedAt(scenario, nodeId) {
  return NODES[nodeId].exits.some((x) => x.to && isBlocked(scenario, nodeId, x.to));
}

// Which interaction must be answered before the player can move on (orange arrows).
// queue = event interactions raised during the run (e.g. 'eq-aftershock#2'); they come first.
export function pendingInteraction(scenario, nodeId, doneIds, queue = []) {
  for (const q of queue) {
    if (doneIds.includes(q)) continue;
    const base = scenarios.interactions.find((it) => it.id === q.split('#')[0]);
    if (base) return { ...base, id: q };
  }
  return (
    scenarios.interactions.find((it) => {
      if (it.event) return false;
      if (it.disaster !== scenario.disaster) return false;
      if (!it.scenes.includes(NODES[nodeId].scene)) return false;
      if (it.onlyNodes && !it.onlyNodes.includes(nodeId)) return false;
      if (it.atFire && nodeId !== scenario.fireNode) return false;
      if (it.maxSeverity && SEVERITY_ORDER.indexOf(scenario.severity) > SEVERITY_ORDER.indexOf(it.maxSeverity)) return false;
      if (doneIds.includes(it.id)) return false;
      if (it.atSpawnOnly && nodeId !== scenario.spawn) return false;
      if (it.whenBlockedHere && !primaryBlockedAt(scenario, nodeId)) return false;
      if (it.whenTrapped && !isTrapped(scenario, nodeId)) return false;
      if (it.minSeverity && SEVERITY_ORDER.indexOf(scenario.severity) < SEVERITY_ORDER.indexOf(it.minSeverity))
        return false;
      return true;
    }) || null
  );
}

const GRADE_TO_FEEDBACK = { best: 'aligned', acceptable: 'partial', wrong: 'wrong' };

export function verdict(interaction, grade) {
  const row = PROTOCOLS[interaction.protocol];
  return {
    grade, // best | acceptable | wrong
    aligned: grade === 'best',
    canContinue: grade !== 'wrong',
    feedback: row.approved[GRADE_TO_FEEDBACK[grade]] || row.approved.aligned,
    correctAction: row.correctAction,
    situation: row.situation,
    source: row.source,
    protocol: interaction.protocol,
  };
}

export function evaluateChoice(interaction, choiceIndex) {
  return verdict(interaction, interaction.choices[choiceIndex].grade);
}

export function evaluateSequence(interaction, order) {
  const ok = order.length === interaction.steps.length && order.every((s, i) => s === interaction.steps[i]);
  return verdict(interaction, ok ? 'best' : 'wrong');
}

export function blockedConsequence(scenario, from, to) {
  const quake = scenario.disaster === 'earthquake';
  const row = PROTOCOLS[quake ? 'EQ-STAIR' : 'FI-EXIT'];
  return {
    title: quake ? 'This path is damaged' : 'Fire and smoke ahead',
    text: quake
      ? `${NODES[to].name} is blocked by debris. Going this way could get you hurt.`
      : `${NODES[to].name} is blocked by fire and thick smoke. Going this way risks smoke inhalation.`,
    correctAction: row.correctAction,
    source: row.source,
  };
}

// Gamification layer. XP rewards protocol-aligned first tries; it never changes what counts as correct.
export const XP = { best: 100, acceptable: 50, wrong: 20, blocked: -20, escaped: 200, rescue: 200 };
export function xpFor(log, outcome) {
  let xp = 0;
  let streak = 0;
  let bestStreak = 0;
  for (const l of log) {
    if (l.kind === 'blocked') {
      xp += XP.blocked;
      streak = 0;
    } else if (l.kind === 'decision') {
      xp += XP[l.firstGrade];
      streak = l.firstGrade === 'best' ? streak + 1 : 0;
      bestStreak = Math.max(bestStreak, streak);
    }
  }
  if (outcome) xp += XP[outcome];
  return { xp: Math.max(0, xp), streak, bestStreak };
}
export const starsFor = (score) => (score >= 90 ? 3 : score >= 60 ? 2 : 1);

// Deterministic part of the End Summary Report. Gemini only rewords this; it never changes it.
export function buildReport(run) {
  const decisions = run.log.filter((l) => l.kind === 'decision');
  const blockedTries = run.log.filter((l) => l.kind === 'blocked');
  const aligned = decisions.filter((d) => d.firstGrade === 'best').length;
  const partial = decisions.filter((d) => d.firstGrade === 'acceptable').length;
  const total = decisions.length;
  const retries = decisions.reduce((n, d) => n + (d.attempts - 1), 0);

  // The pre-mapped route that best matches where the player actually walked.
  const walked = new Set(run.path);
  const exitVia = run.path[run.path.length - 2];
  let used = null;
  let best = -1;
  for (const r of routesFor(run.scenario.spawn)) {
    const shared = r.path.filter((n) => walked.has(n)).length / r.path.length;
    if (shared > best + 1e-9) {
      best = shared;
      used = r;
    }
  }
  if (best < 0.8) used = null;
  const routeUsed =
    run.outcome === 'rescue'
      ? 'Stayed and signaled for help'
      : run.outcome === 'injured'
        ? 'Did not reach an exit (injured)'
        : used
        ? `${used.label}${used.id === 'primary' ? ' (primary)' : ' (alternate)'}`
        : `Exit via ${NODES[exitVia]?.name || 'unknown'} (alternate)`;

  const improvements = decisions
    .filter((d) => d.firstGrade !== 'best')
    .map((d) => ({ situation: d.situation, correctAction: d.correctAction, source: d.source }));
  if (blockedTries.length)
    improvements.push({
      situation: `Tried a blocked or hazardous path ${blockedTries.length} time${blockedTries.length > 1 ? 's' : ''}`,
      correctAction: 'Check the map and the maroon arrows before moving; take the pre-mapped alternate route',
      source: PROTOCOLS[run.scenario.disaster === 'earthquake' ? 'EQ-STAIR' : 'FI-EXIT'].source,
    });

  if (run.log.some((l) => l.kind === 'smoke'))
    improvements.push({
      situation: 'Ran out of oxygen in the smoke',
      correctAction: PROTOCOLS['FI-SMOKE'].correctAction,
      source: PROTOCOLS['FI-SMOKE'].source,
    });

  const score = total ? Math.round(((aligned + partial * 0.5) / total) * 100) : 0;

  const fallbackText = [
    `You completed the ${DISASTERS[run.scenario.disaster].label.toLowerCase()} scenario at ${SEVERITIES[run.scenario.severity].label} from ${NODES[run.scenario.spawn].name}. ` +
      (run.outcome === 'rescue'
        ? 'With no safe way out, you stayed and signaled for help, which is the protocol-aligned response.'
        : run.outcome === 'injured'
          ? 'Your health ran out before you reached an exit. Review the areas below and try the drill again.'
          : `You reached the assembly area using the ${routeUsed.toLowerCase()}.`) +
      ` ${aligned} of ${total} decisions were protocol-aligned on the first try.`,
    'What you did well:',
    ...[...new Set(decisions.filter((d) => d.firstGrade === 'best').map((d) => d.approvedFeedback))]
      .slice(0, 3)
      .map((t) => `• ${t}`),
    'Areas for improvement:',
    ...(improvements.length
      ? improvements.slice(0, 3).map((i) => `• ${i.situation}: ${i.correctAction}.`)
      : ['• None this run. Try a higher severity or a different starting location.']),
  ].join('\n');

  const { xp, bestStreak } = xpFor(run.log, run.outcome);
  const hp = run.hp ?? 100;
  const stars = run.outcome === 'injured' ? 0 : Math.max(1, starsFor(score) - (hp < 50 ? 1 : 0));
  return { decisions, aligned, partial, total, retries, blockedTries: blockedTries.length, routeUsed, improvements, score, fallbackText, xp, bestStreak, stars, hp };
}
