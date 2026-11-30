// Dağıtım: node build.mjs
//  dist/enneagram-profil.html  tek dosya, çift tıklayınca internetsiz açılır.
//  docs/                       GitHub Pages yayını: aynı sayfa + ana ekran simgesi ve manifest.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const u = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(u(p), 'utf8');
let html = read('./index.html');
const css = read('./app/app.css');
const js = ['./src/items.js', './src/content.js', './src/engine.js', './app/wheel.js', './app/app.js'].map(read).join('\n;\n');

const guard = (s) => s.replace(/<\/script/gi, '<\/script');
html = html.replace('<link rel="stylesheet" href="app/app.css">', () => `<style>\n${css}\n</style>`);
html = html.replace(/<script src="[^"]+"><\/script>\n?/g, '');
html = html.replace('</body>', () => `<script>\n${guard(js)}\n</script>\n</body>`);
html = html.replace("script-src 'self' 'unsafe-inline'", "script-src 'unsafe-inline'").replace("style-src 'self' 'unsafe-inline'", "style-src 'unsafe-inline'").replace("img-src 'self' data:", 'img-src data:');

if (/<script src=|<link rel="stylesheet"/.test(html)) throw new Error('Harici kaynak kaldı');
const links = html.replace(/<!--[\s\S]*?-->/g, '').match(/https?:\/\/[^\s"'<)]+/g) || [];
const odd = links.filter((l) => !/^http:\/\/www\.w3\.org\/|^https:\/\/github\.com\/onurguntepe\/enneagram$|^https:\/\/www\.linkedin\.com\/in\/erdem-onur-guntepe$/.test(l));
if (odd.length) console.warn('Uyarı: beklenmeyen adres: ' + odd.join(', '));

mkdirSync(u('./dist/'), { recursive: true });
writeFileSync(u('./dist/enneagram-profil.html'), html);
console.log('dist/enneagram-profil.html yazıldı (' + Math.round(html.length / 1024) + ' KB)');

// Pages sürümü: yalnız manifest ve simge bağlantıları eklenir; ağ isteği politikası aynı kalır (connect-src 'none').
let pages = html
  .replace("img-src data:", "img-src 'self' data:; manifest-src 'self'")
  .replace('</title>', '</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="theme-color" content="#ec2226">\n<meta name="apple-mobile-web-app-title" content="Enneagram">');
if (!pages.includes("manifest-src 'self'") || !pages.includes('rel="manifest"')) throw new Error('Pages ekleri uygulanamadı');
mkdirSync(u('./docs/'), { recursive: true });
writeFileSync(u('./docs/index.html'), pages);
for (const f of ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) copyFileSync(u('./pages/' + f), u('./docs/' + f));
writeFileSync(u('./docs/.nojekyll'), '');
console.log('docs/ yazıldı (GitHub Pages)');
