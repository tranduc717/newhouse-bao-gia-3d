import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import { publicNorm, publicProject } from './scripts/public-data.mjs';

/** Bỏ ghi chú nội bộ khỏi 2 file dữ liệu trước khi đóng gói (chạy trước bộ đọc JSON của Vite) */
const publicData = {
  name: 'newhouse-public-data', enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (id.endsWith('/src/data/project.json')) return { code: JSON.stringify(publicProject(JSON.parse(code))), map: null };
    if (id.endsWith('/src/data/d3_du_toan_dinh_muc.json')) return { code: JSON.stringify(publicNorm(JSON.parse(code))), map: null };
  },
};

/** Địa chỉ web một chỗ: project.json → settings.site.url. Có tên miền thì chỉ sửa dòng đó (index.html, robots.txt, sitemap.xml tự theo) */
const src = JSON.parse(fs.readFileSync(new URL('./src/data/project.json', import.meta.url), 'utf8'));
const site = src.settings.site as { url: string; indexable: boolean };
const hero = src.gallery.items.find((i: { id: string }) => i.id === src.overview.heroImage) as { id: string; widths: number[] };
const sitePlugin = {
  name: 'newhouse-site',
  transformIndexHtml: (html: string) => html.replaceAll('%SITE_URL%', site.url)
    // mở thẳng Tổng quan thì tải ảnh bìa ngay, không chờ mã web (trang khác bỏ qua)
    .replace('</head>', `  <script>if(location.hash.length<2){var l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.imageSrcset='${hero.widths.map(w => `./${src.gallery.dir}${hero.id}-${w}.webp ${w}w`).join(', ')}';l.imageSizes='(min-width: 1024px) 600px, 100vw';document.head.appendChild(l)}</script>\n  </head>`),
  writeBundle(o: { dir?: string }) {
    const out = (f: string, s: string) => fs.writeFileSync(`${o.dir}/${f}`, s);
    out('robots.txt', site.indexable ? `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
    // Web dùng địa chỉ dạng #trang nên máy tìm kiếm chỉ có 1 trang
    if (site.indexable) out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site.url}/</loc><lastmod>${src.meta.updatedAt}</lastmod></url>\n</urlset>\n`);
  },
};

export default defineConfig({
  base: './',
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  plugins: [publicData, sitePlugin, react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
    // tách thư viện và dữ liệu: tải song song, đổi số liệu không phải tải lại thư viện
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
      { name: 'data', test: /src[\\/]data[\\/].*\.json$/ },
    ] } } },
  },
});
