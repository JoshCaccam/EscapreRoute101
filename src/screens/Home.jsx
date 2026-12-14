import { useEffect, useRef, useState } from 'react';
import { MenuFrame, SrTitle } from '../components/Layout.jsx';
import { Trophy } from '../components/Icons.jsx';
import CharacterCustomizer from '../components/CharacterCustomizer.jsx';
import { DEFAULT_CHARACTER, renderAvatarPortrait } from '../engine/characterSprite.js';
import { loadSavedCharacter } from '../engine/storage.js';

export default function Home({ onPlay, onGuide, onAch, onCoach, onLogout }) {
  const avatarRef = useRef(null);
  const [character, setCharacter] = useState(() => loadSavedCharacter(DEFAULT_CHARACTER));
  const [showCustomize, setShowCustomize] = useState(false);

  useEffect(() => {
    renderAvatarPortrait(avatarRef.current, character);
  }, [character]);

  return (
    <MenuFrame className="is-home">
      <SrTitle>Escape Route 101</SrTitle>

      <div className="home-avatar-dock">
        <button
          type="button"
          className="home-avatar-card"
          onClick={() => setShowCustomize(true)}
          title="Customize Character"
        >
          <canvas ref={avatarRef} width={40} height={46} className="home-avatar-canvas" />
          <span className="home-customize-label">Customize</span>
        </button>
      </div>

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

      {showCustomize && (
        <div className="char-modal-backdrop" onClick={() => setShowCustomize(false)}>
          <div className="char-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="char-modal-top">
              <span className="char-modal-title">Student Appearance</span>
              <button type="button" className="pill" onClick={() => setShowCustomize(false)}>✕</button>
            </div>
            <CharacterCustomizer
              value={character}
              onChange={setCharacter}
              onSave={(saved) => {
                setCharacter(saved);
                setShowCustomize(false);
              }}
            />
          </div>
        </div>
      )}
    </MenuFrame>
  );
}