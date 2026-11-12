import { useMemo } from 'react';
import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import { studentModel, recommend, AREAS, MASTERED, SKILL_LABEL } from '../engine/coach.js';
import { DISASTERS, SEVERITIES, NODES, PROTOCOLS } from '../engine/engine.js';

// AI Drill Coach: shows the student model (mastery per skill and per building) and the next drill.
export function CoachPick({ rec, onPlay, compact }) {
  return (
    <div className={`coach-pick ${compact ? 'is-compact' : ''}`}>
      <div className="coach-head">
        <span className="coach-badge">AI COACH</span>
        <strong>
          Next drill: {DISASTERS[rec.disaster].label} · {SEVERITIES[rec.severity].label} · {NODES[rec.spawn].name}
        </strong>
      </div>
      {!compact && (
        <ul className="coach-why">
          {rec.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
      )}
      <button className="pbtn pbtn-blue sm coach-go" onClick={onPlay}>Play Coach’s pick</button>
    </div>
  );
}

const Bar = ({ label, p, n }) => (
  <li className="mbar">
    <span className="mbar-label">{label}</span>
    <span className="mbar-track" aria-label={`${Math.round(p * 100)} percent`}>
      <i style={{ width: `${Math.round(p * 100)}%` }} className={p >= MASTERED ? 'is-done' : p < 0.4 ? 'is-low' : ''} />
    </span>
    <span className="mbar-num">{n ? `${Math.round(p * 100)}%` : 'new'}</span>
  </li>
);

export default function Coach({ participant, onParticipant, onPlay, onBack }) {
  const model = useMemo(() => studentModel(participant), [participant]);
  const rec = useMemo(() => recommend(participant, model), [participant, model]);
  const groups = ['earthquake', 'fire'].map((d) => ({
    d,
    ids: Object.keys(PROTOCOLS).filter((k) => PROTOCOLS[k].scenario === d),
  }));
  return (
    <MenuFrame>
      <SrTitle>AI Drill Coach</SrTitle>
      <div className="mpanel tall coach-panel">
        <div className="panel-nav">
          <button className="btn btn-chip" onClick={onBack}>‹ Back</button>
          <h2 className="panel-title">AI Drill Coach</h2>
          <span />
        </div>
        <p className="coach-note">
          {model.attempts
            ? `Based on your ${model.attempts} drill${model.attempts > 1 ? 's' : ''}. The coach learns from every answer (Bayesian Knowledge Tracing).`
            : 'Play one drill and the coach will start learning what you know.'}
        </p>
        <CoachPick rec={rec} onPlay={onPlay} />

        <h3>Route knowledge</h3>
        <ul className="mbars">
          {Object.entries(AREAS).map(([k, label]) => (
            <Bar key={k} label={label} p={model.areas[k]} n={model.areaSeen[k]} />
          ))}
        </ul>
        {groups.map(({ d, ids }) => (
          <div key={d}>
            <h3>{DISASTERS[d].label} skills</h3>
            <ul className="mbars">
              {ids.map((id) => (
                <Bar key={id} label={SKILL_LABEL(id)} p={model.skills[id]} n={model.seen[id]} />
              ))}
            </ul>
          </div>
        ))}
        <p className="fineprint left">
          Mastery is an estimate from your simulated response performance, not a measure of real-world preparedness.
        </p>
      </div>
    </MenuFrame>
  );
}
