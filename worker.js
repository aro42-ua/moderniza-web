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

    const res = await env.ASSETS.fetch(request);
    const html = (res.headers.get('content-type') || '').includes('text/html');
    if (request.method !== 'GET' || res.status !== 200 || !html) return res;

    const origen = (url.searchParams.get('o') || url.searchParams.get('utm_source') || '').toLowerCase().slice(0, 20);
    ctx.waitUntil(apuntar(env, 'visita', origen, url.pathname, datos(request)).catch(() => {}));
    return new HTMLRewriter().on('body', { element(el) { el.append(BEACON, { html: true }); } }).transform(res);
  },
};
