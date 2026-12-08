// Genera www/ a partir de web-src/: pantallas + motor dc-lite + morphdom + logo.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'web-src');
const www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'assets'), { recursive: true });

const morph = fs.readFileSync(path.join(root, 'node_modules/morphdom/dist/morphdom-umd.min.js'), 'utf8');
const lite = fs.readFileSync(path.join(src, 'dc-lite.js'), 'utf8');
fs.writeFileSync(path.join(www, 'support.js'), morph + '\n;window.morphdom=window.morphdom||morphdom;\n' + lite);
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });
const nm = path.join(root, 'node_modules');
let faces = '';
for (const w of [600, 700, 800]) {
  fs.copyFileSync(path.join(nm, `@fontsource/baloo-2/files/baloo-2-latin-${w}-normal.woff2`), path.join(www, `fonts/baloo-${w}.woff2`));
  faces += `@font-face{font-family:'Baloo 2';font-weight:${w};font-display:swap;src:url(fonts/baloo-${w}.woff2) format('woff2')}\n`;
}
for (const sub of ['latin', 'latin-ext']) {
  fs.copyFileSync(path.join(nm, `@fontsource-variable/nunito/files/nunito-${sub}-wght-normal.woff2`), path.join(www, `fonts/nunito-${sub}.woff2`));
  faces += `@font-face{font-family:'Nunito';font-weight:200 1000;font-display:swap;src:url(fonts/nunito-${sub}.woff2) format('woff2')}\n`;
}
fs.writeFileSync(path.join(www, 'fonts.css'), faces);
fs.copyFileSync(path.join(src, 'logo.png'), path.join(www, 'assets/logo.png'));

for (const f of fs.readdirSync(path.join(src, 'screens'))) {
  let h = fs.readFileSync(path.join(src, 'screens', f), 'utf8');
  h = h.replace(/\/_blob\/[0-9a-f]+/g, 'assets/logo.png');
  h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<link rel="stylesheet" href="fonts.css">');
  fs.writeFileSync(path.join(www, f), h);
}

fs.writeFileSync(path.join(www, 'index.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Pastify</title><style>html,body{margin:0;background:#0D1936}</style>
<script>
var go = 'Bienvenida.dc.html';
try { var p = JSON.parse(localStorage.getItem('mr_profile') || '{}'); if (p && (p.nombre || p.iglesia)) go = 'Inicio.dc.html'; } catch (e) {}
location.replace(go);
</script></head><body></body></html>`);
console.log('www listo:', fs.readdirSync(www).length, 'archivos');
