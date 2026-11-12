// LLM-assisted wording of the End Summary Report.
// Calls our own server-side endpoint (never Gemini directly), sends no personal information,
// and falls back to the approved feedback if the API is slow or unavailable (Reliability).
import { DISASTERS, SEVERITIES } from './engine.js';

// The AI role in this version is the Adaptive Drill Coach (src/engine/coach.js). Gemini wording of the
// summary is OFF by default; set VITE_GEMINI_SUMMARY=on in .env to turn it back on.
const USE_GEMINI = import.meta.env.VITE_GEMINI_SUMMARY === 'on';

export async function fetchAiSummary(run, report, { timeoutMs = 12000 } = {}) {
  if (!USE_GEMINI) return { source: 'protocol', text: report.fallbackText };
  const payload = {
    disaster: DISASTERS[run.scenario.disaster].label,
    severity: SEVERITIES[run.scenario.severity].label,
    outcome: run.outcome === 'rescue' ? 'Awaiting rescue (stay-and-signal)' : 'Reached assembly area',
    routeUsed: report.routeUsed,
    decisions: report.decisions.map((d) => ({
      situation: d.situation,
      choice: d.firstChoice,
      grade: d.firstGrade,
      attempts: d.attempts,
      correctAction: d.correctAction,
      approvedFeedback: d.approvedFeedback,
      source: d.source,
    })),
  };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const { text } = await res.json();
    if (!text) throw new Error('empty');
    return { source: 'ai', text };
  } catch {
    return { source: 'fallback', text: report.fallbackText };
  } finally {
    clearTimeout(timer);
  }
}
