import { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
// First-person pixel scene for a node. If the node has an `image` in campus.json
// (e.g. the team's existing pixel art in /public/scenes), that is used instead of the drawing.
// Hazard overlays (smoke, flames, cracks, debris) are drawn on top either way.

const W = 320;
const H = 240;
const BACK = { x1: 84, y1: 44, x2: 236, y2: 150 };

function Shell({ wall, side, floor, ceiling }) {
  const { x1, y1, x2, y2 } = BACK;
  return (
    <>
      <polygon points={`0,0 ${W},0 ${x2},${y1} ${x1},${y1}`} fill={ceiling} />
      <polygon points={`0,0 ${x1},${y1} ${x1},${y2} 0,${H}`} fill={side} />
      <polygon points={`${W},0 ${x2},${y1} ${x2},${y2} ${W},${H}`} fill={side} />
      <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill={wall} />
      <polygon points={`${x1},${y2} ${x2},${y2} ${W},${H} 0,${H}`} fill={floor} />
    </>
  );
}

function FloorTiles({ color = 'rgba(0,0,0,.18)' }) {
  const { x1, x2, y2 } = BACK;
  const rows = [158, 170, 186, 208, 236];
  const cols = 8;
  return (
    <g stroke={color} strokeWidth="1">
      {rows.map((y) => (
        <line key={y} x1={0} y1={y} x2={W} y2={y} />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => {
        const tx = x1 + ((x2 - x1) * i) / cols;
        const bx = (W * i) / cols;
        return <line key={i} x1={tx} y1={y2} x2={bx} y2={H} />;
      })}
    </g>
  );
}

function Desk({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="0" y="0" width="26" height="6" fill="#5a3a22" />
      <rect x="2" y="6" width="3" height="14" fill="#2b1d12" />
      <rect x="21" y="6" width="3" height="14" fill="#2b1d12" />
      <rect x="4" y="-14" width="18" height="14" fill="#3a2717" />
    </g>
  );
}

function Classroom() {
  return (
    <>
      <Shell wall="#8fb3d1" side="#7aa0c0" floor="#2f4b46" ceiling="#c8dbe9" />
      <FloorTiles />
      <rect x="92" y="62" width="58" height="34" fill="#1f3b2d" stroke="#6b4a2b" strokeWidth="3" />
      <rect x="168" y="70" width="22" height="80" fill="#4b5d73" />
      <rect x="185" y="108" width="3" height="4" fill="#d9c27a" />
      <rect x="200" y="58" width="30" height="10" fill="#d9d9d9" />
      <rect x="140" y="10" width="40" height="3" fill="#555" />
      <rect x="158" y="13" width="4" height="10" fill="#555" />
      {[
        [96, 150, 0.7], [140, 150, 0.7], [184, 150, 0.7],
        [70, 172, 0.9], [130, 172, 0.9], [190, 172, 0.9],
        [30, 200, 1.2], [120, 200, 1.2], [210, 200, 1.2],
      ].map(([x, y, s], i) => (
        <Desk key={i} x={x} y={y} s={s} />
      ))}
    </>
  );
}

function Library() {
  const spines = ['#c0392b', '#2471a3', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#ecf0f1'];
  return (
    <>
      <Shell wall="#e9e4d8" side="#d6d0c2" floor="#6f6a63" ceiling="#f4f1ea" />
      <FloorTiles color="rgba(0,0,0,.12)" />
      <rect x="128" y="54" width="64" height="88" fill="#a93226" />
      {[60, 80, 100, 120].map((y) => (
        <g key={y}>
          <rect x="132" y={y} width="56" height="16" fill="#5b1a14" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={133 + i * 4.6} y={y + 2} width="3.6" height="14" fill={spines[(i + y) % spines.length]} />
          ))}
        </g>
      ))}
      <rect x="198" y="50" width="34" height="60" fill="#cfe3ef" stroke="#555" strokeWidth="2" />
      {[56, 64, 72, 80, 88, 96, 104].map((y) => (
        <line key={y} x1="198" y1={y} x2="232" y2={y} stroke="#555" />
      ))}
      {[40, 120, 200].map((x) => (
        <g key={x}>
          <rect x={x} y="148" width="80" height="44" fill="#8a5a36" />
          <rect x={x + 4} y="152" width="72" height="30" fill="#6e4528" />
          <rect x={x + 22} y="182" width="36" height="22" fill="#5a3a22" />
        </g>
      ))}
      <rect x="0" y="206" width={W} height="34" fill="#4a2d1c" />
    </>
  );
}

function Lab() {
  return (
    <>
      <Shell wall="#e4eef0" side="#cddfe2" floor="#9aa7ad" ceiling="#f5f9fa" />
      <FloorTiles color="rgba(0,0,0,.1)" />
      {[94, 160].map((x) => (
        <g key={x}>
          <rect x={x} y="56" width="60" height="50" fill="#b9cfd6" stroke="#557" strokeWidth="2" />
          <line x1={x + 30} y1="56" x2={x + 30} y2="106" stroke="#557" strokeWidth="2" />
          {[66, 82, 98].map((y) => (
            <g key={y}>
              <rect x={x + 6} y={y - 6} width="5" height="6" fill="#4aa3df" />
              <rect x={x + 16} y={y - 8} width="4" height="8" fill="#58d68d" />
              <rect x={x + 40} y={y - 5} width="6" height="5" fill="#f5b041" />
            </g>
          ))}
        </g>
      ))}
      <rect x="40" y="160" width="240" height="14" fill="#2c3e50" />
      <rect x="44" y="174" width="232" height="30" fill="#566573" />
      <rect x="110" y="146" width="8" height="14" fill="#85c1e9" />
      <rect x="150" y="142" width="6" height="18" fill="#a9dfbf" />
      <rect x="200" y="148" width="10" height="12" fill="#f9e79f" />
      <rect x="0" y="210" width={W} height="30" fill="#34495e" />
    </>
  );
}

function Hallway() {
  return (
    <>
      <Shell wall="#f2f2ee" side="#e8e8e2" floor="#a8423a" ceiling="#f7f7f4" />
      <FloorTiles color="rgba(255,255,255,.18)" />
      <polygon points={`0,150 84,120 84,150 0,${H}`} fill="#2f6fb3" />
      <polygon points={`${W},150 236,120 236,150 ${W},${H}`} fill="#2f6fb3" />
      <rect x="84" y="120" width="152" height="30" fill="#2f6fb3" />
      {[0, 1, 2].map((i) => (
        <polygon
          key={i}
          points={`${6 + i * 26},${30 + i * 9} ${26 + i * 26},${36 + i * 8} ${26 + i * 26},${116 - i * 0} ${6 + i * 26},${126 - i * 0}`}
          fill="#cfe8f5"
          stroke="#777"
        />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {Array.from({ length: 7 }, (_, j) => (
            <line key={j} x1={6 + i * 26} y1={40 + i * 9 + j * 11} x2={26 + i * 26} y2={44 + i * 8 + j * 11} stroke="#888" />
          ))}
        </g>
      ))}
      <polygon points="270,40 300,22 300,190 270,170" fill="#a0642d" />
      <polygon points="248,52 262,46 262,150 248,146" fill="#a0642d" />
      <rect x="128" y="60" width="64" height="40" fill="#9fd4f0" stroke="#888" />
      <rect x="140" y="48" width="40" height="9" fill="#2fa84f" />
    </>
  );
}

function Stairwell() {
  return (
    <>
      <Shell wall="#e8e3d6" side="#d9d2c1" floor="#b0a89a" ceiling="#f2efe6" />
      {Array.from({ length: 9 }, (_, i) => {
        const y = 150 + i * 10;
        const inset = 84 - i * 9.3;
        return (
          <g key={i}>
            <rect x={inset} y={y} width={W - inset * 2} height="10" fill={i % 2 ? '#8b8273' : '#9d9485'} />
            <rect x={inset} y={y} width={W - inset * 2} height="2" fill="#6d6558" />
          </g>
        );
      })}
      <polyline points="250,60 300,120 320,150" fill="none" stroke="#4a6fa5" strokeWidth="5" />
      <polyline points="70,60 20,120 0,150" fill="none" stroke="#4a6fa5" strokeWidth="5" />
      <rect x="140" y="56" width="40" height="9" fill="#2fa84f" />
      <rect x="150" y="74" width="20" height="16" fill="#fff" />
      <path d="M154 86 L160 78 L166 86 Z" fill="#2fa84f" />
    </>
  );
}

function Lobby() {
  return (
    <>
      <Shell wall="#efe9dc" side="#e2dac8" floor="#8f3b33" ceiling="#f7f3ea" />
      <FloorTiles color="rgba(255,255,255,.15)" />
      <rect x="112" y="62" width="96" height="88" fill="#bfe3f5" />
      <rect x="112" y="62" width="96" height="88" fill="none" stroke="#5d6d7e" strokeWidth="4" />
      <line x1="160" y1="62" x2="160" y2="150" stroke="#5d6d7e" strokeWidth="4" />
      <rect x="114" y="120" width="92" height="28" fill="#7dcea0" />
      <rect x="126" y="96" width="10" height="24" fill="#1e8449" />
      <rect x="182" y="90" width="12" height="30" fill="#1e8449" />
      <rect x="138" y="50" width="44" height="9" fill="#2fa84f" />
    </>
  );
}

function Assembly() {
  return (
    <>
      <rect x="0" y="0" width={W} height="130" fill="#6ec6f2" />
      {[[40, 30], [200, 18], [270, 44]].map(([x, y], i) => (
        <g key={i} fill="#fff">
          <rect x={x} y={y} width="34" height="8" />
          <rect x={x + 8} y={y - 6} width="18" height="6" />
        </g>
      ))}
      <rect x="20" y="62" width="200" height="70" fill="#e9e2cf" />
      {Array.from({ length: 3 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => (
          <rect key={`${r}-${c}`} x={28 + c * 24} y={70 + r * 20} width="14" height="12" fill="#5d6d7e" />
        ))
      )}
      <rect x="250" y="40" width="3" height="92" fill="#888" />
      <rect x="253" y="40" width="22" height="12" fill="#0038a8" />
      <rect x="253" y="46" width="22" height="6" fill="#ce1126" />
      <rect x="0" y="130" width={W} height="110" fill="#5aa64a" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={(i * 53) % W} y={150 + ((i * 37) % 80)} width="6" height="3" fill="#4b8f3d" />
      ))}
      {[[90, 158], [120, 162], [150, 156], [180, 160], [210, 157]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="10" height="10" fill="#f0c9a0" />
          <rect x={x - 2} y={y + 10} width="14" height="16" fill={['#2d7ff9', '#e67e22', '#8e44ad', '#16a085', '#c0392b'][i]} />
          <rect x={x} y={y + 26} width="4" height="8" fill="#333" />
          <rect x={x + 6} y={y + 26} width="4" height="8" fill="#333" />
        </g>
      ))}
      <rect x="230" y="150" width="10" height="10" fill="#f0c9a0" />
      <rect x="228" y="160" width="14" height="20" fill="#fff" />
      <rect x="242" y="162" width="8" height="10" fill="#f6c744" />
    </>
  );
}


function Office() {
  return (
    <>
      <Shell wall="#e6dcc8" side="#d6cab2" floor="#7b5e43" ceiling="#f3ede0" />
      <FloorTiles color="rgba(0,0,0,.15)" />
      {[92, 120, 148].map((x) => (
        <g key={x}>
          <rect x={x} y="80" width="24" height="70" fill="#7f8c8d" />
          {[86, 106, 126].map((y) => (
            <rect key={y} x={x + 3} y={y} width="18" height="16" fill="#95a5a6" stroke="#5d6d7e" />
          ))}
        </g>
      ))}
      <rect x="182" y="58" width="44" height="30" fill="#2471a3" stroke="#1b2631" strokeWidth="3" />
      <rect x="186" y="62" width="36" height="22" fill="#85c1e9" />
      {[30, 170].map((x) => (
        <g key={x}>
          <rect x={x} y="168" width="120" height="12" fill="#6e4528" />
          <rect x={x + 6} y="180" width="108" height="36" fill="#5a3a22" />
          <rect x={x + 40} y="146" width="34" height="22" fill="#1b2631" />
          <rect x={x + 43} y="149" width="28" height="15" fill="#5dade2" />
          <rect x={x + 10} y="160" width="20" height="8" fill="#ecf0f1" />
        </g>
      ))}
    </>
  );
}

function Nursing() {
  return (
    <>
      <Shell wall="#eaf4f4" side="#d5e8e8" floor="#b8c9c9" ceiling="#f7fbfb" />
      <FloorTiles color="rgba(0,0,0,.08)" />
      <rect x="148" y="56" width="24" height="24" fill="#fff" />
      <rect x="156" y="59" width="8" height="18" fill="#d93a2b" />
      <rect x="151" y="64" width="18" height="8" fill="#d93a2b" />
      {[92, 186].map((x) => (
        <g key={x}>
          <rect x={x} y="96" width="44" height="50" fill="#a9cce3" opacity=".85" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={x + i * 11} y="96" width="2" height="50" fill="#7fb3d5" />
          ))}
        </g>
      ))}
      {[20, 180].map((x) => (
        <g key={x}>
          <rect x={x} y="170" width="120" height="16" fill="#fdfefe" stroke="#7f8c8d" strokeWidth="2" />
          <rect x={x} y="162" width="34" height="10" fill="#fff" stroke="#7f8c8d" />
          <rect x={x + 34} y="166" width="86" height="6" fill="#aed6f1" />
          <rect x={x + 4} y="186" width="4" height="26" fill="#7f8c8d" />
          <rect x={x + 112} y="186" width="4" height="26" fill="#7f8c8d" />
        </g>
      ))}
      <rect x="148" y="150" width="20" height="40" fill="#bdc3c7" />
      <rect x="152" y="140" width="12" height="10" fill="#85c1e9" />
    </>
  );
}

function Canteen() {
  return (
    <>
      <Shell wall="#f3e2c3" side="#e6d0a8" floor="#8c6d4f" ceiling="#fbf3e3" />
      <FloorTiles color="rgba(0,0,0,.14)" />
      <rect x="96" y="96" width="128" height="30" fill="#b03a2e" />
      <rect x="96" y="92" width="128" height="6" fill="#e5e7e9" />
      {[104, 132, 160, 188].map((x, i) => (
        <rect key={x} x={x} y="80" width="20" height="12" fill={['#f4d03f', '#58d68d', '#f5b041', '#ec7063'][i]} />
      ))}
      <rect x="110" y="52" width="100" height="22" fill="#1b2631" stroke="#6e4528" strokeWidth="3" />
      {[58, 64, 70].map((y) => <rect key={y} x="116" y={y} width={60 + (y % 3) * 10} height="3" fill="#fdfefe" />)}
      {[[30, 160, 1], [190, 160, 1], [60, 196, 1.3], [200, 196, 1.3]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <rect x="0" y="0" width="70" height="8" fill="#d35400" />
          <rect x="6" y="8" width="4" height="14" fill="#784212" />
          <rect x="60" y="8" width="4" height="14" fill="#784212" />
          <rect x="-6" y="12" width="14" height="4" fill="#a04000" />
          <rect x="62" y="12" width="14" height="4" fill="#a04000" />
          <rect x="20" y="-6" width="10" height="6" fill="#fdfefe" />
        </g>
      ))}
    </>
  );
}

const SCENES = { canteen: Canteen, outdoor: Assembly, classroom: Classroom, office: Office, nursing: Nursing, lab: Lab, hallway: Hallway, stairwell: Stairwell, lobby: Lobby, assembly: Assembly, library: Library };

// Where a hazard in a given direction is drawn.
const HAZARD_POS = { forward: [160, 118, 1], left: [40, 150, 1.3], right: [280, 150, 1.3], backward: [160, 230, 1.6] };

function Flames({ x, y, s, frame }) {
  const k = frame ? 1.15 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`}>
      <path d="M-34 20 L-30 -10 L-22 0 L-18 -26 L-10 -8 L-4 -36 L4 -10 L10 -24 L16 -4 L24 -18 L28 4 L34 20 Z" fill="#e0392b" />
      <path d={frame ? 'M-24 20 L-16 -6 L-10 4 L-2 -24 L6 0 L12 -14 L18 4 L24 20 Z' : 'M-24 20 L-18 -2 L-10 6 L-4 -20 L4 2 L12 -10 L18 6 L24 20 Z'} fill="#f39c12" />
      <path d="M-12 20 L-6 6 L0 -6 L6 6 L12 20 Z" fill="#f6e05e" />
    </g>
  );
}

function Debris({ x, y, s }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 20 L-30 -4 L-14 -14 L0 -6 L12 -20 L30 -6 L42 20 Z" fill="#7b7d7d" />
      <path d="M-28 20 L-20 2 L-6 -4 L4 6 L18 -6 L30 20 Z" fill="#a6acaf" />
      <rect x="-6" y="-28" width="40" height="5" fill="#6e4528" transform="rotate(-18)" />
      <rect x="-22" y="-2" width="8" height="6" fill="#5d6d7e" />
    </g>
  );
}

function Cracks({ heavy }) {
  return (
    <g stroke="#3b3b3b" strokeWidth={heavy ? 2.5 : 1.6} fill="none" opacity=".8">
      <polyline points="100,46 108,64 102,78 114,96 110,112" />
      <polyline points="220,48 212,70 222,84 214,104" />
      {heavy && <polyline points="20,20 40,52 30,80 52,110" />}
      {heavy && <polyline points="300,30 284,70 298,96" />}
    </g>
  );
}

function posOf(d) {
  const [x, y, s] = HAZARD_POS[d];
  return { x, y, s };
}

export function SceneSvg({ node, disaster, severity, blockedDirs = [], frame = 0, bare }) {
  const Drawn = SCENES[node.scene] || Hallway;
  const level = { minor: 1, severe: 2, extreme: 3 }[severity] || 1;
  const outdoors = node.scene === 'assembly';
  const smoke = disaster === 'fire' && !outdoors ? [0.16, 0.34, 0.52][level - 1] : 0;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} shapeRendering="crispEdges">
      {!bare && <Drawn />}
      {disaster === 'earthquake' && !outdoors && !bare && <Cracks heavy={level >= 2} />}
      {blockedDirs.map((d) =>
        disaster === 'fire' ? <Flames key={d} {...posOf(d)} frame={frame} /> : <Debris key={d} {...posOf(d)} />
      )}
      {smoke > 0 && (
        <>
          <defs>
            <linearGradient id="smoke" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b2b2b" stopOpacity={smoke + 0.25} />
              <stop offset=".55" stopColor="#555" stopOpacity={smoke} />
              <stop offset="1" stopColor="#777" stopOpacity={smoke * 0.2} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width={W} height={H} fill="url(#smoke)" />
        </>
      )}
    </svg>
  );
}

// Low-resolution canvas scaled up with no smoothing = chunky pixel art, like the menu artwork.
const RES_W = 208;
const RES_H = 156;

export default function Scene({ node, image = node.image, disaster, severity, blockedDirs = [], shaking }) {
  const animated = disaster === 'fire' && blockedDirs.length > 0;
  const key = `${node.scene}|${disaster}|${severity}|${blockedDirs.join()}|${image || ''}`;
  const frames = useMemo(
    () =>
      (animated ? [0, 1] : [0]).map(
        (f) =>
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(
            renderToStaticMarkup(
              <SceneSvg node={node} disaster={disaster} severity={severity} blockedDirs={blockedDirs} frame={f} bare={!!image} />
            )
          )
      ),
    [key] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const canvases = useRef([]);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    frames.forEach((url, i) => {
      const img = new Image();
      img.onload = () => {
        const c = canvases.current[i];
        if (!c) return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, RES_W, RES_H);
        ctx.drawImage(img, 0, 0, RES_W, RES_H);
      };
      img.src = url;
    });
  }, [frames]);

  useEffect(() => {
    if (frames.length < 2) return undefined;
    const t = setInterval(() => setFrame((f) => 1 - f), 380);
    return () => clearInterval(t);
  }, [frames.length]);

  return (
    <div className={`scene ${shaking ? 'is-shaking' : ''}`}>
      {image && <img className="scene-img" src={image} alt="" />}
      {frames.map((_, i) => (
        <canvas
          key={i}
          ref={(el) => (canvases.current[i] = el)}
          width={RES_W}
          height={RES_H}
          className="scene-px"
          style={{ opacity: i === frame ? 1 : 0 }}
          aria-hidden="true"
        />
      ))}
      {node.sign && !image && <div className="scene-sign">{/^\d+$/.test(node.sign) ? `ROOM ${node.sign}` : node.sign}</div>}
      {!image && ['hallway', 'stairwell', 'lobby'].includes(node.scene) && <div className="scene-exit">EXIT</div>}
    </div>
  );
}
