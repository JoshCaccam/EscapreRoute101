import { useEffect, useRef, useState } from 'react';
import { verdict } from '../engine/engine.js';
import { Verdict } from './Interaction.jsx';
import { Bang } from './Icons.jsx';
import { sfx, vibrate, setAlarmBell } from '../engine/sfx.js';

// Fire safety equipment the student finds in the building and operates step by step:
//   Manual fire alarm  -> break the glass, pull the lever
//   Extinguisher       -> open the cabinet, check the pressure gauge, take it; at the fire: P.A.S.S.
//   Fire hose reel     -> open the cabinet, turn the valve, pull out the hose; at the fire: aim + sweep

export const GEAR_LABEL = { alarm: 'Fire alarm', extinguisher: 'Fire extinguisher', hose: 'Fire hose' };

export function GearIcon({ type, size = 40 }) {
  const s = { width: size, height: size };
  if (type === 'alarm')
    return (
      <svg viewBox="0 0 16 16" style={s} shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="1" width="12" height="14" fill="#d93a2b" stroke="#000" strokeWidth=".8" />
        <rect x="4" y="3" width="8" height="6" fill="#f4f4f4" />
        <rect x="7" y="4" width="2" height="4" fill="#d93a2b" />
        <rect x="4" y="11" width="8" height="2" fill="#fff" />
      </svg>
    );
  if (type === 'hose')
    return (
      <svg viewBox="0 0 16 16" style={s} shapeRendering="crispEdges" aria-hidden="true">
        <rect x="1" y="1" width="14" height="14" fill="#d93a2b" stroke="#000" strokeWidth=".8" />
        <circle cx="8" cy="8" r="5" fill="none" stroke="#f6c744" strokeWidth="1.6" />
        <circle cx="8" cy="8" r="2.6" fill="none" stroke="#f6c744" strokeWidth="1.2" />
        <rect x="7" y="7" width="2" height="2" fill="#333" />
      </svg>
    );
  return (
    <svg viewBox="0 0 16 16" style={s} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="4" width="6" height="11" fill="#d93a2b" stroke="#000" strokeWidth=".8" />
      <rect x="6" y="1" width="4" height="3" fill="#333" />
      <rect x="10" y="1" width="4" height="2" fill="#333" />
      <rect x="6" y="7" width="4" height="3" fill="#f4f4f4" />
    </svg>
  );
}

const Steps = ({ list, at }) => (
  <ol className="gear-steps">
    {list.map((t, i) => (
      <li key={t} className={i < at ? 'is-done' : i === at ? 'is-now' : ''}>{t}</li>
    ))}
  </ol>
);

// ---------- Manual fire alarm ----------
export function AlarmCard({ onDone, onClose }) {
  const [cracks, setCracks] = useState(0);
  const [pulled, setPulled] = useState(false);
  const [drag, setDrag] = useState(null);
  const [lever, setLever] = useState(0);
  const step = cracks < 3 ? 0 : pulled ? 2 : 1;

  const hitGlass = () => {
    if (cracks >= 3) return;
    sfx('glass');
    vibrate(30);
    setCracks((c) => c + 1);
  };
  const pull = () => {
    setPulled(true);
    setLever(1);
    setAlarmBell(true);
    sfx('alarm');
    vibrate([200, 80, 200]);
  };
  return (
    <div className="card question gear-card" role="dialog" aria-modal="true" aria-label="Fire alarm">
      <div className="card-tag"><Bang size={16} /> Fire alarm</div>
      <h2 className="q-prompt">{['Break the glass (tap it 3 times)', 'Pull the lever DOWN', 'The alarm is ringing!'][step]}</h2>
      <Steps list={['Break the glass', 'Pull the lever down', 'Alarm raised']} at={step} />
      <div
        className={`alarm-box ${pulled ? 'is-ringing' : ''}`}
        onPointerMove={(e) => {
          if (drag == null || step !== 1) return;
          const d = Math.max(0, Math.min(1, (e.clientY - drag) / 70));
          setLever(d);
          if (d >= 1) (setDrag(null), pull());
        }}
        onPointerUp={() => (setDrag(null), !pulled && setLever(0))}
      >
        <svg viewBox="0 0 100 120" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="5" y="5" width="90" height="110" fill="#d93a2b" stroke="#000" strokeWidth="3" />
          <text x="50" y="22" textAnchor="middle" className="alarm-text">FIRE</text>
          <rect x="22" y="30" width="56" height="44" fill={cracks >= 3 ? '#7b1a12' : '#cfe8f5'} stroke="#000" strokeWidth="2" />
          {cracks >= 1 && cracks < 3 && <polyline points="30,36 46,50 40,62 56,70" stroke="#555" strokeWidth="1.5" fill="none" />}
          {cracks >= 2 && cracks < 3 && <polyline points="70,34 54,48 66,58 60,72" stroke="#555" strokeWidth="1.5" fill="none" />}
          <rect x="44" y={36 + lever * 26} width="12" height="14" fill="#f4f4f4" stroke="#000" strokeWidth="2" />
          <text x="50" y="100" textAnchor="middle" className="alarm-text small">PULL DOWN</text>
        </svg>
        {step === 0 && <button className="gear-hit glass-hit" onClick={hitGlass} aria-label="Hit the glass" />}
        {step === 1 && (
          <button
            className="gear-hit lever-hit"
            style={{ top: `${30 + lever * 22}%` }}
            onPointerDown={(e) => (e.currentTarget.releasePointerCapture?.(e.pointerId), setDrag(e.clientY))}
            onClick={() => lever === 0 && drag == null && pull()}
            aria-label="Pull the lever down"
          />
        )}
      </div>
      {pulled ? (
        <Verdict result={verdict({ protocol: 'FI-RAISE' }, 'best')} onContinue={() => onDone(verdict({ protocol: 'FI-RAISE' }, 'best'))} />
      ) : (
        <div className="card-foot">
          <span className="hint">{step === 0 ? `Glass: ${cracks}/3` : 'Drag the white lever down, or tap it.'}</span>
          <button className="btn btn-ghost" onClick={onClose}>Not now</button>
        </div>
      )}
    </div>
  );
}

// ---------- Extinguisher / hose cabinet ----------
export function CabinetCard({ type, canFight, onTake, onClose }) {
  const [step, setStep] = useState(0);
  const [turns, setTurns] = useState(0);
  const ext = type === 'extinguisher';
  if (!canFight)
    return (
      <div className="card question gear-card" role="dialog" aria-modal="true">
        <div className="card-tag tag-red"><Bang size={16} /> {GEAR_LABEL[type]}</div>
        <h2 className="q-prompt">This fire is too big to fight.</h2>
        <p>An extinguisher or a hose is only for a small fire that has just started. A spreading fire is a job for the BFP. Your job is to get out safely.</p>
        <div className="verdict-actions"><button className="btn btn-primary" onClick={onClose} autoFocus>Keep evacuating</button></div>
      </div>
    );
  const labels = ext ? ['Open the cabinet', 'Check the pressure gauge', 'Take the extinguisher'] : ['Open the cabinet', 'Turn the valve (3 turns)', 'Pull out the hose'];
  const next = () => (sfx('clank'), vibrate(25), setStep((s) => s + 1));
  return (
    <div className="card question gear-card" role="dialog" aria-modal="true" aria-label={GEAR_LABEL[type]}>
      <div className="card-tag"><Bang size={16} /> {GEAR_LABEL[type]}</div>
      <h2 className="q-prompt">{step < 3 ? labels[step] : ext ? 'You have the extinguisher. Go back to the fire!' : 'The hose is ready. Go back to the fire!'}</h2>
      <Steps list={labels} at={step} />
      <div className="cabinet">
        <svg viewBox="0 0 120 120" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="10" y="5" width="100" height="110" fill="#8e1c14" stroke="#000" strokeWidth="3" />
          {ext ? (
            step < 3 && (
              <g>
                <rect x="48" y="30" width="24" height="70" fill="#d93a2b" stroke="#000" strokeWidth="2" />
                <rect x="52" y="20" width="16" height="10" fill="#333" />
                <circle cx="80" cy="34" r="9" fill="#fff" stroke="#000" strokeWidth="2" />
                <path d="M74 38 A8 8 0 0 1 86 38" stroke="#1f9d47" strokeWidth="3" fill="none" />
                <line x1="80" y1="34" x2={step >= 2 ? 84 : 76} y2={step >= 2 ? 28 : 40} stroke="#000" strokeWidth="2" />
              </g>
            )
          ) : (
            <g transform={`rotate(${turns * 120} 60 60)`}>
              <circle cx="60" cy="60" r="34" fill="none" stroke="#f6c744" strokeWidth="8" />
              <circle cx="60" cy="60" r="20" fill="none" stroke="#f6c744" strokeWidth="6" />
              <rect x="56" y="22" width="8" height="10" fill="#333" />
            </g>
          )}
          {step === 0 && <rect x="10" y="5" width="100" height="110" fill="#d93a2b" stroke="#000" strokeWidth="3" opacity=".95" />}
          {step === 0 && <rect x="92" y="54" width="10" height="14" fill="#f6c744" stroke="#000" strokeWidth="2" />}
          {step === 0 && <text x="60" y="64" textAnchor="middle" className="alarm-text">{ext ? 'FIRE EXT.' : 'FIRE HOSE'}</text>}
        </svg>
        {step === 0 && <button className="gear-hit" style={{ inset: 0 }} onClick={next} aria-label="Open the cabinet" />}
        {step === 1 && ext && <button className="gear-hit" style={{ left: '57%', top: '18%', width: '22%', height: '22%' }} onClick={next} aria-label="Check the gauge" />}
        {step === 1 && !ext && (
          <button
            className="gear-hit"
            style={{ inset: '15%' }}
            onClick={() => {
              sfx('clank');
              setTurns((t) => t + 1);
              if (turns + 1 >= 3) setStep(2);
            }}
            aria-label="Turn the valve"
          />
        )}
        {step === 2 && <button className="gear-hit" style={{ inset: '10%' }} onClick={next} aria-label={labels[2]} />}
      </div>
      {step === 1 && ext && <p className="hint">Tap the gauge. The needle must be in the green.</p>}
      {step === 2 && ext && <p className="hint ok-text">Pressure OK (green). Tap the extinguisher to take it.</p>}
      <div className="card-foot">
        <span className="hint">{step < 3 ? `Step ${step + 1} of 3` : ''}</span>
        {step >= 3 ? (
          <button className="btn btn-primary" onClick={() => onTake(type)} autoFocus>Take it</button>
        ) : (
          <button className="btn btn-ghost" onClick={onClose}>Not now</button>
        )}
      </div>
    </div>
  );
}

// ---------- Putting out the fire ----------
export function ExtinguishCard({ tool, onDone, onClose }) {
  const ext = tool === 'extinguisher';
  const steps = ext ? ['Pull the pin', 'Aim at the base', 'Squeeze and sweep'] : ['Aim at the base', 'Spray and sweep'];
  const [step, setStep] = useState(0);
  const [fire, setFire] = useState(100);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [spray, setSpray] = useState(null); // {x, y} in % while squeezing
  const box = useRef(null);
  const last = useRef(null);
  const aimStep = ext ? 1 : 0;
  const sweepStep = ext ? 2 : 1;
  const done = fire <= 0;
  const result = done ? verdict({ protocol: 'FI-EXT' }, mistakes ? 'acceptable' : 'best') : null;

  const pos = (e) => {
    const r = box.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const atBase = (p) => p.y > 68 && p.y < 92 && Math.abs(p.x - 50) < 28;
  const scale = 0.25 + (fire / 100) * 0.75;

  const tapScene = (e) => {
    if (step !== aimStep) return;
    const p = pos(e);
    if (atBase(p)) {
      sfx('clank');
      setHint('');
      setStep(sweepStep);
    } else {
      setMistakes((m) => m + 1);
      setHint('Aim lower: at the BASE of the flames, where the fuel is.');
      vibrate(60);
    }
  };
  const move = (e) => {
    if (step !== sweepStep || !spray || done) return;
    const p = pos(e);
    setSpray(p);
    if (!atBase(p)) {
      if (p.y < 68 && hint !== 'top') (setHint('top'), setMistakes((m) => m + 1));
      return;
    }
    setHint('');
    if (last.current != null) {
      const dx = Math.abs(p.x - last.current);
      if (dx > 0.5) setFire((f) => Math.max(0, f - dx * 0.9));
    }
    last.current = p.x;
  };
  useEffect(() => {
    if (!spray || done) return undefined;
    const t = setInterval(() => sfx('spray'), 380);
    return () => clearInterval(t);
  }, [spray, done]);
  useEffect(() => {
    if (done) (sfx('win'), vibrate([60, 40, 60]));
  }, [done]);
  // keyboard: hold Space to squeeze, arrow keys to sweep
  useEffect(() => {
    const key = (e) => {
      if (step === sweepStep && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        setSpray({ x: e.key === 'ArrowLeft' ? 36 : 64, y: 80 });
        setFire((f) => Math.max(0, f - 6));
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step, sweepStep]);

  return (
    <div className="card question gear-card" role="dialog" aria-modal="true" aria-label="Put out the fire">
      <div className="card-tag"><Bang size={16} /> {ext ? 'P.A.S.S.' : 'Fire hose'}</div>
      <h2 className="q-prompt">
        {done
          ? 'The fire is out!'
          : step === 0 && ext
            ? 'PULL the pin (tap the ring)'
            : step === aimStep
              ? 'AIM: tap where you should point the nozzle'
              : 'SQUEEZE (hold down) and SWEEP side to side'}
      </h2>
      <Steps list={steps} at={done ? steps.length : step} />
      <div
        ref={box}
        className={`fight ${spray ? 'is-spraying' : ''}`}
        onClick={tapScene}
        onPointerDown={(e) => step === sweepStep && (setSpray(pos(e)), (last.current = pos(e).x))}
        onPointerMove={move}
        onPointerUp={() => (setSpray(null), (last.current = null))}
        onPointerLeave={() => (setSpray(null), (last.current = null))}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="100" height="100" fill="#3a3f45" />
          <rect y="78" width="100" height="22" fill="#5a4636" />
          <rect x="40" y="78" width="20" height="16" fill="#5d6d7e" stroke="#222" strokeWidth=".8" />
          {!done && (
            <g transform={`translate(50 80) scale(${scale}) translate(-50 -80)`} className="fight-flame">
              <path d="M30 80 L33 50 L40 60 L44 30 L50 52 L56 22 L61 50 L66 38 L70 80 Z" fill="#e0392b" />
              <path d="M37 80 L42 58 L48 64 L52 44 L57 62 L63 80 Z" fill="#f39c12" />
              <path d="M44 80 L48 66 L52 70 L56 80 Z" fill="#f6e05e" />
            </g>
          )}
          {done && <path d="M45 76 Q50 60 47 50 Q55 40 50 28" stroke="#bbb" strokeWidth="2" fill="none" opacity=".7" />}
          {spray && !done && (
            <polygon points={`${ext ? 96 : 98},96 ${spray.x - 6},${spray.y} ${spray.x + 6},${spray.y + 4}`} fill={ext ? 'rgba(240,240,240,.85)' : 'rgba(120,190,255,.8)'} />
          )}
        </svg>
        {ext && step === 0 && (
          <button className="gear-hit pin-hit" onClick={(e) => (e.stopPropagation(), sfx('clank'), setStep(1))} aria-label="Pull the pin">
            <svg viewBox="0 0 30 40" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="8" y="10" width="14" height="30" fill="#d93a2b" stroke="#000" strokeWidth="1.5" />
              <rect x="10" y="2" width="10" height="8" fill="#333" />
              <circle cx="24" cy="8" r="5" fill="none" stroke="#f6c744" strokeWidth="2.5" />
            </svg>
          </button>
        )}
        {!done && step === sweepStep && (
          <div className="fight-meter" aria-label={`Fire ${Math.round(fire)}%`}><i style={{ width: `${fire}%` }} /></div>
        )}
      </div>
      {hint && hint !== 'top' && <p className="err">{hint}</p>}
      {hint === 'top' && <p className="err">Aim at the BASE of the fire, not the top.</p>}
      {result ? (
        <Verdict result={result} onContinue={() => onDone({ result, mistakes })} />
      ) : (
        <div className="card-foot">
          <span className="hint">{step === sweepStep ? 'Hold and move left-right over the base (or use ← →).' : 'No time limit.'}</span>
          <button className="btn btn-ghost" onClick={onClose}>Step back</button>
        </div>
      )}
    </div>
  );
}
