import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// HTTPS in dev is required: browsers only allow microphone access on secure origins,
// and the phone reaches the dev server through the local network IP.
export default defineConfig({
  base: './',
  plugins: [basicSsl()],
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
});
