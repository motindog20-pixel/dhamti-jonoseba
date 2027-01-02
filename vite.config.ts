import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import fs from 'fs';
import seoPages from './seo-pages.json';

// প্রতিটি পাতার জন্য আলাদা HTML (নিজস্ব শিরোনাম, বিবরণ, ঠিকানা), যাতে গুগল আলাদা করে দেখাতে পারে
function seoPagesPlugin(): Plugin {
  return {
    name: 'seo-pages',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
      const site = 'https://www.anwarfordhampti.com';
      for (const [name, p] of Object.entries(seoPages)) {
        const set = (html: string, re: RegExp, value: string) => {
          if (!re.test(html)) throw new Error(`seo-pages: ${name}: ${re} not found`);
          return html.replace(re, (_m, a, b) => a + value + b);
        };
        let html = set(home, /(<title>)[^<]*(<\/title>)/, p.title);
        html = set(html, /(<meta name="description" content=")[^"]*(")/, p.description);
        html = set(html, /(<link rel="canonical" href=")[^"]*(")/, site + p.path);
        html = set(html, /(<meta property="og:url" content=")[^"]*(")/, site + p.path);
        html = set(html, /(<meta property="og:title" content=")[^"]*(")/, p.title);
        html = set(html, /(<meta property="og:description" content=")[^"]*(")/, p.description);
        html = set(html, /(<meta name="twitter:title" content=")[^"]*(")/, p.title);
        html = set(html, /(<meta name="twitter:description" content=")[^"]*(")/, p.description);
        html = set(html, /(<h1>)[^<]*(<\/h1>)/, p.heading);
        // পরিচিতি শুধু মূল পাতার লেখা
        html = html.replace(/<!--bio-->[\s\S]*?<!--\/bio-->/, '');
        fs.writeFileSync(path.join(dist, `${name}.html`), html);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), seoPagesPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
