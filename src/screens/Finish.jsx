import Scene from '../components/Scene.jsx';
import { NODES } from '../engine/engine.js';
import { ACHIEVEMENTS } from '../engine/storage.js';
import { Star } from '../components/Icons.jsx';
import { useEffect, useMemo } from 'react';
import { recommend } from '../engine/coach.js';
import { CoachPick } from './Coach.jsx';
import { sfx, vibrate, HAPTIC } from '../engine/sfx.js';

export default function Finish({ run, report, fresh, participant, onSummary, onAch, onAgain, onHome, onCoach }) {
  const rec = useMemo(() => recommend(participant), [participant]);
  const viaGate = run.exitNode === 'gate:main';
  const rescue = run.outcome === 'rescue';
  const injured = run.outcome === 'injured';
  useEffect(() => {
    sfx(injured ? 'wrong' : 'win');
    vibrate(injured ? HAPTIC.wrong : HAPTIC.win);
  }, []);
  const node = rescue || injured ? NODES[run.path[run.path.length - 1]] : NODES.quad;
  return (
    <div className="finish">
      <Scene node={node} disaster={run.scenario.disaster} severity={rescue || injured ? run.scenario.severity : 'minor'} />
      <div className="finish-card card">
        <div className={`card-tag ${injured ? 'tag-red' : rescue ? 'tag-orange' : 'tag-green'}`}>{injured ? 'Injured' : rescue ? 'Awaiting rescue' : 'Evacuated'}</div>
        <h2 className="finish-title">
          {injured ? 'You were injured. Try the drill again!' : rescue ? 'You stayed safe and signaled for help' : viaGate ? 'You made it out through the Main Gate!' : 'Congratulations, you made it out safely!'}
        </h2>
        <div className="stars" aria-label={`${report.stars} of 3 stars`}>
          {report.hp != null && <span className="finish-hp">HP {report.hp}</span>}
          {[1, 2, 3].map((i) => (
            <span key={i} className={`star-wrap ${i <= report.stars ? 'is-on' : ''}`} style={{ animationDelay: `${i * 0.18}s` }}>
              <Star size={44} on={i <= report.stars} />
            </span>
          ))}
        </div>
        <div className="xp-total">
          <span>+{report.xp} XP</span>
          {report.bestStreak >= 2 && <span className="xp-streak">Best streak x{report.bestStreak}</span>}
        </div>
        <p className="hint">
          {report.aligned} of {report.total} decisions protocol-aligned on the first try · Route: {report.routeUsed}
        </p>
        {fresh.length > 0 && (
          <p className="new-ach">
            New achievement{fresh.length > 1 ? 's' : ''}: {fresh.map((id) => ACHIEVEMENTS.find((a) => a.id === id).label).join(', ')}
          </p>
        )}
        {viaGate && <p className="hint">The Quadrangle is still the assembly area: report to your teacher for the headcount.</p>}
        <CoachPick rec={rec} onPlay={onCoach} compact />
        <div className="stack">
          <button className="btn btn-primary btn-lg" onClick={onSummary} autoFocus>Generate End Summary Report</button>
          <button className="btn btn-warn" onClick={onAch}>View Achievements</button>
          <div className="row">
            <button className="btn btn-ghost" onClick={onAgain}>Play again</button>
            <button className="btn btn-ghost" onClick={onHome}>End Simulation</button>
          </div>
        </div>
      </div>
    </div>
  );
}
