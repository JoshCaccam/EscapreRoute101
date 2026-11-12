import { useMemo, useState } from 'react';
import { recommend } from '../engine/coach.js';
import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import CampusMini from '../components/CampusMini.jsx';
import LocationPicker from '../components/LocationPicker.jsx';
import { Quake, Flame } from '../components/Icons.jsx';
import { DISASTERS, SEVERITIES, NODES } from '../engine/engine.js';

const Search = () => (
  <svg viewBox="0 0 16 16" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M6 1 H10 V2 H11 V3 H12 V7 H11 V8 H10 V9 H6 V8 H5 V7 H4 V3 H5 V2 H6 Z M6 3 V7 H10 V3 Z" fill="#111" />
    <path d="M4 9 H6 V10 H5 V11 H4 V12 H3 V13 H2 V14 H1 V12 H2 V11 H3 V10 H4 Z" fill="#111" />
  </svg>
);

export default function Setup({ value, onChange, onBack, onStart, onCoach }) {
  const rec = useMemo(() => recommend(value.participant), [value.participant]);
  const set = (k, v) => onChange({ ...value, [k]: v });
  const [picking, setPicking] = useState(() => import.meta.env.DEV && location.hash === '#setup-pick');
  const n = NODES[value.spawn];
  const loc =
    value.spawn === 'random' || !n
      ? 'Random'
      : n.sign
        ? /^\d+$/.test(n.sign) ? `Room ${n.sign}` : n.name
        : n.scene === 'hallway' && !n.image
          ? 'Hallway'
          : n.name.split(' · ')[0];

  return (
    <MenuFrame>
      <SrTitle>Select your simulation</SrTitle>
      {picking ? (
        <LocationPicker
          value={value.spawn}
          onClose={() => setPicking(false)}
          onPick={(id) => {
            set('spawn', id);
            setPicking(false);
          }}
        />
      ) : (
        <section className="mpanel setup-box">
          <div className="mpanel-nav">
            <button className="pill" onClick={onBack}>◂ Back</button>
          </div>
          <h2 className="ptitle white">Select your simulation</h2>

          <div className="setup-cols">
            <div className="setup-left">
              <fieldset className="sbox">
                <legend>Disaster</legend>
                {Object.entries(DISASTERS).map(([id, d]) => (
                  <button
                    key={id}
                    className={`opt-pill ${value.disaster === id ? 'is-on' : ''}`}
                    aria-pressed={value.disaster === id}
                    onClick={() => set('disaster', id)}
                  >
                    <span className="opt-ico">{id === 'fire' ? <Flame size={18} /> : <Quake size={18} />}</span>
                    {d.label}
                  </button>
                ))}
              </fieldset>
              <fieldset className="sbox">
                <legend>Disaster Severity</legend>
                {Object.entries(SEVERITIES).map(([id, s]) => (
                  <button
                    key={id}
                    className={`opt-pill caps ${value.severity === id ? 'is-on' : ''}`}
                    aria-pressed={value.severity === id}
                    onClick={() => set('severity', id)}
                    title={s.summary}
                  >
                    {s.label}
                  </button>
                ))}
              </fieldset>
            </div>

            <fieldset className="sbox setup-right">
              <legend>Location</legend>
              <button className="loc-art" onClick={() => setPicking(true)} aria-label="Open campus map to choose a location">
                <CampusMini selected={value.spawn === 'random' ? null : value.spawn} />
              </button>
              <button className="opt-pill is-on loc-btn" onClick={() => setPicking(true)}>
                <span className="loc-name">{loc}</span>
                <Search />
              </button>
              <p className="sev-hint">{SEVERITIES[value.severity].summary}</p>
            </fieldset>
          </div>

          <button className="coach-mini" onClick={onCoach} title={rec.reasons.join(' ')}>
            <span className="coach-badge">AI COACH</span> Pick for you: {DISASTERS[rec.disaster].label} · {SEVERITIES[rec.severity].label} · {NODES[rec.spawn].name} ▸
          </button>
          <button className="pbtn pbtn-blue start-btn" onClick={onStart}>
            Start Simulation
          </button>
        </section>
      )}
    </MenuFrame>
  );
}
