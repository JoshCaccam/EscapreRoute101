// Movement arrow in the team's style: brown round button with a cream arrow.
// Orange = answer the question first, maroon = blocked / not an exit.
// Placed at the same spot as the arrow painted in the scene image, so it covers it exactly.
const ROT = { forward: 0, right: 90, backward: 180, left: 270 };
const GLYPH = { open: '#fffdd0', locked: '#ff8a1e', blocked: '#8b1414' };

export default function MoveArrow({ dir, at, state, label, caption, onClick }) {
  const [x, y] = at;
  return (
    <button
      className={`mv mv-${state}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id={`mvg-${dir}`} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#b8735f" />
            <stop offset=".55" stopColor="#7a4033" />
            <stop offset="1" stopColor="#3f221c" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="31" fill={`url(#mvg-${dir})`} />
        <g transform={`rotate(${ROT[dir]} 32 32)`} fill={GLYPH[state]}>
          <path d="M32 9 L51 30 L41 30 L41 52 L23 52 L23 30 L13 30 Z" />
        </g>
      </svg>
      {caption && <span className="mv-cap">{caption}</span>}
    </button>
  );
}
