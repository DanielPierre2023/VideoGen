// Copy the built index.html to each page's own folder (and 404.html) so every address works as a static file.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
const pages = ['home', 'create-v4/draft', 'create-v4', 'brand', 'settings', 'apps', 'avatar', 'projects', 'login'];
for (const p of pages) {
  mkdirSync(`dist/${p}`, { recursive: true });
  copyFileSync('dist/index.html', `dist/${p}/index.html`);
}
copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
console.log(`pages: ${pages.length} copies of index.html written, plus 404.html`);
