import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' giúp website chạy được ở mọi đường dẫn (Cloudflare Pages, thư mục con...)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 900 },
});
