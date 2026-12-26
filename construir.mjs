// Prepara dist/, lo que se publica. Lo lanza wrangler solo (build.command en wrangler.jsonc): no hay que acordarse de nada.
// Los ficheros de la carpeta se editan a mano como siempre; dist/ no se toca ni se sube a git.
//
// - Cada css, js, fuente, imagen y vídeo que use una página se copia a /a/ (los .mp4 a /v/) con la huella de su contenido
//   en el nombre. Si cambia el contenido cambia el nombre, así que el navegador puede guardarlo un año sin volver a preguntar.
// - El CSS va dentro del HTML: la primera pintada no espera a otra petición.
// - Las direcciones de siempre (/img/..., /promo/...) se copian también, sin huella y revalidando como antes.
// - Si una página apunta a un fichero que no existe, falla y no se publica nada.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url)), DIST = join(RAIZ, 'dist');
// Solo se publican estos tipos; .md, .sql, .jsonc, .mjs y compañía nunca salen.
const PUBLICOS = new Set('.html .css .js .woff2 .webp .avif .jpg .jpeg .png .gif .svg .ico .mp4 .webm .txt .xml .pdf .webmanifest'.split(' '));
const privados = new Set(readFileSync(join(RAIZ, '.assetsignore'), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')));

const ficheros = [], fuera = [];
(function recorrer(dir) {
  for (const e of readdirSync(join(RAIZ, dir), { withFileTypes: true })) {
    const ruta = posix.join(dir, e.name);
    if (e.name.startsWith('.') || privados.has(ruta)) continue;
    if (e.isDirectory()) recorrer(ruta);
    else (PUBLICOS.has(extname(e.name).toLowerCase()) ? ficheros : fuera).push(ruta);
  }
})('');
const existe = new Set(ficheros);

const leer = ruta => readFileSync(join(RAIZ, ruta), 'utf8');
const escribir = (ruta, datos) => { const d = join(DIST, ruta); mkdirSync(dirname(d), { recursive: true }); writeFileSync(d, datos); };

// Cambia cada ruta relativa a un fichero (img/x.webp, ../fonts/y.woff2) por su dirección con huella.
// Las direcciones completas (https://moderniza.es/img/compartir.jpg) no se tocan.
const REF = /(?<=["'`(=,\s])(?:\.{1,2}\/)*(?:img|css|js|fonts)\/[\w./-]*\.[a-z0-9]+(?=["'`)>?#,\s])/gi;
function apuntar(texto, base, quien) {
  return texto.replace(REF, ref => {
    const ruta = posix.normalize(posix.join(base, ref));
    if (!existe.has(ruta)) throw new Error(`${quien} usa «${ref}» y ese fichero no existe`);
    return conHuella(ruta);
  });
}

const hechos = new Map();
function conHuella(ruta) {
  if (hechos.has(ruta)) return hechos.get(ruta);
  const ext = posix.extname(ruta);
  let datos = readFileSync(join(RAIZ, ruta));
  if (ext === '.css') datos = Buffer.from(apuntar(datos.toString(), posix.dirname(ruta), ruta));
  if (ext === '.js') {
    // Las rutas escritas en un script cuentan desde la página, no desde js/
    datos = Buffer.from(apuntar(datos.toString(), '', ruta));
    if (/\bimport\s*[('"{*]|\bfrom\s*['"]\./.test(datos)) throw new Error(`${ruta} importa otro módulo: construir.mjs no sabe ponerle huella`);
  }
  const huella = createHash('sha256').update(datos).digest('hex').slice(0, 10);
  // Los vídeos van aparte porque tienen que pasar por worker.js (trozos 206 para el iPhone)
  const url = `/${ext === '.mp4' ? 'v' : 'a'}/${ruta.slice(0, -ext.length)}.${huella}${ext}`;
  escribir(url, datos); hechos.set(ruta, url);
  return url;
}

const HOJA = /<link rel="stylesheet" href="([^"]+)">/g;
rmSync(DIST, { recursive: true, force: true });
for (const ruta of ficheros) {
  if (!ruta.endsWith('.html')) { mkdirSync(dirname(join(DIST, ruta)), { recursive: true }); cpSync(join(RAIZ, ruta), join(DIST, ruta)); continue; }
  // worker.js cuenta las direcciones que acaban en «/» (run_worker_first): una página suelta se quedaría sin contar
  if (posix.basename(ruta) !== 'index.html') throw new Error(`${ruta}: cada página va en su carpeta, como gracias/index.html`);
  const base = posix.dirname(ruta), hojas = [];
  let html = leer(ruta).replace(HOJA, (_, href) => {
    const css = posix.normalize(posix.join(base, href));
    if (!existe.has(css)) throw new Error(`${ruta} usa «${href}» y ese fichero no existe`);
    return `<style>${hojas.push(apuntar(leer(css), posix.dirname(css), css)) - 1}</style>`;
  });
  html = apuntar(html, base, ruta).replace(/<style>(\d+)<\/style>/g, (_, i) => `<style>\n${hojas[i]}</style>`);
  escribir(ruta, html);
}
escribir('_headers', '/a/*\n  Cache-Control: public, max-age=31536000, immutable\n');
console.log(`dist/: ${ficheros.length} ficheros y ${hechos.size} con huella. No se publican: ${[...privados, ...fuera].join(', ')}`);
