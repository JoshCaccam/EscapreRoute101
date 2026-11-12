import { useEffect, useRef, useState } from 'react';
import { verdict } from '../engine/engine.js';
import { Verdict } from './Interaction.jsx';
import { Bang } from './Icons.jsx';
import { vibrate, sfx } from '../engine/sfx.js';

// Hands-on actions: the student does the protocol with their hands instead of picking a text answer.

// "Hold On!" - press and hold (mouse, finger or Space bar) until the shaking stops.
export function HoldCard({ interaction, onResolve, onGrade }) {
  const SECONDS = interaction.seconds || 5;
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [jolt, setJolt] = useState(false);
  const [result, setResult] = useState(null);
  const [attempts, setAttempts] = useState(1);
  const first = useRef(null);
  const timer = useRef(null);
  // Refs, not state, decide what a press/release does: state from an old render must never
  // cancel a hold that is still going.
  const holdingRef = useRef(false);
  const doneRef = useRef(false);

  const finish = (grade) => {
    clearInterval(timer.current);
    holdingRef.current = false;
    doneRef.current = true;
    setHolding(false);
    if (!first.current) first.current = grade;
    onGrade?.(grade);
    setResult(verdict(interaction, grade));
  };
  const start = () => {
    if (doneRef.current || holdingRef.current) return;
    holdingRef.current = true;
    setHolding(true);
    setProgress(0);
    const t0 = Date.now();
    let lastJolt = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / (SECONDS * 1000)) * 100);
      setProgress(p);
      if (p - lastJolt > 22) {
        lastJolt = p;
        setJolt(true);
        vibrate([180, 60, 120]);
        setTimeout(() => setJolt(false), 350);
      }
      if (p >= 100) finish('best');
    }, 60);
  };
  const stop = () => {
    if (!holdingRef.current || doneRef.current) return;
    finish('wrong'); // let go while it is still shaking
  };
  const handlers = useRef({ start, stop });
  handlers.current = { start, stop };

  // Space bar works like the button. Registered once; the timer is only cleared when the card closes.
  useEffect(() => {
    const down = (e) => e.code === 'Space' && (e.preventDefault(), !e.repeat && handlers.current.start());
    const up = (e) => e.code === 'Space' && (e.preventDefault(), handlers.current.stop());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      clearInterval(timer.current);
    };
  }, []);

  return (
    <div className="card question action-card" role="dialog" aria-modal="true" aria-labelledby="h-prompt">
      <div className="card-tag"><Bang size={16} /> Hands-on action</div>
      <h2 id="h-prompt" className="q-prompt">{interaction.prompt}</h2>
      <div className={`hold ${holding ? 'is-holding' : ''} ${jolt ? 'is-jolt' : ''}`}>
        <svg viewBox="0 0 64 40" shapeRendering="crispEdges" aria-hidden="true" className="hold-art">
          <rect x="4" y="8" width="56" height="5" fill="#6e4528" />
          <rect x="7" y="13" width="4" height="25" fill="#3a2717" />
          <rect x="53" y="13" width="4" height="25" fill="#3a2717" />
          <rect x="22" y="26" width="18" height="10" fill="#2d7ff9" />
          <rect x="17" y="24" width="7" height="7" fill="#f1c9a5" />
          <rect x="17" y="22" width="7" height="2" fill="#222" />
          <rect x="40" y={holding ? 14 : 24} width="3" height={holding ? 14 : 6} fill="#f1c9a5" />
          <rect x="18" y="36" width="24" height="2" fill="#222" />
        </svg>
        <div className="hold-bar" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>
        {!result && (
          <button
            className="hold-btn"
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId); // keep holding even if the finger slides off
              } catch {
                /* not supported: holding still works */
              }
              start();
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Press and hold to hold on to the desk"
          >
            {holding ? (jolt ? 'Keep holding!' : 'Holding on…') : progress ? 'Press and hold again' : 'Press and HOLD'}
          </button>
        )}
        <p className="hint">Mouse, finger or Space bar. Do not let go until the shaking stops.</p>
      </div>
      {result && (
        <Verdict
          result={result}
          onRetry={() => {
            doneRef.current = false;
            setResult(null);
            setProgress(0);
            setAttempts((a) => a + 1);
          }}
          onContinue={() =>
            onResolve({ result, firstGrade: first.current, firstChoice: first.current === 'best' ? 'Held on until the shaking stopped' : 'Let go while it was still shaking', finalChoice: 'Held on', attempts })
          }
        />
      )}
    </div>
  );
}

// "Signal for help" - shake the phone (or tap the cloth fast) to wave a bright cloth at the window.
export function SignalCard({ interaction, onResolve, onGrade }) {
  const [level, setLevel] = useState(0);
  const [result, setResult] = useState(null);
  const [wave, setWave] = useState(0);
  const lastShake = useRef(0);

  const bump = (n) => {
    if (result) return;
    setWave((w) => w + 1);
    setLevel((l) => Math.min(100, l + n));
  };
  useEffect(() => {
    if (level >= 100 && !result) {
      sfx('win');
      onGrade?.('best');
      setResult(verdict(interaction, 'best'));
    }
  }, [level]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const decay = setInterval(() => setLevel((l) => (result ? l : Math.max(0, l - 1.2))), 120);
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      if (g > 17 && Date.now() - lastShake.current > 150) {
        lastShake.current = Date.now();
        bump(7);
      }
    };
    window.addEventListener('devicemotion', onMotion);
    return () => {
      clearInterval(decay);
      window.removeEventListener('devicemotion', onMotion);
    };
  });
  const tap = () => {
    // iPhones ask permission for motion the first time
    if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission && !lastShake.current) {
      DeviceMotionEvent.requestPermission().catch(() => {});
      lastShake.current = 1;
    }
    sfx('open');
    bump(9);
  };

  return (
    <div className="card question action-card" role="dialog" aria-modal="true" aria-labelledby="s-prompt">
      <div className="card-tag"><Bang size={16} /> Hands-on action</div>
      <h2 id="s-prompt" className="q-prompt">{interaction.prompt}</h2>
      <div className="signal">
        <button className="signal-window" onClick={tap} aria-label="Wave the cloth" disabled={!!result}>
          <svg viewBox="0 0 80 60" shapeRendering="crispEdges" aria-hidden="true">
            <rect width="80" height="60" fill="#5d6d7e" />
            <rect x="8" y="6" width="64" height="44" fill="#9fd4f0" />
            <rect x="39" y="6" width="2" height="44" fill="#5d6d7e" />
            {level > 40 && <rect x="56" y="34" width="10" height="12" fill="#e74c3c" />}
            <g transform={`rotate(${wave % 2 ? -18 : 18} 30 40)`}>
              <rect x="29" y="22" width="3" height="22" fill="#f1c9a5" />
              <rect x="31" y="14" width="18" height="12" fill="#ff8c00" />
            </g>
          </svg>
        </button>
        <div className="hold-bar signal-bar" aria-label={`Signal strength ${Math.round(level)}%`}><i style={{ width: `${level}%` }} /></div>
        <p className="hint">{result ? 'A rescuer saw your signal!' : 'Shake your phone, or tap the window fast, until the bar is full.'}</p>
      </div>
      {result && (
        <Verdict
          result={result}
          onContinue={() => onResolve({ result, firstGrade: 'best', firstChoice: 'Waved a bright cloth at the window', finalChoice: 'Signaled for help', attempts: 1 })}
        />
      )}
    </div>
  );
}
