import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // host: true → bisa dibuka dari HP di jaringan Wi-Fi yang sama saat `npm run dev`
  server: { host: true },
});