import { useState } from 'react';
import Home from './screens/Home.jsx';
import Guideline from './screens/Guideline.jsx';
import Setup from './screens/Setup.jsx';
import Prep from './screens/Prep.jsx';
import Game from './screens/Game.jsx';
import Finish from './screens/Finish.jsx';
import Summary from './screens/Summary.jsx';
import Achievements from './screens/Achievements.jsx';
import Coach from './screens/Coach.jsx';
import { buildReport } from './engine/engine.js';
import { recommend } from './engine/coach.js';
import { demoRun } from './devDemo.js';
import { unlockAudio } from './engine/sfx.js';
import { earnedFor, unlockAchievements, saveAttempt } from './engine/storage.js';

const SCREENS = ['setup', 'guide', 'prep', 'game', 'ach', 'finish', 'summary', 'coach'];

export default function App() {
  // Dev only: open a screen directly, e.g. http://localhost:5173/#game
  const [screen, setScreen] = useState(() =>
    import.meta.env.DEV && SCREENS.includes(location.hash.slice(1).split('-')[0]) ? location.hash.slice(1).split('-')[0] : 'home'
  );
  const [from, setFrom] = useState('home');
  const [settings, setSettings] = useState(() => {
    const s = { disaster: 'earthquake', severity: 'minor', spawn: 'random', participant: '', fromCoach: false };
    // Dev only: e.g. #game-map-fire-extreme-r:126
    if (import.meta.env.DEV) {
      const parts = decodeURIComponent(location.hash.slice(1)).split('-');
      const at = parts.findIndex((p) => p.includes(':'));
      if (at >= 0) s.spawn = parts.slice(at).join('-');
      for (const part of at >= 0 ? parts.slice(0, at) : parts) {
        if (['fire', 'earthquake'].includes(part)) s.disaster = part;
        if (['minor', 'severe', 'extreme'].includes(part)) s.severity = part;
      }
    }
    return s;
  });
  const [prepLog, setPrepLog] = useState([]);
  const [demo] = useState(() => (import.meta.env.DEV && /^#(finish|summary)/.test(location.hash) ? demoRun() : null));
  const [run, setRun] = useState(demo?.run ?? null);
  const [report, setReport] = useState(demo?.report ?? null);
  const [fresh, setFresh] = useState([]);

  const go = (s) => {
    unlockAudio(); // every navigation is a tap, which lets the browser start sound
    setFrom(screen);
    setScreen(s);
    window.scrollTo(0, 0);
  };

  const finishRun = (r) => {
    const rep = buildReport(r);
    saveAttempt(r, rep);
    setFresh(unlockAchievements(earnedFor(r, rep)));
    setRun(r);
    setReport(rep);
    go('finish');
  };

  // Start the drill the AI Drill Coach recommends.
  const playCoach = () => {
    const rec = recommend(settings.participant);
    setSettings((s) => ({ ...s, disaster: rec.disaster, severity: rec.severity, spawn: rec.spawn, fromCoach: true }));
    go('prep');
  };

  return (
    <div className={`app screen-${screen}`}>
      {screen === 'home' && <Home onPlay={() => go('setup')} onGuide={() => go('guide')} onAch={() => go('ach')} onCoach={() => go('coach')} />}
      {screen === 'guide' && <Guideline onBack={() => go(from === 'setup' ? 'setup' : 'home')} />}
      {screen === 'coach' && (
        <Coach
          participant={settings.participant}
          onParticipant={(p) => setSettings((s) => ({ ...s, participant: p }))}
          onPlay={playCoach}
          onBack={() => go('home')}
        />
      )}
      {screen === 'setup' && (
        <Setup
          value={settings}
          onChange={(v) => setSettings({ ...v, fromCoach: false })}
          onCoach={playCoach}
          onBack={() => go('home')}
          onGuide={() => go('guide')}
          onStart={() => go('prep')}
        />
      )}
      {screen === 'prep' && (
        <Prep
          settings={settings}
          onStart={(log) => {
            setPrepLog(log);
            go('game');
          }}
          onSkip={() => {
            setPrepLog([]);
            go('game');
          }}
        />
      )}
      {screen === 'game' && <Game settings={settings} initialLog={prepLog} onQuit={() => go('home')} onFinish={finishRun} />}
      {screen === 'finish' && (
        <Finish
          run={run}
          report={report}
          fresh={fresh}
          participant={settings.participant}
          onSummary={() => go('summary')}
          onAch={() => go('ach')}
          onAgain={() => go('prep')}
          onCoach={playCoach}
          onHome={() => go('home')}
        />
      )}
      {screen === 'summary' && <Summary run={run} report={report} onHome={() => go('home')} onBack={() => go('finish')} />}
      {screen === 'ach' && <Achievements fresh={fresh} onBack={() => go(from === 'finish' ? 'finish' : 'home')} />}
    </div>
  );
}
