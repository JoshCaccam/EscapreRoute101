import { useMemo, useState } from 'react';
import { verdict, DISASTERS } from '../engine/engine.js';
import { GRADE_UI, Flame, Quake } from '../components/Icons.jsx';
import { sfx, vibrate, HAPTIC } from '../engine/sfx.js';

// "Before the disaster" stage, played before the simulation starts.
//   Earthquake -> pack an emergency go-bag (protocol EQ-KIT)
//   Fire       -> spot the fire hazards in a classroom (protocol FI-HAZARD)
// The result is logged like any other decision and feeds the summary and the drill coach.

const GOBAG = [
  { t: 'Drinking water', ok: true, c: '#5dade2' },
  { t: 'Flashlight', ok: true, c: '#f4d03f' },
  { t: 'First-aid kit', ok: true, c: '#e74c3c' },
  { t: 'Whistle', ok: true, c: '#bdc3c7' },
  { t: 'Battery radio', ok: true, c: '#7f8c8d' },
  { t: 'Extra batteries', ok: true, c: '#27ae60' },
  { t: 'Copies of IDs & contacts', ok: true, c: '#f0e6d2' },
  { t: 'Face mask', ok: true, c: '#aed6f1' },
  { t: 'Gaming console', ok: false, c: '#34495e' },
  { t: 'Perfume', ok: false, c: '#d2b4de' },
  { t: 'Heavy textbooks', ok: false, c: '#a04000' },
  { t: 'Pillow', ok: false, c: '#fdfefe' },
  { t: 'Makeup kit', ok: false, c: '#f5b7b1' },
  { t: 'Glass jars', ok: false, c: '#d6eaf8' },
];
const BAG_SIZE = 6;

const SPOTS = [
  { id: 'outlet', hazard: true, label: 'Overloaded outlet', x: 13, y: 63, w: 10, h: 12 },
  { id: 'cord', hazard: true, label: 'Damaged fan cord', x: 68, y: 48, w: 24, h: 34 },
  { id: 'door', hazard: true, label: 'Exit blocked by chairs', x: 52, y: 40, w: 13, h: 30 },
  { id: 'coil', hazard: true, label: 'Mosquito coil near papers', x: 27, y: 74, w: 16, h: 20 },
  { id: 'ext', hazard: false, label: 'Fire extinguisher', x: 88, y: 44, w: 7, h: 16 },
  { id: 'exit', hazard: false, label: 'Exit sign', x: 52, y: 26, w: 13, h: 7 },
  { id: 'detector', hazard: false, label: 'Smoke detector', x: 34, y: 8, w: 8, h: 7 },
];

function grade(correct, wrong, need) {
  if (correct >= need && wrong === 0) return 'best';
  if (correct >= need - 2 && wrong <= 1) return 'acceptable';
  return 'wrong';
}

function Result({ result, onRetry, onDone }) {
  const ui = GRADE_UI[result.grade];
  return (
    <div className={`verdict ${ui.cls}`} role="status">
      <div className="verdict-head"><ui.Icon size={18} /><strong>{ui.label}</strong></div>
      <p>{result.feedback}</p>
      {result.grade !== 'best' && <p className="verdict-protocol"><span>Protocol:</span> {result.correctAction}.</p>}
      <p className="verdict-source">Source: {result.source}</p>
      <div className="verdict-actions">
        {result.canContinue ? (
          <button className="btn btn-primary" onClick={onDone} autoFocus>Start the drill</button>
        ) : (
          <button className="btn btn-danger" onClick={onRetry} autoFocus>Try again</button>
        )}
      </div>
    </div>
  );
}

function GoBag({ onFinish }) {
  const items = useMemo(() => [...GOBAG].sort((a, b) => (a.t.length * 7) % 5 - (b.t.length * 7) % 5 || (a.t < b.t ? -1 : 1)), []);
  const [bag, setBag] = useState([]);
  const [res, setRes] = useState(null);
  const [tries, setTries] = useState(1);
  const [first, setFirst] = useState(null);
  const toggle = (t) => {
    if (res) return;
    sfx('open');
    setBag((b) => (b.includes(t) ? b.filter((x) => x !== t) : b.length < BAG_SIZE ? [...b, t] : b));
  };
  const check = () => {
    const correct = bag.filter((t) => GOBAG.find((g) => g.t === t).ok).length;
    const g = grade(correct, bag.length - correct, BAG_SIZE);
    const v = verdict({ protocol: 'EQ-KIT' }, g);
    if (!first) setFirst({ g, choice: bag.join(', ') });
    sfx(g);
    vibrate(HAPTIC[g]);
    setRes(v);
  };
  return (
    <>
      <p className="hint">Tap to pack up to {BAG_SIZE} items. Only bring what can save your life.</p>
      <div className="gobag">
        <div className="gobag-items">
          {items.map((it) => (
            <button key={it.t} className={`gb-item ${bag.includes(it.t) ? 'is-in' : ''} ${res ? (it.ok ? 'is-ok' : bag.includes(it.t) ? 'is-bad' : '') : ''}`} onClick={() => toggle(it.t)} aria-pressed={bag.includes(it.t)}>
              <i style={{ background: it.c }} />
              {it.t}
            </button>
          ))}
        </div>
        <div className="gobag-bag" aria-label="Your go-bag">
          <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M10 4 H22 V8 H26 V30 H6 V8 H10 Z M12 6 V8 H20 V6 Z" fill="#c0392b" />
            <rect x="9" y="14" width="14" height="8" fill="#922b21" />
            <rect x="15" y="15" width="2" height="6" fill="#fff" />
            <rect x="13" y="17" width="6" height="2" fill="#fff" />
          </svg>
          <strong>{bag.length}/{BAG_SIZE}</strong>
          <ul>{bag.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </div>
      {res ? (
        <Result
          result={res}
          onRetry={() => { setRes(null); setBag([]); setTries((n) => n + 1); }}
          onDone={() => onFinish({ protocol: 'EQ-KIT', first, result: res, attempts: tries })}
        />
      ) : (
        <div className="card-foot">
          <span className="hint">Bag: {bag.length} of {BAG_SIZE}</span>
          <button className="btn btn-primary" disabled={!bag.length} onClick={check}>Check my go-bag</button>
        </div>
      )}
    </>
  );
}

function SpotHazards({ onFinish }) {
  const [hits, setHits] = useState([]);
  const [res, setRes] = useState(null);
  const [tries, setTries] = useState(1);
  const [first, setFirst] = useState(null);
  const need = SPOTS.filter((s) => s.hazard).length;
  const tap = (s) => {
    if (res || hits.includes(s.id)) return;
    sfx(s.hazard ? 'best' : 'wrong');
    vibrate(s.hazard ? HAPTIC.best : HAPTIC.wrong);
    setHits((h) => [...h, s.id]);
  };
  const check = () => {
    const correct = hits.filter((id) => SPOTS.find((s) => s.id === id).hazard).length;
    const g = grade(correct, hits.length - correct, need);
    if (!first) setFirst({ g, choice: hits.map((id) => SPOTS.find((s) => s.id === id).label).join(', ') || 'nothing' });
    sfx(g);
    setRes(verdict({ protocol: 'FI-HAZARD' }, g));
  };
  return (
    <>
      <p className="hint">Tap everything in the classroom that could start a fire or block your escape. ({hits.filter((id) => SPOTS.find((s) => s.id === id).hazard).length}/{need} found)</p>
      <div className="spot">
        <svg viewBox="0 0 320 200" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="320" height="200" fill="#8fb3d1" />
          <rect x="0" y="150" width="320" height="50" fill="#2f4b46" />
          <rect x="20" y="40" width="80" height="48" fill="#1f3b2d" stroke="#6b4a2b" strokeWidth="4" />
          <rect x="108" y="16" width="20" height="10" fill="#eee" />{/* smoke detector */}
          <rect x="166" y="52" width="40" height="10" fill="#1f9d47" />{/* exit sign */}
          <rect x="166" y="66" width="40" height="84" fill="#4b5d73" />{/* door */}
          {[0, 1, 2, 3].map((i) => <rect key={i} x={160 + (i % 2) * 22} y={110 - i * 10} width="24" height="8" fill="#6e4528" stroke="#3a2717" />)}
          <rect x="284" y="90" width="12" height="28" fill="#d93a2b" /><rect x="286" y="84" width="8" height="6" fill="#222" />{/* extinguisher */}
          <rect x="38" y="122" width="22" height="16" fill="#eee" stroke="#555" />{/* outlet */}
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${42 + i * 4} 130 q ${-10 + i * 5} 20 ${-20 + i * 10} 30`} stroke="#222" strokeWidth="2" fill="none" />)}
          <rect x="245" y="132" width="40" height="8" fill="#555" /><rect x="262" y="120" width="6" height="14" fill="#555" /><circle cx="265" cy="112" r="14" fill="#ccc" stroke="#555" strokeWidth="2" />{/* fan */}
          <path d="M245 140 L232 150 L238 152 L226 162" stroke="#222" strokeWidth="2" fill="none" /><rect x="230" y="150" width="6" height="4" fill="#f39c12" />
          <rect x="90" y="168" width="40" height="14" fill="#f4f1e8" /><rect x="96" y="162" width="30" height="6" fill="#fdfefe" />{/* papers */}
          <circle cx="112" cy="160" r="8" fill="none" stroke="#2e7d32" strokeWidth="3" /><rect x="111" y="150" width="2" height="4" fill="#ccc" />{/* coil */}
          {[[40, 152], [200, 160], [120, 140]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width="36" height="6" fill="#5a3a22" /><rect x={x + 4} y={y + 6} width="4" height="14" fill="#2b1d12" /><rect x={x + 28} y={y + 6} width="4" height="14" fill="#2b1d12" /></g>)}
        </svg>
        {SPOTS.map((s) => {
          const hit = hits.includes(s.id);
          return (
            <button key={s.id} className={`spot-hit ${hit ? (s.hazard ? 'is-ok' : 'is-bad') : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }} onClick={() => tap(s)} aria-label={s.label}>
              {hit && <span>{s.label}</span>}
            </button>
          );
        })}
      </div>
      {res ? (
        <Result
          result={res}
          onRetry={() => { setRes(null); setHits([]); setTries((n) => n + 1); }}
          onDone={() => onFinish({ protocol: 'FI-HAZARD', first, result: res, attempts: tries })}
        />
      ) : (
        <div className="card-foot">
          <span className="hint">No time limit.</span>
          <button className="btn btn-primary" disabled={!hits.length} onClick={check}>I'm done</button>
        </div>
      )}
    </>
  );
}

export default function Prep({ settings, onStart, onSkip }) {
  const quake = settings.disaster === 'earthquake';
  const finish = ({ protocol, first, result, attempts }) =>
    onStart([
      {
        kind: 'decision',
        id: quake ? 'prep-gobag' : 'prep-hazards',
        node: 'prep',
        protocol,
        situation: result.situation,
        correctAction: result.correctAction,
        source: result.source,
        approvedFeedback: verdict({ protocol }, first.g).feedback,
        firstGrade: first.g,
        firstChoice: first.choice,
        finalChoice: first.choice,
        attempts,
      },
    ]);
  return (
    <div className="prep">
      <div className="card prep-card">
        <div className="card-tag">{quake ? <Quake size={16} /> : <Flame size={16} />} Before the {DISASTERS[settings.disaster].label.toLowerCase()} · Stage 1 of 3</div>
        <h2>{quake ? 'Pack your emergency go-bag' : 'Spot the fire hazards'}</h2>
        {quake ? <GoBag onFinish={finish} /> : <SpotHazards onFinish={finish} />}
        <button className="btn btn-ghost prep-skip" onClick={onSkip}>Skip to the drill</button>
      </div>
    </div>
  );
}
