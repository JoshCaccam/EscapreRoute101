import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Serves /api/feedback during `npm run dev` so the Gemini key stays on the server.
// Put GEMINI_API_KEY=... in a `.env` file (no VITE_ prefix, so it is never bundled).
function geminiDevApi() {
  return {
    name: 'gemini-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/feedback', async (req, res) => {
        const { handleFeedbackRequest } = await server.ssrLoadModule('/server/gemini.js');
        return handleFeedbackRequest(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const k of ['GEMINI_API_KEY', 'GEMINI_MODEL']) if (env[k]) process.env[k] = env[k];
  return {
    plugins: [react(), geminiDevApi()],
    server: { host: true }, // reachable from Android phones on the same Wi-Fi
  };
});
