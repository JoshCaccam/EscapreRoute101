import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import { Trophy } from '../components/Icons.jsx';

export default function Home({ onPlay, onGuide, onAch, onCoach, onLogout }) {
  return (
    <MenuFrame className="is-home">
      <SrTitle>Escape Route 101</SrTitle>
      <div className="home-box">
        <button className="pbtn pbtn-green home-play" onClick={onPlay}>Play</button>
        <button className="pbtn pbtn-orange home-guide" onClick={onGuide}>Guideline</button>
      </div>
      <div className="home-pills">
        <button className="pill" onClick={onCoach}>★ AI Coach</button>
        <button className="pill" onClick={onAch}>
          <Trophy size={14} /> Achievements
        </button>
        <button className="pill" onClick={onLogout}>Log out</button>
      </div>
    </MenuFrame>
  );
}