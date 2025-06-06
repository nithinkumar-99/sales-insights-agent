import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    headers: {
      'Content-Security-Policy': [
        "default-src 'self';",
        "connect-src 'self' http://localhost:4000 http://localhost:5173;",
        "script-src 'self' 'unsafe-eval' 'unsafe-inline';",
        "style-src 'self' 'unsafe-inline';",
        "img-src 'self' data:;",
        "font-src 'self' data:;",
      ].join(' ')
    }
  }
});
