import { NODES } from '../engine/engine.js';

// Small pixel top view of the campus for the Setup "Location" box:
// 1st Building (middle), 2nd Building (left), 3rd Building (right), Quadrangle in the center.
export default function CampusMini({ selected }) {
  const n = selected && NODES[selected];
  const b = n?.building;
  const hl = (k) => (b === k ? 'cm-b is-hl' : 'cm-b');
  return (
    <svg viewBox="0 0 120 100" className="campus-mini" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="120" height="100" fill="#4a7a38" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={(i * 37) % 118} y={(i * 23) % 96} width="3" height="2" fill="#3c6a2c" />
      ))}
      <rect x="32" y="34" width="56" height="56" fill="#6fb85a" />
      <rect x="40" y="42" width="40" height="40" fill="#7dc768" />
      <rect x="58" y="58" width="4" height="12" fill="#888" />
      <rect x="62" y="58" width="8" height="5" fill="#0038a8" />
      <rect x="62" y="61" width="8" height="2" fill="#ce1126" />
      {/* buildings with roof shading */}
      <g className={hl(1)}>
        <rect x="30" y="8" width="60" height="24" />
        <rect x="30" y="8" width="60" height="5" className="cm-roof" />
      </g>
      <g className={hl(2)}>
        <rect x="8" y="8" width="22" height="82" />
        <rect x="8" y="8" width="22" height="5" className="cm-roof" />
        <rect x="11" y="2" width="16" height="12" className="cm-nursing" />
      </g>
      <g className={hl(3)}>
        <rect x="90" y="8" width="22" height="82" />
        <rect x="90" y="8" width="22" height="5" className="cm-roof" />
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={34 + i * 9} y="18" width="5" height="6" fill="#2c3e50" />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <rect x="12" y={20 + i * 10} width="6" height="5" fill="#2c3e50" />
          <rect x="102" y={20 + i * 10} width="6" height="5" fill="#2c3e50" />
        </g>
      ))}
      {n && (
        <g transform={`translate(${b === 1 ? 56 : b === 2 ? 15 : 97} ${b === 1 ? 2 : 36})`}>
          <path d="M4 0 C1.5 0 0 2 0 4 C0 7 4 11 4 11 C4 11 8 7 8 4 C8 2 6.5 0 4 0 Z" fill="#f39c12" stroke="#5a3200" />
          <rect x="3" y="3" width="2" height="2" fill="#fff" />
        </g>
      )}
    </svg>
  );
}
