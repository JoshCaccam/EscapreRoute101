import { useEffect, useState } from 'react';
import { fxPrefs, setFx, onFxChange, canVibrate, unlockAudio } from '../engine/sfx.js';

const Speaker = ({ on }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M1 5 H4 L8 1 V15 L4 11 H1 Z" fill="currentColor" />
    {on ? (
      <path d="M10 5 H11 V11 H10 Z M12 3 H13 V13 H12 Z" fill="currentColor" />
    ) : (
      <path d="M10 5 L11 4 L13 6 L15 4 L16 5 L14 7 L16 9 L15 10 L13 8 L11 10 L10 9 L12 7 Z" fill="currentColor" />
    )}
  </svg>
);
const Phone = ({ on }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M5 1 H11 V15 H5 Z M6 3 V12 H10 V3 Z" fill="currentColor" />
    {on && <path d="M2 4 H3 V12 H2 Z M13 4 H14 V12 H13 Z M0 6 H1 V10 H0 Z M15 6 H16 V10 H15 Z" fill="currentColor" />}
  </svg>
);

export default function FxToggles({ compact }) {
  const [p, setP] = useState(fxPrefs());
  useEffect(() => onFxChange(setP), []);
  const vib = canVibrate();
  return (
    <span className={`fx ${compact ? 'is-compact' : ''}`}>
      <button
        className={`fx-btn ${p.sound ? 'is-on' : ''}`}
        onClick={() => {
          unlockAudio();
          setFx('sound', !p.sound);
        }}
        aria-pressed={p.sound}
        aria-label="Sound effects"
        title={p.sound ? 'Sound on' : 'Sound off'}
      >
        <Speaker on={p.sound} />
        {!compact && <span>Sound {p.sound ? 'on' : 'off'}</span>}
      </button>
      {vib && (
        <button
          className={`fx-btn ${p.vibrate ? 'is-on' : ''}`}
          onClick={() => setFx('vibrate', !p.vibrate)}
          aria-pressed={p.vibrate}
          aria-label="Vibration"
          title={p.vibrate ? 'Vibration on' : 'Vibration off'}
        >
          <Phone on={p.vibrate} />
          {!compact && <span>Vibrate {p.vibrate ? 'on' : 'off'}</span>}
        </button>
      )}
    </span>
  );
}
