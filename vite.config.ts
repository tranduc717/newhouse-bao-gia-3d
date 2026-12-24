import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { publicNorm, publicProject } from './scripts/public-data.mjs';

/** Bỏ ghi chú nội bộ khỏi 2 file dữ liệu trước khi đóng gói (chạy trước bộ đọc JSON của Vite) */
const publicData = {
  name: 'newhouse-public-data', enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (id.endsWith('/src/data/project.json')) return { code: JSON.stringify(publicProject(JSON.parse(code))), map: null };
    if (id.endsWith('/src/data/d3_du_toan_dinh_muc.json')) return { code: JSON.stringify(publicNorm(JSON.parse(code))), map: null };
  },
};

export default defineConfig({
  base: './',
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  plugins: [publicData, react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200 },
});
