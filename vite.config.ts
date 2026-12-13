import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handle } from './server/tmdb';

/** Serves /api/tmdb locally, for both `vite` and `vite preview`, using the same code as production. */
function tmdbApi(token: string | undefined): Plugin {
  const middleware: Connect.NextHandleFunction = async (req, res, next) => {
    if (!req.url?.startsWith('/api/tmdb')) return next();
    const r = await handle(new Request(new URL(req.url, 'http://localhost')), token);
    res.statusCode = r.status;
    r.headers.forEach((v, k) => res.setHeader(k, v));
    res.end(await r.text());
  };
  return {
    name: 'tmdb-api',
    configureServer: (s) => void s.middlewares.use(middleware),
    configurePreviewServer: (s) => void s.middlewares.use(middleware),
  };
}

export default defineConfig(({ mode }) => {
  // No VITE_ prefix on purpose: Vite would inline such a variable into the public bundle.
  const env = loadEnv(mode, process.cwd(), 'TMDB_');
  return {
    // GitHub Pages serves the site from /<repository>/
    base: process.env.BASE_PATH || '/',
    plugins: [react(), tailwindcss(), tmdbApi(env.TMDB_API_TOKEN || process.env.TMDB_API_TOKEN)],
    build: {
      target: 'es2022',
      rolldownOptions: {
        output: {
          // Content changes often and libraries rarely do, so they are cached separately.
          codeSplitting: { groups: [
            { name: 'content', test: /src\/data\// },
            { name: 'react', test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\// },
            { name: 'motion', test: /node_modules\/(motion|framer-motion|motion-dom|motion-utils)\// },
          ] },
        },
      },
    },
  };
});
