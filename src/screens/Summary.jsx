import { useEffect, useState } from 'react';
import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import { GRADE_UI } from '../components/Icons.jsx';
import { DISASTERS, SEVERITIES, NODES } from '../engine/engine.js';
import { fetchAiSummary } from '../engine/feedback.js';
import RouteReplay from '../components/RouteReplay.jsx';

export default function Summary({ run, report, onHome, onBack }) {
  const [ai, setAi] = useState(null);

  useEffect(() => {
    let live = true;
    fetchAiSummary(run, report).then((r) => live && setAi(r));
    return () => {
      live = false;
    };
  }, [run, report]);

  const s = run.scenario;
  return (
    <MenuFrame>
      <SrTitle>Escape Route 101</SrTitle>
      <div className="mpanel tall summary-panel">
        <div className="panel-nav">
          <button className="btn btn-chip" onClick={onBack}>‹ Back</button>
          <h2 className="panel-title">End Summary Report</h2>
          <span />
        </div>
        <p className="hint center">
          {DISASTERS[s.disaster].label} · {SEVERITIES[s.severity].label} · Start: {NODES[s.spawn].name}
          {run.participant ? ` · Participant ${run.participant}` : ''}
        </p>

        <div className="stats">
          <div className="stat stat-main">
            <span className="stat-num">{report.score}%</span>
            <span className="stat-lbl">Simulated response performance</span>
          </div>
          <div className="stat">
            <span className="stat-num">{report.aligned}/{report.total}</span>
            <span className="stat-lbl">Protocol-aligned on first try</span>
          </div>
          <div className="stat">
            <span className="stat-num">{report.retries + report.blockedTries}</span>
            <span className="stat-lbl">Retries and blocked paths</span>
          </div>
          <div className="stat">
            <span className="stat-txt">{report.routeUsed}</span>
            <span className="stat-lbl">Route used</span>
          </div>
        </div>

        <section className="recap">
          <div className="recap-head">
            <h3>Feedback</h3>
            {ai && (
              <span className={`badge ${ai.source === 'ai' ? 'badge-ai' : 'badge-fb'}`}>
                {ai.source === 'ai' ? 'AI-assisted wording (Gemini)' : ai.source === 'protocol' ? 'From the Emergency Protocol Matrix' : 'Approved feedback · AI unavailable'}
              </span>
            )}
          </div>
          {ai ? (
            <div className="recap-text">
              {ai.text.split('\n').filter(Boolean).map((line, i) => (
                <p key={i} className={/^(What you did well|Areas for improvement):?$/i.test(line.trim()) ? 'recap-label' : ''}>
                  {line}
                </p>
              ))}
            </div>
          ) : (
            <div className="skeleton" aria-busy="true" aria-label="Writing your summary">
              <i /><i /><i />
            </div>
          )}
          <p className="fineprint left">
            Correct answers are decided by the rule-based engine using the Emergency Protocol Matrix. Your next drill is chosen by the AI Drill Coach.
          </p>
        </section>

        <section>
          <h3>Replay your route</h3>
          <RouteReplay run={run} />
        </section>

        <section>
          <h3>Your decisions</h3>
          <ol className="log">
            {report.decisions.map((d, i) => {
              const g = GRADE_UI[d.firstGrade];
              return (
                <li key={i} className={`log-item ${g.cls}`}>
                  <div className="log-head">
                    <span className={`grade-pill ${g.cls}`}><g.Icon size={12} /> {g.short}</span>
                    <span className="log-sit">{d.situation}</span>
                  </div>
                  <p><span className="k">You chose:</span> {d.firstChoice}{d.attempts > 1 ? ` (${d.attempts} tries)` : ''}</p>
                  {d.firstGrade !== 'best' && <p><span className="k">Protocol:</span> {d.correctAction}</p>}
                  <p className="verdict-source">{d.source}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <p className="fineprint left">
          Simulated response performance describes this practice run only. It is not the same as real-world disaster preparedness.
        </p>
        <button className="btn btn-primary btn-lg btn-block" onClick={onHome}>Home</button>
      </div>
    </MenuFrame>
  );
}
