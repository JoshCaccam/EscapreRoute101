# Escape Route 101

Web-based First-Person View disaster preparedness simulation for the Laguna College Main Building (JHS, SHS, College).

## Run

```
npm install
npm run dev        # http://localhost:5173  (also on your Wi-Fi IP for Android testing)
```

Optional AI wording: copy `.env.example` to `.env` and set `GEMINI_API_KEY`. Without a key the
End Summary Report shows the approved feedback (the Reliability fallback in Chapter III).

## Where things are

| What | File |
| --- | --- |
| Emergency Protocol Matrix (Table 1) and approved feedback | `src/data/protocols.json` |
| Questions, actions, severity rules | `src/data/scenarios.json` |
| Campus rooms per building/floor (edit here) | `scripts/generate-campus.mjs` → run `node scripts/generate-campus.mjs` |
| Photo route (Library → Quadrangle): images, arrow positions, exits | `src/data/photos.json` + `public/scenes/` |
| Find the arrows painted in a new image | `node scripts/find-arrows.mjs public/scenes/new.png` |
| Sound effects + vibration (generated, no audio files) | `src/engine/sfx.js` |
| Generated node map + pre-mapped routes | `src/data/campus.json` |
| Menu artwork (from the team mockups) | `public/ui/home.png` |
| Dynamic hazards (fire spreads, aftershocks) | `src/engine/hazards.js`, rules in `scenarios.json` → `dynamic` |
| Crowds, debris, flames, embers, smoke layer | `src/components/HazardFX.jsx` |
| Before-disaster mini-games (Go-Bag, Spot the Hazards) | `src/screens/Prep.jsx` |
| AI Adaptive Drill Coach (Bayesian Knowledge Tracing) | `src/engine/coach.js`, `src/screens/Coach.jsx` |
| Rule-based decision-evaluation engine | `src/engine/engine.js` |
| Gemini call (server-side only, key never in browser) | `server/gemini.js`, `api/feedback.js` |

Order of authority: protocol → rule-based engine → approved feedback. The AI component is the Adaptive Drill Coach; Gemini wording of the summary is off by default (VITE_GEMINI_SUMMARY=on to enable).

Run flow: Setup → Before stage (mini-game) → Simulation (dynamic hazards) → After stage at the assembly area → Finish → Summary.

To use your own pixel art for a scene, put images in `public/scenes/` and add `"image": "/scenes/room121.png"` to that node.

Stairwell positions are placeholders. Confirm them with Dr. Beda and the on-site observation, then update the generator.

Dev shortcuts (only in `npm run dev`): `#setup`, `#setup-pick`, `#guide`, `#game-fire-extreme-r:126`, `#game-map-earthquake-severe-r:323`, `#finish`, `#summary`, `#prep-earthquake`, `#prep-fire`, `#coach`.
