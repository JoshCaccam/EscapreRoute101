import { useMemo } from 'react';

// Animated layer drawn over a scene: crowds of students, debris, glass, dust, flames, embers, smoke.
// Purely visual (pointer-events: none). Intensity grows with severity and as hazards spread (level).

function rng(seed) {
  let s = [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) || 1;
  return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
}

const SHIRTS = ['#f4f4f4', '#2d7ff9', '#e2b93b', '#1f9d47', '#c0392b', '#8e44ad', '#f39c12'];
const SKIN = ['#f1c9a5', '#d9a77b', '#b07a4f'];

// 10 x 16 pixel student. pose: walk | crouch (Drop-Cover-Hold) | cover (hand over mouth in smoke)
function Kid({ shirt, skin, pose }) {
  if (pose === 'crouch')
    return (
      <svg viewBox="0 0 10 16" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="1" y="8" width="8" height="5" fill={shirt} />
        <rect x="2" y="5" width="5" height="4" fill={skin} />
        <rect x="2" y="5" width="5" height="1" fill="#222" />
        <rect x="0" y="5" width="9" height="2" fill={shirt} />
        <rect x="1" y="13" width="3" height="2" fill="#2c3e50" />
        <rect x="6" y="13" width="3" height="2" fill="#2c3e50" />
        <rect x="1" y="15" width="8" height="1" fill="#111" />
      </svg>
    );
  return (
    <svg viewBox="0 0 10 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="0" width="4" height="4" fill={skin} />
      <rect x="3" y="0" width="4" height="1" fill="#222" />
      <rect x="2" y="4" width="6" height="6" fill={shirt} />
      {pose === 'cover' ? <rect x="3" y="2" width="4" height="2" fill="#ecf0f1" /> : null}
      <rect x="1" y="4" width="1" height="5" fill={skin} />
      <rect x="8" y={pose === 'cover' ? 2 : 4} width="1" height="5" fill={skin} />
      <rect x="2" y="10" width="2" height="5" fill="#2c3e50" className="leg-a" />
      <rect x="6" y="10" width="2" height="5" fill="#2c3e50" className="leg-b" />
      <rect x="2" y="15" width="6" height="1" fill="#111" />
    </svg>
  );
}

const CROWD_SCENES = { hallway: 3, stairwell: 3, lobby: 3, outdoor: 4, classroom: 1, lab: 1, library: 1, canteen: 2, office: 1, nursing: 1 };

export default function HazardFX({ nodeId, scene, disaster, severity, level = 0, shaking, outdoors, crouch }) {
  const sev = { minor: 0, severe: 1, extreme: 2 }[severity] ?? 0;
  const fx = useMemo(() => {
    const r = rng(nodeId + disaster);
    const crowd = Array.from({ length: (CROWD_SCENES[scene] || 0) + sev * (CROWD_SCENES[scene] > 1 ? 2 : 1) }, (_, i) => {
      const y = 66 + r() * 24; // floor band, % of height
      return {
        x: 4 + r() * 88,
        y,
        h: 9 + (y - 66) * 0.55, // nearer = bigger
        shirt: SHIRTS[(r() * SHIRTS.length) | 0],
        skin: SKIN[(r() * SKIN.length) | 0],
        dir: r() > 0.5 ? 1 : -1,
        dur: 2.4 + r() * 2.6,
        delay: -r() * 4,
        key: i,
      };
    });
    const rubble = Array.from({ length: disaster === 'earthquake' && !outdoors ? 3 + sev * 3 : 0 }, (_, i) => ({
      x: r() < 0.5 ? r() * 30 : 70 + r() * 28,
      y: 80 + r() * 16,
      w: 3 + r() * 6,
      tilt: (r() - 0.5) * 40,
      key: i,
    }));
    const glass = Array.from({ length: disaster === 'earthquake' && !outdoors && sev >= 1 ? 6 : 0 }, (_, i) => ({
      x: 10 + r() * 80, y: 84 + r() * 12, key: i, tilt: r() * 90,
    }));
    const dust = Array.from({ length: disaster === 'earthquake' && !outdoors ? 8 + sev * 6 : 0 }, (_, i) => ({
      x: r() * 100, delay: -r() * 3, dur: 1.6 + r() * 2, key: i,
    }));
    const flames = Array.from({ length: disaster === 'fire' && !outdoors ? Math.min(1 + sev + level, 6) : 0 }, (_, i) => ({
      x: i % 2 ? 2 + r() * 14 : 84 + r() * 14, y: 72 + r() * 18, s: 0.8 + r() * 0.8, key: i,
    }));
    const embers = Array.from({ length: disaster === 'fire' ? 6 + sev * 5 + level * 3 : 0 }, (_, i) => ({
      x: r() * 100, delay: -r() * 4, dur: 2 + r() * 2.5, key: i,
    }));
    return { crowd, rubble, glass, dust, flames, embers };
  }, [nodeId, scene, disaster, sev, level, outdoors]);

  const smoke = disaster === 'fire' && !outdoors ? Math.min(0.12 + level * 0.12 + sev * 0.08, 0.6) * (crouch ? 0.45 : 1) : 0;
  const pose = disaster === 'earthquake' && shaking ? 'crouch' : disaster === 'fire' ? 'cover' : 'walk';

  return (
    <div className={`hfx ${shaking ? 'is-shaking' : ''}`} aria-hidden="true">
      {smoke > 0 && <div className="hfx-smoke" style={{ opacity: smoke }} />}
      {disaster === 'fire' && sev + level >= 1 && <div className="hfx-glow" style={{ opacity: Math.min(0.25 + 0.15 * (sev + level), 0.8) }} />}
      {fx.dust.map((d) => (
        <i key={d.key} className="hfx-dust" style={{ left: `${d.x}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
      ))}
      {fx.rubble.map((d) => (
        <i key={d.key} className="hfx-rubble" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, rotate: `${d.tilt}deg` }} />
      ))}
      {fx.glass.map((d) => (
        <i key={d.key} className="hfx-glass" style={{ left: `${d.x}%`, top: `${d.y}%`, rotate: `${d.tilt}deg` }} />
      ))}
      {fx.crowd.map((k) => (
        <div
          key={k.key}
          className={`hfx-kid pose-${pose}`}
          style={{
            left: `${k.x}%`,
            top: `${k.y}%`,
            height: `${k.h}%`,
            '--dir': k.dir,
            animationDuration: `${pose === 'crouch' ? 0.4 : k.dur}s`,
            animationDelay: `${k.delay}s`,
          }}
        >
          <Kid shirt={k.shirt} skin={k.skin} pose={pose} />
        </div>
      ))}
      {fx.flames.map((f) => (
        <div key={f.key} className="hfx-flame" style={{ left: `${f.x}%`, top: `${f.y}%`, scale: f.s }}>
          <svg viewBox="0 0 12 16" shapeRendering="crispEdges">
            <path d="M6 0 L8 4 L10 3 L11 8 L12 11 L10 16 H2 L0 11 L1 7 L3 8 L4 3 Z" fill="#e0392b" />
            <path d="M6 6 L8 9 L9 12 L7 16 H5 L3 12 L4 9 Z" fill="#f6c744" />
          </svg>
        </div>
      ))}
      {fx.embers.map((d) => (
        <i key={d.key} className="hfx-ember" style={{ left: `${d.x}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
      ))}
    </div>
  );
}
