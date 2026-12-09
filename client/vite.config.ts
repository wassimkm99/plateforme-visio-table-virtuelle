import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,         // accessible depuis les autres machines du réseau
    allowedHosts: true, // autorise l'accès via un tunnel (cloudflared, ngrok…)
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
