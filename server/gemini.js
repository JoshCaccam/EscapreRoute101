// Server-side only. The Gemini API key is read from the environment and is
// never sent to the browser (Chapter III: "called through a secure server-side function").
//
// Order of authority: protocol -> rule-based engine -> approved feedback -> Gemini (wording only).
// Gemini receives the already-evaluated decision log and the approved feedback text.
// It never receives names or personal information, and it does not decide correctness.

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const INSTRUCTIONS = `You write the End Summary Report for "Escape Route 101", a disaster preparedness
simulation for Laguna College students (JHS, SHS, College).

Rules you must follow:
- The decision log was already evaluated by a rule-based engine using official protocols
  (PHIVOLCS, BFP, CDRRMO San Pablo City, Laguna College / Dr. Beda). Treat every "grade" as final.
- Only restate the approved feedback and protocol actions you are given. Do not add new safety
  advice, new steps, or new protocols. If something is not in the input, do not mention it.
- Never contradict the protocol text.
- Call the result "simulated response performance", never "game performance".
- Plain, encouraging language for a high-school reader. 120-180 words.
- Structure: 1 short paragraph recap, then "What you did well:" with up to 3 bullets,
  then "Areas for improvement:" with up to 3 bullets (or one bullet saying none if all aligned).
- No headings other than those two labels. No markdown bold.`;

export async function generateSummary(payload) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set');

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(sanitize(payload)) }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini responded ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim();
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

// Whitelist the fields that may leave the server. Anything else (e.g. a participant code) is dropped.
function sanitize(p) {
  return {
    disaster: String(p.disaster || ''),
    severity: String(p.severity || ''),
    outcome: String(p.outcome || ''),
    routeUsed: String(p.routeUsed || ''),
    decisions: (p.decisions || []).slice(0, 30).map((d) => ({
      situation: String(d.situation || ''),
      choice: String(d.choice || ''),
      grade: String(d.grade || ''),
      attempts: Number(d.attempts || 1),
      correctAction: String(d.correctAction || ''),
      approvedFeedback: String(d.approvedFeedback || ''),
      source: String(d.source || ''),
    })),
  };
}

// Plain Node (req, res) handler, used by the Vite dev server and by Vercel-style hosting.
export async function handleFeedbackRequest(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end();
  }
  try {
    const body = await readJson(req);
    const text = await generateSummary(body);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ text }));
  } catch (err) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message }));
  }
}

function readJson(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 100_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch (e) {
        reject(e);
      }
    });
  });
}
