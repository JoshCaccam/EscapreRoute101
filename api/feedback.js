// Serverless endpoint (Vercel / Netlify-style). Set GEMINI_API_KEY in the host's environment settings.
import { handleFeedbackRequest } from '../server/gemini.js';

export default function handler(req, res) {
  return handleFeedbackRequest(req, res);
}
