import { useState } from 'react';
import FloorMap from './FloorMap.jsx';
import { NODES } from '../engine/engine.js';

const BLDG = { 1: '1st Bldg', 2: '2nd Bldg', 3: '3rd Bldg' };
const FLOOR = { 0: 'Basement', 1: '1st Flr', 2: '2nd Flr', 3: '3rd Flr', 4: '4th Flr' };

function chipLabel(id, n) {
  if (n.short) return /^\d+$/.test(n.short) ? n.short : n.name;
  if (n.scene === 'library') return 'Library';
  if (id === 'p:cashier') return 'Cashier';
  if (id === 'p:hall-a') return "Dean's Area";
  const part = n.name.match(/\(([^)]+)\)/);
  return part ? `Hallway (${part[1]})` : 'Hallway';
}

export default function LocationPicker({ value, onPick, onClose }) {
  const [floor, setFloor] = useState(value !== 'random' && NODES[value] ? NODES[value].floor : 1);
  const [sel, setSel] = useState(value);

  const onFloor = Object.entries(NODES).filter(([, n]) => n.spawn && n.floor === floor);
  const groups = [1, 2, 3]
    .map((b) => ({ b, items: onFloor.filter(([, n]) => n.building === b) }))
    .filter((g) => g.items.length);

  return (
    <div className="mpanel picker" role="dialog" aria-modal="true" aria-label="Choose starting location">
      <div className="mpanel-nav">
        <button className="pill" onClick={onClose}>◂ Back</button>
        <button className={`pill ${sel === 'random' ? 'pill-on' : ''}`} onClick={() => setSel('random')}>Random</button>
      </div>
      <h2 className="ptitle sm">Starting location</h2>

      <div className="picker-map">
        <FloorMap pick selected={sel} onPick={setSel} floor={floor} onFloor={setFloor} />
      </div>

      <div className="picker-list">
        {groups.map(({ b, items }) => (
          <div key={b} className="picker-group">
            <span className="picker-bldg">
              {floor === 4 ? (b === 2 ? 'Nursing Building' : '3rd Bldg · 4th Flr') : floor === 0 ? 'Basement · under the 2nd Bldg' : `${BLDG[b]} · ${FLOOR[floor]}`}
            </span>
            <div className="picker-chips">
              {items.map(([id, n]) => (
                <button key={id} className={`chip-btn ${sel === id ? 'is-on' : ''}`} onClick={() => setSel(id)} title={n.name}>
                  {chipLabel(id, n)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="picker-foot">
        <span className="ptext small">{sel === 'random' ? 'Random location' : NODES[sel]?.name}</span>
        <button className="pbtn pbtn-green sm" onClick={() => onPick(sel)}>Select</button>
      </div>
    </div>
  );
}
