import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import { Trophy, Lock } from '../components/Icons.jsx';
import { ACHIEVEMENTS, getAchievements } from '../engine/storage.js';

export default function Achievements({ fresh = [], onBack }) {
  const have = getAchievements();
  const count = ACHIEVEMENTS.filter((a) => have[a.id]).length;
  return (
    <MenuFrame>
      <SrTitle>Escape Route 101</SrTitle>
      <div className="mpanel tall">
        <div className="panel-nav">
          <button className="btn btn-chip" onClick={onBack}>‹ Back</button>
          <h2 className="panel-title">Achievements</h2>
          <span className="chip">{count}/{ACHIEVEMENTS.length}</span>
        </div>
        <ul className="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const on = !!have[a.id];
            return (
              <li key={a.id} className={`ach ${on ? 'is-on' : ''}`}>
                <span className="ach-icon">{on ? <Trophy size={22} /> : <Lock size={20} />}</span>
                <span className="ach-body">
                  <strong>{a.label} {fresh.includes(a.id) && <em className="new">NEW</em>}</strong>
                  <small>{a.desc}</small>
                </span>
                <span className="ach-state">{on ? 'Unlocked' : 'Locked'}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </MenuFrame>
  );
}
