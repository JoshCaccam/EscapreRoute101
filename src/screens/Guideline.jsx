import { useState } from 'react';
import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import { Arrow, MapIcon, Pin, Bang, Bubble, GRADE_UI } from '../components/Icons.jsx';
import { GearIcon } from '../components/FireGear.jsx';

const MAROON = '#8b1414';

// Pages 1 and 2 follow the team's mockup; page 3 explains the answer colors (Figures 8.3-8.5).
const PAGES = [
  [
    [<Arrow dir="right" size={30} color="#000" outline="transparent" />, 'Move Right'],
    [<Arrow dir="left" size={30} color="#000" outline="transparent" />, 'Move Left'],
    [<Arrow dir="forward" size={30} color="#000" outline="transparent" />, 'Move Forward'],
    [<Arrow dir="backward" size={30} color="#000" outline="transparent" />, 'Move Backward'],
    [<Arrow dir="backward" size={30} color="#f39c12" outline="transparent" />, 'Orange: Needed to answer interactive question before continuing'],
  ],
  [
    [<Arrow dir="right" size={30} color={MAROON} outline="transparent" />, 'Maroon: Path is blocked/unavailable.'],
    [<MapIcon size={32} />, 'Map: Shows safe path'],
    [<Pin size={32} />, 'Spawn Location/ Current Location'],
    [<Bang size={32} />, 'Interactive Actions'],
    [<Bubble size={32} />, 'Interactive questions'],
  ],
  Object.entries(GRADE_UI).map(([k, g]) => [
    <span className={`grade-dot ${g.cls}`} />,
    { best: 'Green: Correct answer', acceptable: 'Orange: Safe, but not the best answer', wrong: 'Red: Wrong. Try again' }[k],
  ]),
  [
    [<span className="g-meter g-hp" />, 'HP: unsafe moves hurt you. At zero you are injured.'],
    [<span className="g-meter g-o2" />, 'O₂ (fire): smoke uses up your oxygen.'],
    [<span className="g-chip">LOW</span>, 'Stay low: crouch under the smoke to save oxygen.'],
    [<span className="g-chip">HOLD</span>, 'Hold on: press and hold until the shaking stops.'],
    [<span className="g-chip">WAVE</span>, 'Signal: shake your phone or tap fast to call for help.'],
  ],
  [
    [<GearIcon type="alarm" size={32} />, 'Fire alarm: break the glass, then pull the lever down.'],
    [<GearIcon type="extinguisher" size={32} />, 'Extinguisher: open the cabinet, check the gauge, take it.'],
    [<GearIcon type="hose" size={32} />, 'Fire hose: open the cabinet, turn the valve, pull it out.'],
    [<span className="g-chip">PASS</span>, 'Pull the pin, Aim at the base, Squeeze, Sweep.'],
    [<span className="g-chip">BIG</span>, 'Only a SMALL fire may be put out. A big fire: evacuate!'],
  ],
];

export default function Guideline({ onBack }) {
  const [p, setP] = useState(0);
  const last = p === PAGES.length - 1;
  return (
    <MenuFrame>
      <SrTitle>Guideline</SrTitle>
      <section className="mpanel guide-box" aria-label={`Guideline page ${p + 1} of ${PAGES.length}`}>
        <div className="mpanel-nav">
          <button className="pill" onClick={() => (p ? setP(p - 1) : onBack())}>◂ Back</button>
          {!last ? (
            <button className="pill" onClick={() => setP(p + 1)}>Next ▸</button>
          ) : (
            <button className="pill" onClick={onBack}>Done ▸</button>
          )}
        </div>
        <h2 className="ptitle">Guideline</h2>
        <ul className="guide-rows">
          {PAGES[p].map(([icon, text], i) => (
            <li key={i}>
              <span className="guide-ico">{icon}</span>
              <span className="ptext">{text}</span>
            </li>
          ))}
        </ul>
        {last && <p className="ptext small">No timer. Take your time on every choice.</p>}
        <div className="pdots">
          {PAGES.map((_, i) => <i key={i} className={i === p ? 'on' : ''} />)}
        </div>
      </section>
    </MenuFrame>
  );
}
