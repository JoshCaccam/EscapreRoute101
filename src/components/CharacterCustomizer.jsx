import { useEffect, useRef, useState } from 'react';
import {
  CAMPUS_PRESETS,
  DEFAULT_CHARACTER,
  IRIS_COLORS,
  SKIN_PALETTES,
  renderCharacterCanvas,
} from '../engine/characterSprite.js';
import { loadSavedCharacter, saveCharacter } from '../engine/storage.js';

const TABS = [
  { id: 'body', label: 'BODY & FACE' },
  { id: 'hair', label: 'HAIR' },
  { id: 'uniform', label: 'UNIFORM' },
  { id: 'gear', label: 'GEAR & ITEMS' },
  { id: 'idcard', label: 'ID CARD' },
];

const EYE_SHAPES = [
  { id: 'bright_round', label: 'Bright Round' },
  { id: 'cool_sharp', label: 'Cool Sharp' },
  { id: 'gentle_droop', label: 'Gentle Droop' },
  { id: 'happy_arc', label: 'Happy Arc' },
];

const EYEBROWS = [
  { id: 'natural', label: 'Natural' },
  { id: 'bold', label: 'Bold' },
  { id: 'soft_tilt', label: 'Soft Tilt' },
  { id: 'angled', label: 'Angled' },
];

const MOUTHS = [
  { id: 'cheerful_smile', label: 'Cheerful Smile' },
  { id: 'calm_line', label: 'Calm Line' },
  { id: 'playful_3', label: 'Playful :3' },
  { id: 'excited_grin', label: 'Excited Grin' },
];

const CHEEKS = [
  { id: 'clean', label: 'Clean' },
  { id: 'soft_blush', label: 'Soft Blush' },
  { id: 'freckles', label: 'Freckles' },
  { id: 'nose_bandage', label: 'Nose Bandage' },
];

const HAIR_STYLES = [
  { id: 'messy', label: 'Short Messy' },
  { id: 'bob', label: 'Classic Bob' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'spiky', label: 'Spiky Crop' },
];

const HAIR_COLORS = [
  { label: 'Obsidian', hex: '#24272E' },
  { label: 'Espresso', hex: '#3A241B' },
  { label: 'Chestnut', hex: '#5B3423' },
  { label: 'Copper', hex: '#9A4728' },
  { label: 'Honey Gold', hex: '#C9933B' },
  { label: 'Ash Slate', hex: '#5C6878' },
];

const OUTFITS = [
  { id: 'lanyard_polo', label: 'Campus Polo + ID' },
  { id: 'polo_tie', label: 'Polo + Necktie' },
  { id: 'vest', label: 'Knit Vest' },
  { id: 'cardigan', label: 'School Cardigan' },
  { id: 'pe', label: 'P.E. Track Top' },
];

const ACCENT_COLORS = [
  { label: 'Campus Blue', hex: '#3B78C4' },
  { label: 'Navy Crest', hex: '#274E82' },
  { label: 'Emerald', hex: '#2E856E' },
  { label: 'Sunset Orange', hex: '#D96B27' },
  { label: 'Crimson', hex: '#B53838' },
  { label: 'Charcoal', hex: '#343B45' },
];

const ACCESSORIES = [
  { id: 'iced_drink', label: 'Iced Milk Tea' },
  { id: 'id_lanyard', label: 'ID Lanyard' },
  { id: 'glasses', label: 'Study Glasses' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'none', label: 'None' },
];

const BACKDROPS = [
  { id: 'hallway', label: '2F West Corridor', loc: '2F WEST CORRIDOR' },
  { id: 'courtyard', label: 'Main Courtyard', loc: 'MAIN COURTYARD' },
  { id: 'none', label: 'Transparent Studio', loc: 'STUDIO' },
];

export default function CharacterCustomizer({ value, onChange, onSave }) {
  const canvasRef = useRef(null);
  const [char, setChar] = useState(() => ({
    ...DEFAULT_CHARACTER,
    ...(value || loadSavedCharacter(DEFAULT_CHARACTER)),
  }));
  const [activeTab, setActiveTab] = useState('body');
  const [direction, setDirection] = useState(0);
  const [showDialogue, setShowDialogue] = useState(true);
  const [wavePhase, setWavePhase] = useState(0);

  useEffect(() => {
    if (value) setChar((prev) => ({ ...prev, ...value }));
  }, [value]);

  useEffect(() => {
    renderCharacterCanvas(canvasRef.current, char, {
      direction,
      showDialogue,
      showHudTags: true,
      wavePhase,
    });
  }, [char, direction, showDialogue, wavePhase]);

  useEffect(() => {
    if (wavePhase <= 0) return;
    let rafId;
    const start = performance.now();
    const duration = 900;
    const step = (now) => {
      const t = (now - start) / duration;
      if (t >= 1) {
        setWavePhase(0);
      } else {
        setWavePhase(t);
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [wavePhase > 0]);

  const setField = (patch) => {
    const next = { ...char, ...patch };
    setChar(next);
    if (onChange) onChange(next);
  };

  const handleSave = () => {
    saveCharacter(char);
    if (onSave) onSave(char);
  };

  const handleExportPng = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${(char.name || 'student').toLowerCase().replace(/\s+/g, '_')}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="studio-wrap">
      {/* Left Stage + Campus Presets */}
      <div className="studio-left">
        <div className="studio-stage-card">
          <div className="studio-canvas-box" onClick={() => setWavePhase(0.01)} title="Click character to wave">
            <canvas ref={canvasRef} width={160} height={200} className="studio-canvas" />

            <button
              type="button"
              className="studio-speech-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowDialogue((s) => !s);
              }}
              title="Toggle Dialogue Bubble"
            >
              •••
            </button>

            <button
              type="button"
              className="studio-arrow is-left"
              onClick={(e) => {
                e.stopPropagation();
                setDirection((d) => (d + 2) % 3);
              }}
              title="Turn Left"
            >
              &#8592;
            </button>

            <button
              type="button"
              className="studio-arrow is-right"
              onClick={(e) => {
                e.stopPropagation();
                setDirection((d) => (d + 1) % 3);
              }}
              title="Turn Right"
            >
              &#8594;
            </button>

            <button
              type="button"
              className="studio-wave-btn"
              onClick={(e) => {
                e.stopPropagation();
                setWavePhase(0.01);
              }}
            >
              &#9733; WAVE
            </button>

            <button
              type="button"
              className="studio-map-btn"
              onClick={(e) => {
                e.stopPropagation();
                const idx = BACKDROPS.findIndex((b) => b.id === char.sceneBg);
                const nextBg = BACKDROPS[(idx + 1) % BACKDROPS.length];
                setField({ sceneBg: nextBg.id, locationLabel: nextBg.loc });
              }}
              title="Switch Location Backdrop"
            >
              MAP
            </button>
          </div>
        </div>

        <div className="studio-presets-box">
          <div className="studio-presets-head">
            <span>CAMPUS PRESETS</span>
            <small>Quick-load archetypes</small>
          </div>
          <div className="studio-presets-grid">
            {CAMPUS_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="studio-preset-btn"
                onClick={() => setField(preset.config)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Tabs + Option Cards */}
      <div className="studio-right">
        <div className="studio-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`studio-tab ${activeTab === t.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="studio-body">
          {activeTab === 'body' && (
            <>
              <div className="studio-group">
                <div className="studio-group-title">SKIN TONE PALETTE</div>
                <div className="studio-swatch-grid">
                  {Object.entries(SKIN_PALETTES).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      className={`studio-swatch-card ${char.skinTone === key ? 'is-selected' : ''}`}
                      onClick={() => setField({ skinTone: key, skin: item.base })}
                    >
                      <span className="studio-swatch-bar" style={{ background: item.base }} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">EYE SHAPE</div>
                <div className="studio-opt-grid">
                  {EYE_SHAPES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.eyeShape === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ eyeShape: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">EYE IRIS COLOR</div>
                <div className="studio-swatch-grid">
                  {Object.entries(IRIS_COLORS).map(([key, hex]) => (
                    <button
                      key={key}
                      type="button"
                      className={`studio-swatch-card ${char.irisColor === key ? 'is-selected' : ''}`}
                      onClick={() => setField({ irisColor: key })}
                    >
                      <span className="studio-swatch-bar" style={{ background: hex }} />
                      <span style={{ textTransform: 'capitalize' }}>{key}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">EYEBROWS</div>
                <div className="studio-opt-grid">
                  {EYEBROWS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.eyebrows === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ eyebrows: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">EXPRESSION / MOUTH</div>
                <div className="studio-opt-grid">
                  {MOUTHS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.mouth === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ mouth: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">CHEEK DETAIL</div>
                <div className="studio-opt-grid">
                  {CHEEKS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.cheekDetail === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ cheekDetail: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'hair' && (
            <>
              <div className="studio-group">
                <div className="studio-group-title">HAIRSTYLE</div>
                <div className="studio-opt-grid">
                  {HAIR_STYLES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.hairStyle === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ hairStyle: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">HAIR DYE PALETTE</div>
                <div className="studio-swatch-grid">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      className={`studio-swatch-card ${char.hairColor === c.hex ? 'is-selected' : ''}`}
                      onClick={() => setField({ hairColor: c.hex })}
                    >
                      <span className="studio-swatch-bar" style={{ background: c.hex }} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'uniform' && (
            <>
              <div className="studio-group">
                <div className="studio-group-title">SCHOOL UNIFORM</div>
                <div className="studio-opt-grid">
                  {OUTFITS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.outfit === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ outfit: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">UNIFORM ACCENT COLOR</div>
                <div className="studio-swatch-grid">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      className={`studio-swatch-card ${char.outfitColor === c.hex ? 'is-selected' : ''}`}
                      onClick={() => setField({ outfitColor: c.hex })}
                    >
                      <span className="studio-swatch-bar" style={{ background: c.hex }} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'gear' && (
            <>
              <div className="studio-group">
                <div className="studio-group-title">GEAR &amp; CAMPUS ITEMS</div>
                <div className="studio-opt-grid">
                  {ACCESSORIES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`studio-opt-btn ${char.accessory === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ accessory: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-group">
                <div className="studio-group-title">CORRIDOR BACKDROP</div>
                <div className="studio-opt-grid">
                  {BACKDROPS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`studio-opt-btn ${char.sceneBg === b.id ? 'is-selected' : ''}`}
                      onClick={() => setField({ sceneBg: b.id, locationLabel: b.loc })}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'idcard' && (
            <div className="studio-group">
              <div className="studio-group-title">STUDENT ID CARD &amp; QUOTE</div>
              <div className="studio-id-fields">
                <label className="studio-label">
                  <span>STUDENT NAME</span>
                  <input
                    type="text"
                    maxLength={22}
                    value={char.name}
                    onChange={(e) => setField({ name: e.target.value })}
                    className="studio-input"
                  />
                </label>

                <label className="studio-label">
                  <span>GRADE &amp; STRAND / SECTION</span>
                  <input
                    type="text"
                    maxLength={22}
                    value={char.gradeSection || ''}
                    onChange={(e) => setField({ gradeSection: e.target.value })}
                    className="studio-input"
                  />
                </label>

                <label className="studio-label">
                  <span>DIALOGUE QUOTE</span>
                  <input
                    type="text"
                    maxLength={96}
                    value={char.dialogue}
                    onChange={(e) => setField({ dialogue: e.target.value })}
                    className="studio-input"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="studio-footer">
            <span className="studio-tip">TIP: Click the character on stage to play a wave animation!</span>
            <div className="studio-footer-btns">
              <button type="button" className="studio-action-btn" onClick={handleExportPng}>
                Export PNG
              </button>
              <button type="button" className="studio-action-btn is-primary" onClick={handleSave}>
                Save Character
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}