// Pixel-style icons drawn on a 16x16 grid so they stay crisp at any size.
const Svg = ({ children, size = 24, title, ...rest }) => (
  <svg
    viewBox="0 0 16 16"
    width={size}
    height={size}
    shapeRendering="crispEdges"
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
    {...rest}
  >
    {title && <title>{title}</title>}
    {children}
  </svg>
);

const ROT = { forward: 0, right: 90, backward: 180, left: 270 };

export function Arrow({ dir = 'forward', size, color = 'currentColor', outline = '#fff' }) {
  return (
    <Svg size={size}>
      <g transform={`rotate(${ROT[dir]} 8 8)`}>
        <path d="M8 1 L15 8 L11 8 L11 15 L5 15 L5 8 L1 8 Z" fill={outline} />
        <path d="M8 3 L13 8 L10 8 L10 14 L6 14 L6 8 L3 8 Z" fill={color} />
      </g>
    </Svg>
  );
}

export const MapIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M1 3 L5 1 L11 3 L15 1 L15 13 L11 15 L5 13 L1 15 Z" fill="#fff" />
    <path d="M2 4 L5 2.5 L5 12.5 L2 14 Z M6 2.6 L10 4 L10 13.4 L6 12 Z M11 4 L14 2.5 L14 12.5 L11 14 Z" fill="#111" />
  </Svg>
);

export const Pin = ({ size, color = '#f39c12' }) => (
  <Svg size={size}>
    <path d="M8 0 C4 0 2 3 2 6 C2 10 8 16 8 16 C8 16 14 10 14 6 C14 3 12 0 8 0 Z" fill={color} />
    <rect x="6" y="4" width="4" height="4" fill="#fff" />
  </Svg>
);

export const Bang = ({ size }) => (
  <Svg size={size}>
    <rect x="5" y="0" width="6" height="11" fill="#fff" />
    <rect x="5" y="12" width="6" height="4" fill="#fff" />
    <rect x="6" y="1" width="4" height="9" fill="#111" />
    <rect x="6" y="13" width="4" height="2" fill="#111" />
  </Svg>
);

export const Bubble = ({ size }) => (
  <Svg size={size}>
    <path d="M2 1 H14 V2 H15 V10 H14 V11 H7 L3 15 V11 H2 V10 H1 V2 H2 Z" fill="#fff" />
    <path d="M3 2 H13 V3 H14 V9 H13 V10 H6 L4 12 V10 H3 V9 H2 V3 H3 Z" fill="#111" />
    <rect x="4" y="5" width="2" height="2" fill="#fff" />
    <rect x="7" y="5" width="2" height="2" fill="#fff" />
    <rect x="10" y="5" width="2" height="2" fill="#fff" />
  </Svg>
);

export const Quake = ({ size }) => (
  <Svg size={size}>
    <path d="M0 9 H3 L5 4 L7 13 L9 2 L11 11 L12 8 H16 V10 H13 L11 15 L9 7 L7 16 L5 8 L4 11 H0 Z" fill="currentColor" />
  </Svg>
);

export const Flame = ({ size }) => (
  <Svg size={size}>
    <path d="M8 0 L10 4 L12 3 L13 8 L14 11 L12 15 H4 L2 11 L3 7 L5 8 L6 3 Z" fill="#e0392b" />
    <path d="M8 6 L10 9 L11 12 L9 15 H7 L5 12 L6 9 Z" fill="#f6c744" />
  </Svg>
);

export const Check = ({ size }) => (
  <Svg size={size}>
    <path d="M2 8 L4 6 L7 9 L12 3 L14 5 L7 12 Z" fill="currentColor" />
  </Svg>
);

export const Cross = ({ size }) => (
  <Svg size={size}>
    <path d="M3 1 L8 6 L13 1 L15 3 L10 8 L15 13 L13 15 L8 10 L3 15 L1 13 L6 8 L1 3 Z" fill="currentColor" />
  </Svg>
);

export const Half = ({ size }) => (
  <Svg size={size}>
    <rect x="2" y="7" width="12" height="3" fill="currentColor" />
  </Svg>
);

export const Lock = ({ size }) => (
  <Svg size={size}>
    <path d="M4 7 V4 H5 V3 H6 V2 H10 V3 H11 V4 H12 V7 H10 V4 H6 V7 Z" fill="currentColor" />
    <rect x="2" y="7" width="12" height="9" fill="currentColor" />
    <rect x="7" y="10" width="2" height="3" fill="#000" opacity=".5" />
  </Svg>
);

export const Trophy = ({ size }) => (
  <Svg size={size}>
    <path d="M3 1 H13 V3 H16 V7 H13 V8 H12 V9 H10 V12 H12 V15 H4 V12 H6 V9 H4 V8 H3 V7 H0 V3 H3 Z M1 4 V6 H3 V4 Z M13 4 V6 H15 V4 Z" fill="currentColor" />
  </Svg>
);

export const Star = ({ size, on = true }) => (
  <Svg size={size}>
    <path
      d="M7 0 H9 V4 H10 V5 H15 V7 H14 V8 H13 V9 H12 V11 H13 V15 H11 V14 H10 V13 H6 V14 H5 V15 H3 V11 H4 V9 H3 V8 H2 V7 H1 V5 H6 V4 H7 Z"
      fill={on ? '#f6c744' : '#4a4a4a'}
      stroke={on ? '#7a5200' : '#222'}
      strokeWidth=".6"
    />
  </Svg>
);

export const Bolt = ({ size }) => (
  <Svg size={size}>
    <path d="M9 0 H12 L9 6 H13 L5 16 L7 9 H3 Z" fill="#f6c744" stroke="#7a5200" strokeWidth=".6" />
  </Svg>
);

export const Help =({ size }) => (
  <Svg size={size}>
    <path d="M4 2 H12 V3 H13 V8 H12 V9 H9 V11 H7 V8 H8 V7 H11 V4 H5 V6 H3 V3 H4 Z" fill="currentColor" />
    <rect x="7" y="13" width="2" height="2" fill="currentColor" />
  </Svg>
);

export const Pause = ({ size }) => (
  <Svg size={size}>
    <rect x="3" y="2" width="4" height="12" fill="currentColor" />
    <rect x="9" y="2" width="4" height="12" fill="currentColor" />
  </Svg>
);

export const GRADE_UI = {
  best: { label: 'Protocol-aligned', short: 'Correct', Icon: Check, cls: 'g-best' },
  acceptable: { label: 'Safe, but not the best answer', short: 'Not the best', Icon: Half, cls: 'g-ok' },
  wrong: { label: 'Not safe. Try again', short: 'Wrong', Icon: Cross, cls: 'g-wrong' },
};
