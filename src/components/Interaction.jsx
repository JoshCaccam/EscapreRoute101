import { useMemo, useState } from 'react';
import { evaluateChoice, evaluateSequence } from '../engine/engine.js';
import { GRADE_UI, Bubble, Bang } from './Icons.jsx';

const LETTERS = ['A', 'B', 'C', 'D'];

function shuffle(arr, seed) {
  const a = arr.map((v, i) => [v, i]);
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const seedOf = (id) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) + new Date().getMinutes();

export function Verdict({ result, onContinue, onRetry }) {
  const ui = GRADE_UI[result.grade];
  return (
    <div className={`verdict ${ui.cls}`} role="status" aria-live="polite">
      <div className="verdict-head">
        <ui.Icon size={18} />
        <strong>{ui.label}</strong>
      </div>
      <p>{result.feedback}</p>
      {result.grade !== 'best' && (
        <p className="verdict-protocol">
          <span>Protocol:</span> {result.correctAction}.
        </p>
      )}
      <p className="verdict-source">Source: {result.source}</p>
      <div className="verdict-actions">
        {result.canContinue ? (
          <button className="btn btn-primary" onClick={onContinue} autoFocus>
            Continue
          </button>
        ) : (
          <button className="btn btn-danger" onClick={onRetry} autoFocus>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function QuestionCard({ interaction, onResolve, onClose, onGrade }) {
  const order = useMemo(() => shuffle(interaction.choices, seedOf(interaction.id)), [interaction]);
  const [picked, setPicked] = useState(null); // index into interaction.choices
  const [wrongs, setWrongs] = useState([]);
  const [firstPick, setFirstPick] = useState(null);
  const result = picked != null ? evaluateChoice(interaction, picked) : null;
  const action = interaction.icon === 'action';

  const pick = (i) => {
    if (result) return;
    if (firstPick == null) setFirstPick(i);
    setPicked(i);
    onGrade?.(interaction.choices[i].grade);
  };

  return (
    <div className="card question" role="dialog" aria-modal="true" aria-labelledby="q-prompt">
      <div className="card-tag">
        {action ? <Bang size={16} /> : <Bubble size={16} />}
        {action ? 'Interactive action' : 'Interactive question'}
      </div>
      <h2 id="q-prompt" className="q-prompt">{interaction.prompt}</h2>
      <ol className="choices">
        {order.map(([c, i], k) => {
          const state =
            picked === i ? GRADE_UI[c.grade].cls : wrongs.includes(i) ? 'g-wrong is-used' : '';
          return (
            <li key={i}>
              <button
                className={`choice ${state}`}
                onClick={() => pick(i)}
                disabled={!!result || wrongs.includes(i)}
              >
                <span className="choice-letter">{LETTERS[k]}</span>
                <span className="choice-text">{c.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {result ? (
        <Verdict
          result={result}
          onRetry={() => {
            setWrongs((w) => [...w, picked]);
            setPicked(null);
          }}
          onContinue={() =>
            onResolve({
              result,
              firstGrade: interaction.choices[firstPick].grade,
              firstChoice: interaction.choices[firstPick].text,
              finalChoice: interaction.choices[picked].text,
              attempts: wrongs.length + 1,
            })
          }
        />
      ) : (
        <div className="card-foot">
          <span className="hint">No time limit. Read each choice carefully.</span>
          <button className="btn btn-ghost" onClick={onClose}>Look around first</button>
        </div>
      )}
    </div>
  );
}

const STEP_ART = {
  Drop: (
    <g>
      <rect x="10" y="30" width="10" height="10" fill="#111" />
      <rect x="14" y="22" width="6" height="6" fill="#111" />
      <rect x="20" y="34" width="14" height="6" fill="#111" />
      <rect x="2" y="40" width="44" height="3" fill="#111" />
    </g>
  ),
  Cover: (
    <g>
      <rect x="4" y="16" width="40" height="4" fill="#111" />
      <rect x="6" y="20" width="3" height="22" fill="#111" />
      <rect x="39" y="20" width="3" height="22" fill="#111" />
      <rect x="16" y="30" width="14" height="8" fill="#111" />
      <rect x="12" y="28" width="6" height="6" fill="#111" />
    </g>
  ),
  Hold: (
    <g>
      <rect x="4" y="16" width="40" height="4" fill="#111" />
      <rect x="6" y="20" width="3" height="22" fill="#111" />
      <rect x="39" y="20" width="3" height="22" fill="#111" />
      <rect x="14" y="30" width="16" height="8" fill="#111" />
      <rect x="30" y="20" width="3" height="12" fill="#111" />
      <rect x="10" y="28" width="6" height="6" fill="#111" />
    </g>
  ),
};

export function SequenceCard({ interaction, onResolve, onClose, onGrade }) {
  const tiles = useMemo(() => shuffle(interaction.steps, seedOf(interaction.id) + 3).map(([s]) => s), [interaction]);
  const [order, setOrder] = useState([]);
  const [attempts, setAttempts] = useState(1);
  const [firstGrade, setFirstGrade] = useState(null);
  const done = order.length === interaction.steps.length;
  const result = done ? evaluateSequence(interaction, order) : null;

  const tap = (s) => {
    if (order.includes(s) || done) return;
    const next = [...order, s];
    setOrder(next);
    if (next.length === interaction.steps.length) {
      const g = evaluateSequence(interaction, next).grade;
      if (firstGrade == null) setFirstGrade(g);
      onGrade?.(g);
    }
  };

  return (
    <div className="card question" role="dialog" aria-modal="true" aria-labelledby="s-prompt">
      <div className="card-tag"><Bang size={16} /> Interactive action</div>
      <h2 id="s-prompt" className="q-prompt">{interaction.prompt}</h2>
      <p className="hint">Tap the cards in order, first to last.</p>
      <div className={`seq ${interaction.steps.length > 3 ? 'is-text' : ''}`}>
        {tiles.map((s) => {
          const pos = order.indexOf(s);
          return (
            <button
              key={s}
              className={`seq-tile ${pos >= 0 ? 'is-on' : ''} ${result ? GRADE_UI[result.grade].cls : ''}`}
              onClick={() => tap(s)}
              disabled={done}
              aria-label={`${s}${pos >= 0 ? `, placed ${pos + 1}` : ''}`}
            >
              <span className="seq-num">{pos >= 0 ? pos + 1 : ''}</span>
              {STEP_ART[s] ? (
                <>
                  <svg viewBox="0 0 48 48" width="56" height="56" shapeRendering="crispEdges" aria-hidden="true">
                    {STEP_ART[s]}
                  </svg>
                  <span className="seq-label">{s.toUpperCase()}</span>
                </>
              ) : (
                <span className="seq-text">{s}</span>
              )}
            </button>
          );
        })}
      </div>
      {result ? (
        <Verdict
          result={result}
          onRetry={() => {
            setOrder([]);
            setAttempts((a) => a + 1);
          }}
          onContinue={() =>
            onResolve({ result, firstGrade, firstChoice: firstGrade === 'best' ? interaction.steps.join(' → ') : 'Incorrect order', finalChoice: order.join(' → '), attempts })
          }
        />
      ) : (
        <div className="card-foot">
          <button className="btn btn-ghost" onClick={() => setOrder([])} disabled={!order.length}>Reset</button>
          <button className="btn btn-ghost" onClick={onClose}>Look around first</button>
        </div>
      )}
    </div>
  );
}
