// Dev only: a sample finished run so the Finish / Summary screens can be previewed (#finish, #summary).
import { buildScenario, pendingInteraction, evaluateChoice, evaluateSequence, buildReport, activeRoute, verdict } from './engine/engine.js';

export function demoRun() {
  const scenario = buildScenario({ disaster: 'earthquake', severity: 'severe', spawn: 'r:121' });
  const path = activeRoute(scenario).path;
  const done = [];
  const log = [];
  for (const n of path) {
    let it;
    while ((it = pendingInteraction(scenario, n, done))) {
      done.push(it.id);
      const pick = it.choices ? it.choices.findIndex((c) => c.grade === (log.length === 2 ? 'acceptable' : 'best')) : null;
      const r = it.type === 'sequence' ? evaluateSequence(it, it.steps) : it.choices ? evaluateChoice(it, pick) : verdict(it, 'best');
      log.push({ kind: 'decision', id: it.id, protocol: r.protocol, situation: r.situation, correctAction: r.correctAction, source: r.source, approvedFeedback: r.feedback, firstGrade: r.grade, firstChoice: it.choices ? it.choices[pick].text : it.steps ? it.steps.join(' → ') : 'Held on until the shaking stopped', node: n, attempts: 1 });
    }
    if (n === path[1]) log.push({ kind: 'blocked', from: n, to: null });
  }
  const run = { scenario, path, log, outcome: 'escaped', participant: 'P-014' };
  return { run, report: buildReport(run) };
}
