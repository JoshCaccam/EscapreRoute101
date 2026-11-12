import { useState, useEffect } from 'react';
import { NODES, PLAN, FLOORS, GEOM, isBlocked, activeRoute } from '../engine/engine.js';

// Top-view campus map, one floor at a time, drawn from campus.json "plan".
// 1st Building = middle (hallway on the north side), 2nd Building = left wing (Library in the basement,
// Nursing on 4F), 3rd Building = right wing, Quadrangle = open area in the center (assembly area).
// Safe route = green chevrons. Maroon is reserved for "blocked".

const TAB = { 0: 'B', 1: '1F', 2: '2F', 3: '3F', 4: '4F' };
const ORD = { 0: 'basement', 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };
const floorOf = (id) => NODES[id].floor;
const isWalk = (n) => ['hallway', 'lobby', 'library', 'outdoor'].includes(n.scene);
const Q = GEOM.quad;

// Links between a horizontal hallway (y = 24) and a vertical one bend at the corner.
function pathPoints(a, b) {
  const pa = NODES[a].map, pb = NODES[b].map;
  if (isWalk(NODES[a]) && isWalk(NODES[b]) && Math.abs(pa[0] - pb[0]) > 20 && Math.abs(pa[1] - pb[1]) > 20) {
    // bend at the corner where a north-south hallway meets an east-west one
    if (NODES[a].vert && !NODES[b].vert) return [pa, [pa[0], pb[1]], pb];
    if (NODES[b].vert && !NODES[a].vert) return [pa, [pb[0], pa[1]], pb];
  }
  return [pa, pb];
}

const hotspotLabel = (id) => {
  const n = NODES[id];
  if (n.scene === 'library') return 'LIB';
  if (id === 'p:cashier') return 'CASHIER';
  if (id === 'p:hall-a') return 'DEAN';
  return 'HALL';
};

export default function FloorMap({ scenario, current, visited = [], pick, selected, onPick, floor: floorProp, onFloor, equipment = [], fireNode = null }) {
  const startFloor = floorProp ?? (current ? floorOf(current) : selected && NODES[selected] ? floorOf(selected) : 1);
  const [own, setOwn] = useState(startFloor);
  const floor = floorProp ?? own;
  const setFloor = onFloor ?? setOwn;

  useEffect(() => {
    if (floorProp == null && current) setOwn(floorOf(current));
  }, [current, floorProp]);

  const route = scenario ? activeRoute(scenario) : null;
  const routeFloors = new Set(route ? route.path.map(floorOf) : []);
  const ids = Object.keys(NODES).filter((id) => floorOf(id) === floor);
  const P = (id) => NODES[id].map;

  const edges = [];
  for (const a of ids)
    for (const x of NODES[a].exits)
      if (x.to && floorOf(x.to) === floor && a < x.to && !(NODES[a].scene === 'stairwell' && NODES[x.to].scene === 'stairwell'))
        edges.push([a, x.to]);

  const blockedFlights = scenario
    ? ids.filter((a) => NODES[a].scene === 'stairwell' && NODES[a].exits.some((x) => x.dir === 'forward' && x.to && NODES[x.to].scene === 'stairwell' && isBlocked(scenario, a, x.to)))
    : [];

  const segs = [];
  const changes = [];
  if (route)
    route.path.slice(1).forEach((n, i) => {
      const p = route.path[i];
      if (floorOf(p) === floor && floorOf(n) === floor) segs.push([p, n]);
      else if (floorOf(p) === floor && floorOf(n) !== floor) changes.push([p, floorOf(n)]);
    });

  const stairsHere = [...new Map(ids.filter((id) => NODES[id].scene === 'stairwell').map((id) => [P(id).join(), id])).values()];
  const trail = visited.filter((v) => floorOf(v) === floor);
  const hotspots = pick ? ids.filter((id) => NODES[id].spawn && !NODES[id].rect) : [];

  return (
    <div className="cmap">
      <div className="cmap-tabs" role="tablist" aria-label="Floor">
        {FLOORS.map((f) => (
          <button key={f} role="tab" aria-selected={f === floor} className={`cmap-tab ${f === floor ? 'is-on' : ''}`} onClick={() => setFloor(f)}>
            {TAB[f]}
            {current && floorOf(current) === f && <i className="dot dot-pin" title="You are here" />}
            {!current && !pick && routeFloors.has(f) && <i className="dot dot-route" />}
            {pick && selected && NODES[selected]?.floor === f && <i className="dot dot-pin" />}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${GEOM.w} ${GEOM.h}`} className="floormap" role="img" aria-label={`${ORD[floor]} floor map`} shapeRendering="crispEdges">
        <rect x="0" y="0" width={GEOM.w} height={GEOM.h} className={floor === 0 ? 'fm-ground is-under' : 'fm-ground'} />
        {floor !== 0 && <rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} className={floor === 1 ? 'fm-quad' : 'fm-quad is-below'} />}
        {floor !== 0 && (
          <text x={Q.x + Q.w / 2} y={floor === 1 ? Q.y + Q.h - 12 : Q.y + Q.h / 2} textAnchor="middle" className="fm-quad-label">
            {floor === 1 ? 'QUADRANGLE · ASSEMBLY AREA' : 'QUADRANGLE (open area below)'}
          </text>
        )}
        {floor === 0 && (
          <text x="240" y={Q.y + 40} textAnchor="middle" className="fm-quad-label">BASEMENT · LIBRARY ONLY</text>
        )}

        {PLAN[floor].map((s, i) => {
          if (s.type === 'bldg')
            return (
              <g key={i}>
                <rect x={s.x} y={s.y} width={s.w} height={s.h} className={s.roof ? 'fm-bldg is-roof' : 'fm-bldg'} />
                <text x={s.lx} y={s.ly} textAnchor="middle" className={`fm-bldg-label ${s.roof ? 'is-dim' : ''}`}>
                  {s.roof ? `${s.label} (roof)` : s.label}
                </text>
              </g>
            );
          if (s.type === 'wall') return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} className="fm-wall" />;
          if (s.type === 'lounge')
            return (
              <g key={i} className="fm-lounge">
                <rect x={s.x} y={s.y} width={s.w} height={s.h} className="fm-concrete" />
                {[0.2, 0.42, 0.62, 0.84].map((t) => (
                  <rect key={t} x={s.x + s.w * t - 12} y={s.y + s.h - 12} width="24" height="6" className="fm-seat" />
                ))}
                <rect x={s.x + s.w / 2 - 22} y={s.y + 6} width="44" height="26" className="fm-soil" />
                <circle cx={s.x + s.w / 2} cy={s.y + 19} r="17" className="fm-tree" />
                <circle cx={s.x + s.w / 2 - 6} cy={s.y + 14} r="7" className="fm-tree-hi" />
                <text x={s.x + 28} y={s.y + 14} textAnchor="middle">{s.label}</text>
              </g>
            );
          if (s.type === 'canteen')
            return (
              <g key={i} className="fm-canteen">
                <rect x={s.x} y={s.y} width={s.w} height={s.h} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={s.x + 6 + k * 20} y={s.y + 20} width="12" height="7" className="fm-table" />
                ))}
                <text x={s.x + s.w / 2} y={s.y + 13} textAnchor="middle">{s.label}</text>
              </g>
            );
          if (s.type === 'gate')
            return (
              <g key={i} className="fm-gate">
                <rect x={s.x} y={s.y + s.h - 8} width={s.w} height="8" />
                {[0, 1, 2, 3, 4].map((k) => (
                  <line key={k} x1={s.x + 3 + k * 6.5} x2={s.x + 3 + k * 6.5} y1={s.y + 10} y2={s.y + s.h - 8} />
                ))}
                <text x={s.x + s.w / 2} y={s.y + 6} textAnchor="middle">{s.label}</text>
              </g>
            );
          if (s.type === 'exit')
            return (
              <g key={i} className="fm-exit">
                <rect x={s.x} y={s.y} width={s.w} height={s.h} />
                {Array.from({ length: s.wide ? 5 : 4 }, (_, k) =>
                  s.wide ? (
                    <line key={k} x1={s.x + 2} x2={s.x + s.w - 2} y1={s.y + 2 + k * ((s.h - 4) / 4)} y2={s.y + 2 + k * ((s.h - 4) / 4)} />
                  ) : (
                    <line key={k} x1={s.x + 2 + k * ((s.w - 4) / 3)} x2={s.x + 2 + k * ((s.w - 4) / 3)} y1={s.y + 2} y2={s.y + s.h - 2} />
                  )
                )}
                <text x={s.x + s.w / 2} y={s.wide ? s.y + s.h + 9 : s.y - 3} textAnchor="middle">{s.label}</text>
              </g>
            );
          if (s.type === 'stairbox') return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} className="fm-stairbox" />;
          if (s.type === 'stair')
            return (
              <g key={i} className="fm-stair">
                <rect x={s.x - 11} y={s.y - 11} width="22" height="22" />
                {[0, 1, 2, 3].map((k) => (
                  <line key={k} x1={s.x - 9} x2={s.x + 9} y1={s.y - 7 + k * 5} y2={s.y - 7 + k * 5} />
                ))}
              </g>
            );
          if (s.type === 'corridor') return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} className="fm-corridor" />;
          if (s.type === 'room')
            return (
              <g key={i} className={`fm-room fm-${s.scene}`}>
                <rect x={s.x} y={s.y} width={s.w} height={s.h} />
                <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 4} textAnchor="middle">{s.label}</text>
              </g>
            );
          if (s.type === 'note')
            return (
              <text key={i} x={s.x} y={s.y} textAnchor="middle" className="fm-tba" transform={s.rotate ? `rotate(-90 ${s.x} ${s.y})` : undefined}>
                {s.text}
              </text>
            );
          return null;
        })}

        {ids
          .filter((id) => NODES[id].rect)
          .map((id) => {
            const r = NODES[id].rect;
            const props = pick
              ? { role: 'button', tabIndex: 0, onClick: () => onPick(id), onKeyDown: (e) => e.key === 'Enter' && onPick(id), 'aria-label': NODES[id].name }
              : {};
            return (
              <g key={id} className={`fm-room ${selected === id ? 'is-sel' : ''} ${pick ? 'is-pick' : ''} fm-${NODES[id].scene}`} {...props}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} />
                <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 4} textAnchor="middle">{NODES[id].short}</text>
              </g>
            );
          })}

        {stairsHere.map((id) => {
          const [x, y] = P(id);
          return (
            <g key={id} className="fm-stair">
              <rect x={x - 11} y={y - 11} width="22" height="22" />
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1={x - 9} x2={x + 9} y1={y - 7 + i * 5} y2={y - 7 + i * 5} />
              ))}
            </g>
          );
        })}

        {!pick &&
          edges.map(([a, b]) => {
            const blocked = scenario && isBlocked(scenario, a, b);
            const pts = pathPoints(a, b);
            const mid = pts.length === 3 ? pts[1] : [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
            return (
              <g key={a + b}>
                <polyline points={pts.map((q) => q.join(',')).join(' ')} className={blocked ? 'fm-edge is-blocked' : 'fm-edge'} />
                {blocked && <BlockX x={mid[0]} y={mid[1]} />}
              </g>
            );
          })}
        {blockedFlights.map((id) => (
          <BlockX key={id} x={P(id)[0] + 12} y={P(id)[1] + 12} />
        ))}

        {segs.map(([a, b]) => {
          const pts = pathPoints(a, b);
          return pts.slice(1).map((q, i) => <Chevrons key={a + b + i} from={pts[i]} to={q} />);
        })}
        {changes.map(([id, to]) => (
          <g key={id + to} transform={`translate(${P(id)[0] > 300 ? P(id)[0] - 50 : P(id)[0] + 14} ${P(id)[1] - 14})`} className="fm-down">
            <rect x="-2" y="-9" width="36" height="13" rx="3" />
            <text x="16" y="1" textAnchor="middle">{to < floor ? '↓' : '↑'} {TAB[to]}</text>
          </g>
        ))}

        {hotspots.map((id) => {
          const [x, y] = P(id);
          const label = hotspotLabel(id);
          const w = label.length * 6 + 10;
          return (
            <g key={id} role="button" tabIndex={0} aria-label={NODES[id].name} className={`fm-hall-pick ${selected === id ? 'is-sel' : ''}`}
              onClick={() => onPick(id)} onKeyDown={(e) => e.key === 'Enter' && onPick(id)}>
              <rect x={x - w / 2} y={y - 8} width={w} height="16" rx="3" />
              <text x={x} y={y + 4} textAnchor="middle">{label}</text>
            </g>
          );
        })}

        {/* fire safety equipment: A = alarm, E = extinguisher, H = hose */}
        {equipment
          .filter((g) => NODES[g.node] && floorOf(g.node) === floor)
          .map((g) => {
            const [x, y] = P(g.node);
            const dx = { alarm: -9, extinguisher: 0, hose: 9 }[g.type];
            return (
              <g key={g.node + g.type} transform={`translate(${x + dx} ${y + 13})`} className={`fm-gear fm-gear-${g.type}`}>
                <rect x="-4.5" y="-4.5" width="9" height="9" />
                <text y="3" textAnchor="middle">{{ alarm: 'A', extinguisher: 'E', hose: 'H' }[g.type]}</text>
              </g>
            );
          })}
        {fireNode && floorOf(fireNode) === floor && (
          <g transform={`translate(${P(fireNode)[0] + 14} ${P(fireNode)[1] - 4})`} className="fm-fire">
            <path d="M-6 6 L-5 -2 L-2 1 L0 -7 L2 1 L5 -3 L6 6 Z" />
          </g>
        )}
        {trail.length > 1 && <polyline points={trail.map((v) => P(v).join(',')).join(' ')} className="fm-trail" />}
        {current && floorOf(current) === floor && <PinMark x={P(current)[0]} y={P(current)[1]} />}
        {pick && selected && NODES[selected] && floorOf(selected) === floor && <PinMark x={P(selected)[0]} y={P(selected)[1]} />}
      </svg>
    </div>
  );
}

function Chevrons({ from: [x1, y1], to: [x2, y2] }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(1, Math.floor(len / 20));
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return (
      <path key={i} d="M-4 -4 L0 0 L-4 4 M0 -4 L4 0 L0 4" transform={`translate(${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}) rotate(${ang})`} className="fm-chev" />
    );
  });
}

const BlockX = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-7" y="-7" width="14" height="14" className="fm-x-bg" />
    <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" className="fm-x" />
  </g>
);

const PinMark = ({ x, y }) => (
  <g transform={`translate(${x - 7} ${y - 18})`}>
    <g className="fm-pin">
      <path d="M7 0 C3 0 0 3 0 7 C0 12 7 18 7 18 C7 18 14 12 14 7 C14 3 11 0 7 0 Z" fill="#f39c12" stroke="#7a4a00" />
      <circle cx="7" cy="7" r="2.6" fill="#fff" />
    </g>
  </g>
);

export function MapLegend({ gear = false }) {
  return (
    <ul className="legend">
      <li><span className="lg lg-chev">»</span> Safe route</li>
      <li><span className="lg lg-x">×</span> Blocked</li>
      <li><span className="lg lg-down">↓</span> Change floor</li>
      <li><span className="lg lg-pin" /> You are here</li>
      {gear && (
        <>
          <li><span className="lg lg-gear">A</span> Fire alarm</li>
          <li><span className="lg lg-gear lg-e">E</span> Extinguisher</li>
          <li><span className="lg lg-gear lg-h">H</span> Fire hose</li>
        </>
      )}
    </ul>
  );
}
