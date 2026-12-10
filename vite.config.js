import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// The landing page (/), the account pages and the studio itself (/app).
const pages = {
  index: 'index.html', login: 'login.html', signup: 'signup.html', forgot: 'forgot.html',
  reset: 'reset.html', verify: 'verify.html', app: 'app.html', home: 'home.html', welcome: 'welcome.html', share: 'share.html', join: 'join.html', render: 'render.html',
  terms: 'terms.html', privacy: 'privacy.html',
};

// Serve /login, /app etc. without ".html" in dev and preview, like Vercel (cleanUrls) and the Go server do,
// and a shared document's /d/<token> with the share page.
const cleanUrls = () => {
  const rewrite = (req, _res, next) => {
    const [path, query] = req.url.split('?');
    if (path.startsWith('/d/')) req.url = '/share.html';
    else if (Object.keys(pages).includes(path.slice(1)) && path !== '/index') req.url = path + '.html' + (query ? '?' + query : '');
    next();
  };
  return {
    name: 'clean-urls',
    configureServer(server) { server.middlewares.use(rewrite); },
    configurePreviewServer(server) { server.middlewares.use(rewrite); },
  };
};

// In development the Go API runs on :8080; Vite forwards /api calls to it.
const proxy = { '/api': { target: process.env.VITE_API_TARGET || 'http://localhost:8080', changeOrigin: true } };

export default defineConfig({
  plugins: [cleanUrls()],
  server: { port: 5173, proxy },
  preview: { proxy },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, f]) => [k, resolve(import.meta.dirname, f)])),
    },
  },
});
