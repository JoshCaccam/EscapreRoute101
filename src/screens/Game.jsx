import { useEffect, useRef, useState } from 'react';
import Scene from '../components/Scene.jsx';
import HazardFX from '../components/HazardFX.jsx';
import { hazardAt, pickHazardEdge, describeEdge } from '../engine/hazards.js';
import FloorMap, { MapLegend } from '../components/FloorMap.jsx';
import { QuestionCard, SequenceCard } from '../components/Interaction.jsx';
import { MapIcon, Bang, Bubble, Help, Pause, Quake, Flame, Star, Bolt } from '../components/Icons.jsx';
import MoveArrow from '../components/MoveArrow.jsx';
import FxToggles from '../components/FxToggles.jsx';
import { HoldCard, SignalCard } from '../components/Actions.jsx';
import { AlarmCard, CabinetCard, ExtinguishCard, GearIcon, GEAR_LABEL } from '../components/FireGear.jsx';
import equipment from '../data/equipment.json';
import Guideline from './Guideline.jsx';
import {
  NODES,
  DISASTERS,
  SEVERITIES,
  spawnPoints,
  buildScenario,
  isBlocked,
  isPassable,
  pendingInteraction,
  primaryBlockedAt,
  blockedConsequence,
  activeRoute,
  xpFor,
  XP,
} from '../engine/engine.js';
import { startAmbience, stopAmbience, setShaking as fxShaking, sfx, vibrate, HAPTIC } from '../engine/sfx.js';

const DIR_LABEL = { forward: 'Forward', backward: 'Back', left: 'Left', right: 'Right' };
const ORD = { 0: 'Basement', 1: '1st Floor', 2: '2nd Floor', 3: '3rd Floor', 4: '4th Floor' };
// Where arrows go on drawn (non-photo) scenes; same layout as the team's art.
const DEFAULT_ARROWS = { forward: [50, 62], backward: [50, 90], left: [38.5, 76], right: [61.5, 76] };

// Which picture to show for a node: earthquake / question variants of the team's photos.
function viewOf(node, disaster, pending) {
  if (!node.image || (node.imageFireOnly && disaster !== 'fire')) return { image: null, arrows: DEFAULT_ARROWS, bubble: null };
  const v = node.variants || {};
  // the cracked earthquake picture wins over the question picture
  const pick = (disaster === 'earthquake' && v.earthquake) || (pending && v.question) || null;
  const image = pick?.image || node.image;
  const arrows = { ...DEFAULT_ARROWS, ...(pick ? pick.arrows : node.arrows) };
  const bubble = pick && 'bubble' in pick ? pick.bubble : node.bubble || null;
  return { image, arrows, bubble };
}

// Short visible caption on stair arrows so students know which way is down, up, or out.
function captionFor(here, x) {
  const to = x.to && NODES[x.to];
  if (!to || (here.scene !== 'stairwell' && to.scene !== 'stairwell')) return null;
  if (here.scene === 'stairwell' && to.scene === 'stairwell')
    return to.floor === here.floor ? null : `${to.floor < here.floor ? '↓' : '↑'} ${ORD[to.floor]}`;
  if (here.scene === 'stairwell') return to.final ? `Exit · ${to.name}` : `Exit · ${ORD[to.floor]}`;
  return 'Stairs';
}

export default function Game({ settings, initialLog = [], onQuit, onFinish }) {
  // the scenario changes during the run as hazards spread (dynamic hazards)
  const [scenario, setScenario] = useState(() => {
    const spawns = spawnPoints();
    const spawn = settings.spawn === 'random' ? spawns[Math.floor(Math.random() * spawns.length)].id : settings.spawn;
    return buildScenario({ disaster: settings.disaster, severity: settings.severity, spawn });
  });
  const [turn, setTurn] = useState(0);
  const [queue, setQueue] = useState([]); // event questions (aftershocks)
  const [level, setLevel] = useState(0); // how far the fire has spread
  const [tremor, setTremor] = useState(false);
  const [alert, setAlert] = useState(null);

  const [node, setNode] = useState(scenario.spawn);
  const [path, setPath] = useState([scenario.spawn]);
  const [done, setDone] = useState([]);
  const [log, setLog] = useState(initialLog);
  const [shaking, setShaking] = useState(scenario.disaster === 'earthquake');
  const [panel, setPanel] = useState(() => (import.meta.env.DEV && location.hash.startsWith('#game-map') ? 'map' : 'brief'));
  const [gear, setGear] = useState(null); // { kind: 'alarm' | 'cabinet' | 'fight', type }
  const [tool, setTool] = useState(null); // 'extinguisher' | 'hose' once taken
  const [alarmed, setAlarmed] = useState(false);
  const [fireOut, setFireOut] = useState(false);
  const [blockedInfo, setBlockedInfo] = useState(null);
  const [toast, setToast] = useState(null);
  const [nudge, setNudge] = useState(false);
  const [pop, setPop] = useState(null);
  // Survival meters: Health (all drills) and Oxygen (fire). "Stay low" protects you from smoke.
  const [hp, setHp] = useState(100);
  const [o2, setO2] = useState(100);
  const [crouch, setCrouch] = useState(false);
  const [hurt, setHurt] = useState(0);

  const here = NODES[node];
  const pending = pendingInteraction(scenario, node, done, queue);
  const quaking = shaking || tremor;
  const { xp, streak } = xpFor(log);
  const view = viewOf(here, scenario.disaster, pending);

  // sound + vibration for the whole run
  useEffect(() => {
    startAmbience(scenario.disaster, scenario.severity, { bell: !(scenario.disaster === 'fire' && scenario.severity === 'minor') });
    return () => stopAmbience();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    fxShaking(quaking);
  }, [quaking]); // eslint-disable-line react-hooks/exhaustive-deps

  const fire = scenario.disaster === 'fire';
  const sev = { minor: 0, severe: 1, extreme: 2 }[scenario.severity];
  const damage = (n, why) => {
    setHurt(Date.now());
    vibrate([120, 40, 120]);
    setHp((h) => {
      const next = Math.max(0, h - n);
      if (next === 0 && h > 0) setTimeout(() => endInjured(why), 600);
      return next;
    });
  };
  const ended = useRef(false);
  const endInjured = (why) =>
    !ended.current &&
    (ended.current = true) &&
    onFinish({ scenario, path, log: [...log, { kind: 'injured', why }], outcome: 'injured', participant: settings.participant, fromCoach: settings.fromCoach, hp: 0 });
  // Walking through smoke uses oxygen. Staying low uses much less; open air refills it.
  const breathe = (to) => {
    if (!fire) return;
    if (['outdoor', 'assembly'].includes(NODES[to].scene)) return setO2((o) => Math.min(100, o + 30));
    const cost = (8 + sev * 5 + level * 3) * (crouch ? 0.3 : 1);
    setO2((o) => {
      const next = o - cost;
      if (next <= 0) {
        if (o > 0) setLog((l) => [...l, { kind: 'smoke', at: to }]);
        damage(15, 'Breathed in too much smoke');
        return 0;
      }
      return next;
    });
  };
  useEffect(() => {
    const key = (e) => fire && e.key.toLowerCase() === 'c' && !panel && setCrouch((c) => !c);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [fire, panel]);

  const showPop = (amount, tone) => {
    setPop({ text: `${amount > 0 ? '+' : ''}${amount} XP`, tone, k: Date.now() });
    setTimeout(() => setPop(null), 1300);
  };

  // Arrival: open the question automatically, or finish.
  useEffect(() => {
    if (pending) {
      const t = setTimeout(() => setPanel((p) => p ?? 'question'), 450);
      return () => clearTimeout(t);
    }
    if (here.final) {
      onFinish({ scenario, path, log, outcome: 'escaped', participant: settings.participant, fromCoach: settings.fromCoach, exitNode: node, hp });
    }
  }, [node, pending?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (primaryBlockedAt(scenario, node) && !here.final) {
      const route = activeRoute(scenario);
      setToast(route ? `A path here is blocked. The map shows the alternate route: ${route.label}.` : 'Every exit route is blocked. Follow the stay-and-signal protocol.');
      const t = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(t);
    }
    setToast(null);
  }, [node]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (exit) => {
    if (pending) {
      setNudge(true);
      setTimeout(() => setNudge(false), 700);
      sfx('locked');
      setPanel('question');
      return;
    }
    if (exit.lock) {
      setLog((l) => [...l, { kind: 'blocked', from: node, to: null }]);
      showPop(XP.blocked, 'bad');
      sfx('locked');
      vibrate(HAPTIC.locked);
      setBlockedInfo({ title: 'Not an exit', text: exit.lock, ...blockedConsequence(scenario, node, node), lockOnly: true });
      setPanel('blocked');
      return;
    }
    if (isBlocked(scenario, node, exit.to)) {
      setLog((l) => [...l, { kind: 'blocked', from: node, to: exit.to }]);
      showPop(XP.blocked, 'bad');
      sfx('wrong');
      vibrate(HAPTIC.blocked);
      setBlockedInfo(blockedConsequence(scenario, node, exit.to));
      setPanel('blocked');
      damage(fire ? 15 : 10, fire ? 'Burned by fire' : 'Hit by falling debris');
      return;
    }
    sfx('step');
    breathe(exit.to);
    setNode(exit.to);
    setPath((p) => [...p, exit.to]);
    hazardTick(exit.to);
  };

  // Dynamic hazards: every few moves the fire spreads or an aftershock hits.
  const hazardTick = (at) => {
    const t = turn + 1;
    setTurn(t);
    const kind = hazardAt(scenario, t);
    if (!kind || NODES[at].final) return;
    const pick = pickHazardEdge(scenario, at, t);
    if (pick) setScenario(pick.scenario);
    const where = pick ? ` The path ${describeEdge(pick.edge)} is now blocked.` : '';
    if (kind === 'spread') {
      setLevel((l) => l + 1);
      const grows = scenario.fireNode && !fireOut && level + 1 >= 2;
      setAlert({ kind: 'fire', text: grows ? 'The small fire grew too big to fight! Leave it and evacuate now.' : `The fire is spreading! The smoke is getting thicker.${where}` });
      vibrate(HAPTIC.blocked);
      sfx('wrong');
    } else {
      setQueue((q) => [...q, `eq-aftershock#${t}`]);
      setTremor(true);
      setTimeout(() => setTremor(false), 3500);
      setAlert({ kind: 'quake', text: `Aftershock!${where}` });
    }
    setTimeout(() => setAlert(null), 5000);
  };

  const onGrade = (grade) => {
    sfx(grade);
    vibrate(HAPTIC[grade]);
    if (grade === 'wrong') damage(8, 'Unsafe choices during the drill');
  };

  const resolve = ({ result, firstGrade, firstChoice, finalChoice, attempts }) => {
    const entry = {
      kind: 'decision',
      id: pending.id,
      node,
      protocol: result.protocol,
      situation: result.situation,
      correctAction: result.correctAction,
      source: result.source,
      approvedFeedback: result.feedback,
      firstGrade,
      firstChoice,
      finalChoice,
      attempts,
    };
    const nextLog = [...log, entry];
    setLog(nextLog);
    setDone((d) => [...d, pending.id]);
    setPanel(null);
    showPop(XP[firstGrade], firstGrade === 'best' ? 'good' : firstGrade === 'acceptable' ? 'ok' : 'meh');
    sfx('coin');
    if (pending.endsShaking) setShaking(false);
    if (pending.endsAwaitingRescue)
      onFinish({ scenario, path, log: nextLog, outcome: 'rescue', participant: settings.participant, fromCoach: settings.fromCoach, hp });
  };

  // ---- fire safety equipment ----
  const fireNode = scenario.fireNode;
  const fireGrown = !!fireNode && !fireOut && level >= 2;
  const canFight = !!fireNode && !fireOut && !fireGrown;
  const gearHere = fire ? equipment.items.filter((g) => g.node === node).map((g) => g.type) : [];
  const logDecision = (id, result, firstGrade, firstChoice) => {
    setLog((l) => [
      ...l,
      { kind: 'decision', id, node, protocol: result.protocol, situation: result.situation, correctAction: result.correctAction, source: result.source, approvedFeedback: result.feedback, firstGrade, firstChoice, finalChoice: firstChoice, attempts: 1 },
    ]);
    showPop(XP[firstGrade], firstGrade === 'best' ? 'good' : 'ok');
    sfx('coin');
  };
  const openGear = (type) => {
    if (pending) return setPanel('question');
    if (type === 'alarm') return !alarmed && (setGear({ kind: 'alarm' }), setPanel('gear'));
    setGear({ kind: 'cabinet', type });
    setPanel('gear');
  };
  const touchFire = () => {
    if (pending) return setPanel('question');
    if (!tool) {
      setToast('Find a fire extinguisher or a fire hose first. They are marked on the map.');
      return setTimeout(() => setToast(null), 4000);
    }
    setGear({ kind: 'fight', type: tool });
    setPanel('gear');
  };
  const objectives = fire
    ? sev === 0
      ? [
          { t: 'Raise the fire alarm', ok: alarmed },
          { t: 'Get an extinguisher or hose', ok: !!tool || fireOut },
          { t: fireGrown ? 'Fire too big: evacuate!' : 'Put out the small fire', ok: fireOut, bad: fireGrown },
          { t: 'Reach the assembly area', ok: !!here.final },
        ]
      : [
          { t: 'Stay low in the smoke', ok: crouch },
          { t: 'Raise the alarm', ok: alarmed },
          { t: 'Reach the assembly area', ok: !!here.final },
        ]
    : [
        { t: 'Drop, Cover and Hold', ok: done.includes('eq-hold') },
        { t: 'Leave when the shaking stops', ok: !shaking },
        { t: 'Reach the assembly area', ok: !!here.final },
      ];
  const brief = SEVERITIES[scenario.severity].by?.[scenario.disaster];

  const blockedDirs = here.exits.filter((x) => x.to && isBlocked(scenario, node, x.to)).map((x) => x.dir);
  const bubblePos = view.bubble || [12, 14];

  return (
    <div className="game">
      <header className="hud">
        <button className="icon-btn" onClick={() => setPanel('pause')} aria-label="Pause">
          <Pause size={16} />
        </button>
        <div className="hud-loc">
          <strong>{here.name}</strong>
          <span>
            {here.kind}
            {here.building ? ` · ${ORD[here.floor]}` : ''}
          </span>
        </div>
        <div className="hud-chips">
          <span className={`chip chip-${scenario.disaster}`}>
            {scenario.disaster === 'fire' ? <Flame size={14} /> : <Quake size={14} />}
            {DISASTERS[scenario.disaster].label}
          </span>
          <span className={`chip chip-sev-${scenario.severity}`} title={brief?.story}>{SEVERITIES[scenario.severity].label} · {brief?.intensity}</span>
          <span className="chip chip-xp" title="Experience points">
            <Star size={13} /> {xp} XP
          </span>
          {streak >= 2 && (
            <span className="chip chip-streak" title="Protocol-aligned in a row">
              <Bolt size={13} /> x{streak}
            </span>
          )}
          <FxToggles compact />
        </div>
      </header>

      <main className="stage-wrap">
        <div className={`stage sev-${scenario.severity} ${crouch ? 'is-crouch' : ''} ${hurt && Date.now() - hurt < 500 ? 'is-hurt' : ''}`} key={node}>
          <Scene
            node={here}
            image={view.image}
            disaster={scenario.disaster}
            severity={scenario.severity}
            blockedDirs={blockedDirs}
            shaking={quaking}
          />
          <HazardFX
            nodeId={node}
            scene={here.scene}
            disaster={scenario.disaster}
            severity={scenario.severity}
            level={level}
            shaking={quaking}
            outdoors={here.scene === 'assembly'}
            crouch={crouch}
          />

          <div className="meters" aria-label="Survival meters">
            <div className={`meter meter-hp ${hp <= 30 ? 'is-low' : ''}`} title="Health">
              <span>HP</span>
              <b><i style={{ width: `${hp}%` }} /></b>
            </div>
            {fire && (
              <div className={`meter meter-o2 ${o2 <= 30 ? 'is-low' : ''}`} title="Oxygen">
                <span>O₂</span>
                <b><i style={{ width: `${o2}%` }} /></b>
              </div>
            )}
          </div>
          {fire && !['outdoor', 'assembly'].includes(here.scene) && (
            <button className={`crouch-btn ${crouch ? 'is-on' : ''}`} onClick={() => setCrouch((c) => !c)} aria-pressed={crouch} title="Stay low under the smoke (C)">
              {crouch ? 'Staying low' : 'Stay low'}
            </button>
          )}

          {quaking && <div className="banner banner-quake">{tremor ? 'Aftershock!' : 'The ground is shaking!'}</div>}
          {alert && <div className={`hazard-alert is-${alert.kind}`} role="alert">{alert.text}</div>}
          {toast && <div className="toast" role="status">{toast}</div>}
          {pop && (
            <div key={pop.k} className={`xp-pop xp-${pop.tone}`} aria-hidden="true">
              {pop.text}
            </div>
          )}

          {pending && (
            <button
              className={`interact-btn ${nudge ? 'is-nudge' : ''}`}
              style={{ left: `${bubblePos[0]}%`, top: `${bubblePos[1]}%` }}
              onClick={() => setPanel('question')}
              aria-label={pending.type === 'sequence' || pending.icon === 'action' ? 'Open interactive action' : 'Open interactive question'}
            >
              {pending.type === 'sequence' || pending.icon === 'action' ? <Bang size={40} /> : <Bubble size={44} />}
            </button>
          )}

          {here.exits.map((x) => {
            const state = pending ? 'locked' : isPassable(scenario, node, x) ? 'open' : 'blocked';
            const where = x.to ? NODES[x.to].name : 'Not an exit';
            return (
              <MoveArrow
                key={x.dir}
                dir={x.dir}
                at={view.arrows[x.dir]}
                state={state}
                caption={captionFor(here, x)}
                label={`${DIR_LABEL[x.dir]}: ${where}${state === 'blocked' ? ' (blocked)' : ''}${pending ? ' (answer first)' : ''}`}
                onClick={() => move(x)}
              />
            );
          })}

          {gearHere.map((type) => (
            <button
              key={type}
              className={`gear-spot gear-${type} ${type === 'alarm' && alarmed ? 'is-used' : ''}`}
              onClick={() => openGear(type)}
              aria-label={GEAR_LABEL[type]}
            >
              <GearIcon type={type} />
              <span>{type === 'alarm' && alarmed ? 'RINGING' : GEAR_LABEL[type].replace('Fire ', '').toUpperCase()}</span>
            </button>
          ))}
          {node === fireNode && (
            <button className={`small-fire ${fireOut ? 'is-out' : ''} ${fireGrown ? 'is-big' : ''}`} onClick={() => !fireOut && (fireGrown ? (setToast('It is too big now. Evacuate!'), setTimeout(() => setToast(null), 3000)) : touchFire())} aria-label={fireOut ? 'The fire is out' : 'Small fire'}>
              <svg viewBox="0 0 24 28" shapeRendering="crispEdges" aria-hidden="true">
                {!fireOut && <path d="M4 18 L5 8 L8 12 L10 2 L12 10 L15 4 L17 12 L19 9 L20 18 Z" fill="#e0392b" className="sf-flame" />}
                {!fireOut && <path d="M7 18 L9 11 L12 14 L14 8 L16 18 Z" fill="#f6c744" className="sf-flame" />}
                {fireOut && <path d="M10 16 Q13 10 10 6 Q14 2 12 0" stroke="#bbb" fill="none" strokeWidth="1.2" />}
                <rect x="5" y="17" width="14" height="11" fill={fireOut ? '#3b3b3b' : '#5d6d7e'} stroke="#111" strokeWidth=".8" />
              </svg>
              <span>{fireOut ? 'OUT' : fireGrown ? 'TOO BIG' : tool ? 'EXTINGUISH' : 'SMALL FIRE'}</span>
            </button>
          )}
          {tool && !fireOut && (
            <div className="tool-slot" title={GEAR_LABEL[tool]}>
              <GearIcon type={tool} size={28} />
            </div>
          )}

          <button
            className={`map-btn ${view.image ? 'is-ghost' : ''} ${toast ? 'is-pulse' : ''}`}
            onClick={() => setPanel('map')}
            aria-label="Open map"
          >
            <MapIcon size={64} />
          </button>
        </div>
      </main>

      <footer className="hint-bar">
        <ul className="objectives" aria-label="Objectives">
          {objectives.map((o) => (
            <li key={o.t} className={o.ok ? 'is-ok' : o.bad ? 'is-bad' : ''}>{o.ok ? '☑' : o.bad ? '✕' : '☐'} {o.t}</li>
          ))}
        </ul>
        <span className="hint-text">
        {pending
          ? 'Orange arrows: answer the question first to unlock movement.'
          : here.final
            ? 'You reached the assembly area.'
            : 'Choose a direction. Maroon arrows are blocked. Open the map for the safe route.'}
        </span>
        <button className="icon-btn" onClick={() => setPanel('guide')} aria-label="Guideline"><Help size={14} /></button>
      </footer>

      {panel && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && !['question', 'brief', 'gear'].includes(panel) && setPanel(null)}>
          {panel === 'brief' && (
            <div className={`card brief-card brief-${scenario.disaster}`} role="dialog" aria-modal="true" aria-labelledby="brief-title">
              <div className={`card-tag sev-tag-${scenario.severity}`}>
                {scenario.disaster === 'fire' ? <Flame size={16} /> : <Quake size={16} />} {SEVERITIES[scenario.severity].label} · {brief?.intensity}
              </div>
              <h2 id="brief-title">{DISASTERS[scenario.disaster].label} drill · {here.name}</h2>
              <div className="brief-meter" aria-label={`Severity ${sev + 1} of 3`}>
                {[0, 1, 2].map((i) => <i key={i} className={i <= sev ? `on lv${sev}` : ''} />)}
              </div>
              <p>{brief?.story}</p>
              <h3>Your objectives</h3>
              <ul className="brief-obj">{objectives.map((o) => <li key={o.t}>{o.t}</li>)}</ul>
              <div className="verdict-actions">
                <button className="btn btn-primary btn-lg" onClick={() => setPanel(pending ? 'question' : null)} autoFocus>Start</button>
              </div>
            </div>
          )}

          {panel === 'gear' && gear?.kind === 'alarm' && (
            <AlarmCard
              onClose={() => setPanel(null)}
              onDone={(result) => {
                setAlarmed(true);
                logDecision('gear-alarm', result, 'best', 'Broke the glass and pulled the fire alarm');
                setPanel(null);
              }}
            />
          )}
          {panel === 'gear' && gear?.kind === 'cabinet' && (
            <CabinetCard
              type={gear.type}
              canFight={canFight}
              onClose={() => setPanel(null)}
              onTake={(t) => {
                setTool(t);
                sfx('coin');
                setPanel(null);
                setToast(`You have the ${GEAR_LABEL[t].toLowerCase()}. Go back to the small fire (marked on the map).`);
                setTimeout(() => setToast(null), 4500);
              }}
            />
          )}
          {panel === 'gear' && gear?.kind === 'fight' && (
            <ExtinguishCard
              tool={gear.type}
              onClose={() => setPanel(null)}
              onDone={({ result, mistakes }) => {
                setFireOut(true);
                logDecision('gear-extinguish', result, mistakes ? 'acceptable' : 'best', gear.type === 'hose' ? 'Put out the fire with the hose' : 'Put out the fire with P.A.S.S.');
                setPanel(null);
                setToast('The fire is out. Now evacuate to the assembly area.');
                setTimeout(() => setToast(null), 4500);
              }}
            />
          )}

          {panel === 'question' && pending &&
            (pending.type === 'hold' ? (
              <HoldCard key={pending.id} interaction={pending} onResolve={resolve} onGrade={onGrade} />
            ) : pending.type === 'signal' ? (
              <SignalCard key={pending.id} interaction={pending} onResolve={resolve} onGrade={onGrade} />
            ) : pending.type === 'sequence' ? (
              <SequenceCard key={pending.id} interaction={pending} onResolve={resolve} onGrade={onGrade} onClose={() => setPanel(null)} />
            ) : (
              <QuestionCard key={pending.id} interaction={pending} onResolve={resolve} onGrade={onGrade} onClose={() => setPanel(null)} />
            ))}

          {panel === 'map' && (
            <div className="card map-card" role="dialog" aria-modal="true" aria-label="Map">
              <div className="card-head">
                <h2>Campus map · Laguna College</h2>
                <button className="btn btn-chip" onClick={() => setPanel(null)}>Close</button>
              </div>
              <FloorMap scenario={scenario} current={node} visited={path} equipment={fire ? equipment.items : []} fireNode={fireOut ? null : fireNode} tool={tool} />
              <MapLegend gear={fire} />
              <p className="hint">
                {activeRoute(scenario)
                  ? `Safe route from your start: ${activeRoute(scenario).label}.`
                  : 'No exit route is open from your start. Stay where you are and signal for help.'}
              </p>
            </div>
          )}

          {panel === 'blocked' && blockedInfo && (
            <div className="card g-wrong-card" role="alertdialog" aria-modal="true" aria-labelledby="b-title">
              <div className="card-tag tag-red">{blockedInfo.lockOnly ? 'Wrong way' : 'Simulated consequence'}</div>
              <h2 id="b-title">{blockedInfo.title}</h2>
              <p>{blockedInfo.text}</p>
              {!blockedInfo.lockOnly && (
                <>
                  <p className="verdict-protocol"><span>Protocol:</span> {blockedInfo.correctAction}.</p>
                  <p className="verdict-source">Source: {blockedInfo.source}</p>
                </>
              )}
              <div className="verdict-actions">
                <button className="btn btn-ghost" onClick={() => setPanel('map')}>Open map</button>
                <button className="btn btn-primary" onClick={() => setPanel(null)} autoFocus>Choose another way</button>
              </div>
            </div>
          )}

          {panel === 'pause' && (
            <div className="card pause-card" role="dialog" aria-modal="true" aria-label="Paused">
              <h2>Paused</h2>
              <p className="hint">Your progress in this run will be lost if you quit.</p>
              <FxToggles />
              <div className="stack">
                <button className="btn btn-primary" onClick={() => setPanel(null)} autoFocus>Resume</button>
                <button className="btn btn-warn" onClick={() => setPanel('guide')}>Guideline</button>
                <button className="btn btn-danger" onClick={onQuit}>Quit to home</button>
              </div>
            </div>
          )}

          {panel === 'guide' && (
            <div className="guide-overlay">
              <Guideline onBack={() => setPanel(null)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
