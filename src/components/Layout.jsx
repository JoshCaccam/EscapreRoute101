// Menu screens follow the team's mockups: a portrait 375x812 stage with the pixel-art
// Laguna College background (title included in the art), and panels placed on top.
// On wide screens the stage is centered with a blurred copy of the art behind it.
export const BG = '/ui/home.png';

export function MenuFrame({ children, className = '' }) {
  return (
    <div className="mwrap">
      <div className="mwrap-blur" style={{ backgroundImage: `url(${BG})` }} aria-hidden="true" />
      <div className={`mstage ${className}`}>
        <img className="mstage-bg" src={BG} alt="Escape Route 101 — Laguna College" />
        {/* The artwork has the Home buttons baked in; other screens cover them with ground texture. */}
        {!className.includes('is-home') && <div className="mstage-patch" style={{ backgroundImage: `url(${BG})` }} aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}

// Text-only title for screens that need it read aloud; the visual title lives in the artwork.
export const SrTitle = ({ children }) => <h1 className="sr-only">{children}</h1>;
