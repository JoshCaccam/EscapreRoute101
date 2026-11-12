import { useEffect, useState } from 'react';
import FloorMap from './FloorMap.jsx';
import { NODES } from '../engine/engine.js';
import { GRADE_UI } from './Icons.jsx';

// Animated replay of the student's own route on the campus map, step by step,
// with the decisions and blocked attempts shown where they happened.
export default function RouteReplay({ run }) {
  const path = run.path;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return undefined;
    if (i >= path.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const t = setTimeout(() => setI((n) => n + 1), 750);
    return () => clearTimeout(t);
  }, [i, playing, path.length]);

  const here = path[i];
  const events = run.log.filter((l) => (l.kind === 'decision' && l.node === here) || (l.kind === 'blocked' && l.from === here));

  return (
    <div className="replay">
      <FloorMap scenario={run.scenario} current={here} visited={path.slice(0, i + 1)} />
      <div className="replay-bar">
        <button
          className="btn btn-chip"
          onClick={() => {
            if (i >= path.length - 1) setI(0);
            setPlaying((p) => !p || i >= path.length - 1);
          }}
        >
          {playing ? '❚❚ Pause' : i >= path.length - 1 ? '↺ Replay' : '▶ Play'}
        </button>
        <input
          type="range"
          min="0"
          max={path.length - 1}
          value={i}
          onChange={(e) => {
            setPlaying(false);
            setI(+e.target.value);
          }}
          aria-label="Replay step"
        />
        <span className="replay-step">
          {i + 1}/{path.length}
        </span>
      </div>
      <p className="replay-where">
        <strong>{NODES[here].name}</strong>
      </p>
      <ul className="replay-events">
        {events.map((e, k) =>
          e.kind === 'blocked' ? (
            <li key={k} className="g-wrong">✕ Tried a blocked or wrong path here</li>
          ) : (
            <li key={k} className={GRADE_UI[e.firstGrade].cls}>
              {GRADE_UI[e.firstGrade].short}: {e.situation}
            </li>
          )
        )}
      </ul>
    </div>
  );
}
