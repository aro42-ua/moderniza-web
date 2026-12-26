// Contador sin cookies de moderniza.es (20 dic 2026).
// Apunta en D1 cada visita a la portada (origen ?o=, país, móvil/escritorio, si parece bot)
// y cada clic en un botón de WhatsApp. No guarda IP, cookies ni ningún dato personal.
// La web se ve exactamente igual: el script que se inyecta no pinta nada.

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|preview|curl|wget|python|go-http|java\/|headless|scan|monitor|lighthouse|httpclient|axios|node-fetch/i;

const BEACON = `<script>(function(){var o=(new URLSearchParams(location.search).get('o')||'').toLowerCase().slice(0,20);document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.js-wa');if(!a)return;try{navigator.sendBeacon('/t','wa|'+o)}catch(_){}},true);})();</script>`;

function datos(request) {
  const ua = request.headers.get('user-agent') || '';
  const cf = request.cf || {};
  let ref = '';
  try { ref = new URL(request.headers.get('referer') || '').hostname; } catch (_) {}
  return {
    pais: cf.country || '',
    movil: /Mobi|Android|iPhone|iPad/i.test(ua) ? 1 : 0,
    bot: (!ua || BOT.test(ua) || !request.headers.get('accept-language')) ? 1 : 0,
    ref: ref.slice(0, 80),
  };
}

async function apuntar(env, tipo, origen, ruta, d) {
  await env.DB.prepare(
    'INSERT INTO eventos (tipo, origen, referer, pais, movil, bot, ruta) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(tipo, origen, d.ref, d.pais, d.movil, d.bot, ruta).run();
}

// construir.mjs publica los ficheros con la huella de su contenido en el nombre, en /a/ y /v/. Los que existen se guardan un año.
// Quien tenga la página abierta desde antes de una publicación aún pide nombres viejos: se le da la versión actual, sin guardarla.
const HUELLA = /^\/[av]\/(.+?)(\.[0-9a-f]{10})?(\.\w+)$/;

async function asset(request, env, url) {
  const res = await env.ASSETS.fetch(request), nombre = HUELLA.exec(url.pathname);
  if (!nombre) return res;
  if (res.status === 404) return env.ASSETS.fetch(new Request(new URL(`/${nombre[1]}${nombre[3]}`, url), request));
  const cabeceras = new Headers(res.headers);
  cabeceras.set('cache-control', 'public, max-age=31536000, immutable');
  return new Response(res.body, { status: res.status, headers: cabeceras });
}

// Safari (iPhone) solo reproduce vídeo si el servidor responde por trozos (206) y los assets
// de Workers devuelven siempre el fichero entero: aquí se corta el trozo pedido.
// https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests
async function servirVideo(request, env, url) {
  const res = await asset(request, env, url);
  if (res.status !== 200) return res;
  const cabeceras = new Headers(res.headers);
  cabeceras.set('accept-ranges', 'bytes');
  const pedido = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
  if (request.method !== 'GET' || !pedido || (!pedido[1] && !pedido[2])) return new Response(res.body, { status: 200, headers: cabeceras });

  const datos = await res.arrayBuffer(), total = datos.byteLength;
  // «bytes=-500» son los últimos 500; «bytes=500-» va hasta el final
  const inicio = pedido[1] ? Number(pedido[1]) : Math.max(0, total - Number(pedido[2]));
  const fin = pedido[1] && pedido[2] ? Math.min(Number(pedido[2]), total - 1) : total - 1;
  if (inicio >= total || inicio > fin) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}` } });
  cabeceras.set('content-range', `bytes ${inicio}-${fin}/${total}`);
  cabeceras.set('content-length', String(fin - inicio + 1));
  return new Response(datos.slice(inicio, fin + 1), { status: 206, headers: cabeceras });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Clic en WhatsApp (sendBeacon desde la portada)
    if (url.pathname === '/t') {
      if (request.method === 'POST') {
        const body = (await request.text()).slice(0, 40);
        const [tipo, origen = ''] = body.split('|');
        if (tipo === 'wa') ctx.waitUntil(apuntar(env, 'wa', origen.toLowerCase(), '/', datos(request)).catch(() => {}));
      }
      return new Response(null, { status: 204 });
    }

    if (url.pathname.endsWith('.mp4')) return servirVideo(request, env, url);

    const res = await asset(request, env, url);
    const html = (res.headers.get('content-type') || '').includes('text/html');
    if (request.method !== 'GET' || res.status !== 200 || !html) return res;

    const origen = (url.searchParams.get('o') || url.searchParams.get('utm_source') || '').toLowerCase().slice(0, 20);
    ctx.waitUntil(apuntar(env, 'visita', origen, url.pathname, datos(request)).catch(() => {}));
    return new HTMLRewriter().on('body', { element(el) { el.append(BEACON, { html: true }); } }).transform(res);
  },
};
