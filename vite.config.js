import { defineConfig } from 'vite';

// In development the Go API runs on :8080; Vite forwards /api calls to it.
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': { target: process.env.VITE_API_TARGET || 'http://localhost:8080', changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
});
