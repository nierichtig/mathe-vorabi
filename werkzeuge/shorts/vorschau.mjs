// Packt den Vorschau-Player mit allen (oder ausgewählten) Shorts in eine einzige HTML-Datei.
// KaTeX und die Schrift Outfit werden eingebettet, die MP3s als data:-URL.
//
//   node werkzeuge/shorts/vorschau.mjs <ziel.html> [id ...] --libs <node_modules mit katex und @fontsource/outfit>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(hier, '../..');
const args = process.argv.slice(2);
const li = args.indexOf('--libs');
const libs = li >= 0 ? path.resolve(args[li + 1]) : path.join(hier, 'node_modules');
const rest = args.filter((a, k) => k !== li && k !== li + 1);
const ziel = path.resolve(rest[0]);
let ids = rest.slice(1);
if (!ids.length) {
  globalThis.window = {};
  (0, eval)(fs.readFileSync(path.join(repo, 'js/shorts-daten.js'), 'utf8'));
  ids = window.SHORTS.map(s => s.id);
}
const b64 = (p, typ) => `data:${typ};base64,${fs.readFileSync(p).toString('base64')}`;
function cssMitFonts(cssPfad) {
  const ordner = path.dirname(cssPfad);
  return fs.readFileSync(cssPfad, 'utf8')
    .replace(/,\s*url\([^)]*\.(woff|ttf)\)\s*format\("(woff|truetype)"\)/g, '')
    .replace(/url\(([^)]+\.woff2)\)/g, (_, f) => `url(${b64(path.join(ordner, f.replace(/["']/g, '')), 'font/woff2')})`);
}
const skripte = ids.map(id => {
  const s = JSON.parse(fs.readFileSync(path.join(repo, 'shorts', id + '.json'), 'utf8'));
  s.tonUrl = b64(path.join(repo, 'shorts', s.ton), 'audio/mpeg');
  return s;
});
const ohneSkriptEnde = s => s.replace(/<\/script/gi, '<\\/script');
let html = fs.readFileSync(path.join(hier, 'player.html'), 'utf8');
html = html.replace(/<!-- cdn:start -->[\s\S]*?<!-- cdn:end -->/, () => [
  `<style>${cssMitFonts(path.join(libs, 'katex/dist/katex.min.css'))}</style>`,
  `<style>${[400, 500, 600].map(w => cssMitFonts(path.join(libs, `@fontsource/outfit/latin-${w}.css`))).join('\n')}</style>`,
  `<script>${ohneSkriptEnde(fs.readFileSync(path.join(libs, 'katex/dist/katex.min.js'), 'utf8'))}</script>`,
  `<style>${fs.readFileSync(path.join(repo, 'css/shorts.css'), 'utf8')}</style>`,
  `<script>${ohneSkriptEnde(fs.readFileSync(path.join(repo, 'js/shorts-player.js'), 'utf8'))}</script>`
].join('\n'));
html = html.replace('<!-- daten -->', () => `<script type="application/json" id="short-daten">${JSON.stringify(skripte).replace(/</g, '\\u003c')}</script>`);
fs.writeFileSync(ziel, html);
console.log(`${ziel} (${skripte.length} Shorts, ${(html.length / 1e6).toFixed(1)} MB)`);
