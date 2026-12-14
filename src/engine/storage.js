// Results per attempt and achievements, kept in this browser only.
// Attempts are tied to an anonymized participant code, never a name (RA 10173).
const KEY_ATTEMPTS = 'er101.attempts';
const KEY_ACH = 'er101.achievements';
const KEY_CHARACTER = 'er101.character';

const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage unavailable: the run still works */
  }
};

export const ACHIEVEMENTS = [
  { id: 'escape-earthquake', label: 'Escape the Earthquake', desc: 'Finish an earthquake scenario.' },
  { id: 'escape-fire', label: 'Escape the Fire', desc: 'Finish a fire scenario.' },
  { id: 'zero-mistakes', label: 'Zero Mistakes', desc: 'Every decision protocol-aligned on the first try, no blocked paths.' },
  { id: 'alternate-route', label: 'Alternate Route Explorer', desc: 'Reach the assembly area using an alternate route.' },
  { id: 'extreme', label: 'Extreme Survivor', desc: 'Finish a scenario at Extreme Hazard.' },
  { id: 'stay-signal', label: 'Stay and Signal', desc: 'Correctly apply the stay-and-signal-for-help protocol.' },
  { id: 'prepared', label: 'Always Prepared', desc: 'Perfect score in a before-disaster mini-game.' },
  { id: 'aftershock', label: 'Aftershock Ready', desc: 'Drop, Cover and Hold during an aftershock.' },
  { id: 'coach', label: "Coach's Pick", desc: 'Finish a drill recommended by the AI Drill Coach.' },
  { id: 'untouched', label: 'Not a Scratch', desc: 'Finish a drill with full health.' },
];

export function earnedFor(run, report) {
  const e = [];
  if (run.outcome === 'injured') return [];
  e.push(run.scenario.disaster === 'earthquake' ? 'escape-earthquake' : 'escape-fire');
  if ((run.hp ?? 100) === 100) e.push('untouched');
  if (report.total && report.aligned === report.total && report.blockedTries === 0) e.push('zero-mistakes');
  if (report.routeUsed.includes('(alternate)')) e.push('alternate-route');
  if (run.scenario.severity === 'extreme') e.push('extreme');
  if (run.outcome === 'rescue') e.push('stay-signal');
  const firsts = (id) => report.decisions.filter((d) => d.id && d.id.startsWith(id));
  if (firsts('prep-').some((d) => d.firstGrade === 'best')) e.push('prepared');
  if (firsts('eq-aftershock').some((d) => d.firstGrade === 'best')) e.push('aftershock');
  if (run.fromCoach) e.push('coach');
  return e;
}

export function unlockAchievements(ids) {
  const have = read(KEY_ACH, {});
  const fresh = ids.filter((id) => !have[id]);
  ids.forEach((id) => (have[id] ||= new Date().toISOString()));
  write(KEY_ACH, have);
  return fresh;
}

export const getAchievements = () => read(KEY_ACH, {});

// All saved runs for one participant code ('' = this device's guest runs).
export const getAttempts = (participant = '') =>
  read(KEY_ATTEMPTS, []).filter((a) => (a.participant || '') === (participant || ''));

export function saveAttempt(run, report) {
  const list = read(KEY_ATTEMPTS, []);
  list.push({
    participant: run.participant || null,
    at: new Date().toISOString(),
    disaster: run.scenario.disaster,
    severity: run.scenario.severity,
    spawn: run.scenario.spawn,
    outcome: run.outcome,
    route: report.routeUsed,
    aligned: report.aligned,
    total: report.total,
    retries: report.retries,
    blockedTries: report.blockedTries,
    fromCoach: !!run.fromCoach,
    hp: run.hp ?? null,
    decisions: report.decisions.map((d) => ({ protocol: d.protocol, firstGrade: d.firstGrade, attempts: d.attempts })),
  });
  write(KEY_ATTEMPTS, list);
}

// Local visual appearance preference only (not attached to attempt logs).
export function loadSavedCharacter(fallback) {
  const saved = read(KEY_CHARACTER, null);
  return saved ? { ...fallback, ...saved } : fallback;
}

export function saveCharacter(character) {
  write(KEY_CHARACTER, character);
  return character;
}