// moderniza.es · 23 dic 2026. Sin dependencias.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ───── Plazas: se cambia una sola vez, en data-plazas-libres del <html> ───── */
  const TOTAL = 50, libres = +document.documentElement.dataset.plazasLibres || 0;
  $$('[data-libres]').forEach(e => e.textContent = libres);
  const ies = $('#ies');
  ies.setAttribute('aria-label', `${TOTAL} plazas, quedan ${libres}`);
  ies.innerHTML = Array.from({ length: TOTAL }, (_, j) => `<i class="${j < TOTAL - libres ? '' : 'libre'}" style="--j:${j}"></i>`).join('');

  /* ───── WhatsApp: el texto cambia según el botón y según de dónde viene (?o=) ───── */
  const q = new URLSearchParams(location.search), o = (q.get('o') || q.get('utm_source') || '').toLowerCase();
  const donde = { ig: 'en Instagram', instagram: 'en Instagram', tiktok: 'en TikTok', correo: 'en tu correo', email: 'en tu correo', historia: 'en una historia de Instagram' }[o] || 'en la web';
  const wa = t => 'https://wa.me/34636561315?text=' + encodeURIComponent(t);
  const textos = { general: 'Hola, quiero una web para mi negocio.', cincuenta: 'Hola, quiero mi web por 50 €.', diseno: '' };
  $$('a.js-wa').forEach(a => { const t = textos[a.dataset.asunto]; if (t) a.href = wa(`${t} Te he visto ${donde}.`); });

  /* ───── Portada ───── */
  const escena = $('#escena'), barra = $('#ibarra'), cab = $('#barra'), mundos = $$('.mundo', escena), pausa = $('#pausa');
  // Cada mundo lleva su copia de la barra para que el barrido también la recoloree
  mundos.forEach(m => {
    const c = cab.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
    $$('a', c).forEach(a => { a.removeAttribute('href'); a.classList.remove('js-wa'); });
    m.append(c);
  });
  // El barrido escribe en cada fotograma: va directo a las piezas que se mueven, no en variables que hereda (y recalcula) todo el mundo
  const piezas = mundos.map(m => ({ foto: $('img', m), texto: $('.m-txt', m) })), cantos = $$('.i-canto', barra), sombra = $('.i-sombra', barra);
  const nombres = { papel: 'Diseño de moderniza', mesa: 'Una casa de comidas', casa: 'Un estudio de arquitectura', globo: 'Una heladería' };
  let W = 0, bw = 0, p = 1, izq = 0, der = 1, anim = 0, reloj = 0, parado = quieto.matches, visible = true, cogida = false;
  const sig = i => (i + 1) % mundos.length;
  const medir = () => { W = escena.clientWidth; bw = barra.offsetWidth; pintar(); };
  // Izquierda de la barra = mundo «izq», derecha = mundo «der». Al llegar a un borde, el tapado pasa a ser el siguiente.
  function pintar() {
    const fuera = W < 700 ? 8 : 0, x = p * W, bx = -fuera + p * (W - bw + 2 * fuera), corte = p * W, c = 1 - 2 * p;
    barra.style.transform = `translate3d(${bx.toFixed(2)}px,0,0)`;
    cantos.forEach(e => e.style.transform = `translateX(calc(${c.toFixed(3)}*(var(--w)*.5 + 1px))) scaleX(${Math.abs(c).toFixed(3)})`);
    sombra.style.opacity = lim(4 * p * (1 - p) * 1.4).toFixed(3);
    mundos.forEach((m, i) => {
      const es = i === izq ? 1 : i === der ? -1 : 0; m.classList.toggle('ver', !!es);
      if (i === 0) m.style.visibility = es ? 'visible' : 'hidden';
      if (!es) return;
      const r = es > 0 ? p : 1 - p;
      const pleno = r > .9999;
      m.style.clipPath = pleno ? 'none' : es > 0 ? `inset(0 ${(W - corte).toFixed(1)}px 0 0)` : `inset(0 0 0 ${corte.toFixed(1)}px)`;
      m.style.zIndex = es > 0 ? 2 : 1;
      const { foto, texto } = piezas[i];
      if (foto) foto.style.transform = `scale(${(1.1 - .1 * r).toFixed(5)})`;
      texto.style.transform = `translate3d(${((r - 1) * es * 6).toFixed(4)}vw,0,0)`;
    });
    const v = p >= .5 ? izq : der;
    barra.setAttribute('aria-valuenow', Math.round(p * 100)); barra.setAttribute('aria-valuetext', nombres[mundos[v].dataset.mundo]);
  }
  function pon(n) {
    n = lim(n); const antes = p; p = n;
    if (n >= 1 && antes < 1) der = sig(izq); else if (n <= 0 && antes > 0) izq = sig(der);
    pintar();
  }
  const curva = t => t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
  function ir(a, ms) {
    cancelAnimationFrame(anim); clearTimeout(reloj);
    if (quieto.matches) { pon(a); return; }
    const de = p, t0 = performance.now();
    (function paso(t) { const k = lim((t - t0) / ms); pon(k === 1 ? a : de + (a - de) * curva(k)); if (k < 1) anim = requestAnimationFrame(paso); else programar(2900); })(t0);
  }
  function programar(ms) {
    clearTimeout(reloj); if (parado || !visible || cogida || document.hidden) return;
    reloj = setTimeout(() => ir(p > .5 ? 0 : 1, 1900), ms);
  }
  const verPausa = () => { pausa.setAttribute('aria-pressed', parado); $('span', pausa).textContent = parado ? 'Reanudar' : 'Pausar'; };
  pausa.addEventListener('click', () => { parado = !parado; verPausa(); if (parado) clearTimeout(reloj); else ir(p > .5 ? 0 : 1, 1900); });
  let dx = 0, x0 = 0, ult = 0, vel = 0;
  barra.addEventListener('pointerdown', e => {
    cogida = true; barra.classList.remove('pide'); cancelAnimationFrame(anim); clearTimeout(reloj); barra.setPointerCapture(e.pointerId);
    dx = e.clientX - p * W; x0 = ult = e.clientX; vel = 0;
  });
  barra.addEventListener('pointermove', e => { if (!cogida) return; vel = vel * .6 + (e.clientX - ult) * .4; ult = e.clientX; pon((e.clientX - dx) / W); });
  const soltar = () => { if (!cogida) return; cogida = false; const toque = Math.abs(ult - x0) < 5; ir(toque ? (p > .5 ? 0 : 1) : Math.abs(vel) > 4 ? (vel > 0 ? 1 : 0) : p > .5 ? 1 : 0, toque ? 1500 : 750); };
  barra.addEventListener('pointerup', soltar); barra.addEventListener('pointercancel', soltar);
  barra.addEventListener('keydown', e => {
    const d = { ArrowLeft: -.1, ArrowDown: -.1, ArrowRight: .1, ArrowUp: .1 }[e.key];
    if (d) { e.preventDefault(); cancelAnimationFrame(anim); clearTimeout(reloj); pon(p + d); }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); ir(e.key === 'Home' ? 0 : 1, 1200); }
  });
  new IntersectionObserver(([e]) => { visible = e.intersectionRatio > .3; visible ? programar(1200) : clearTimeout(reloj); }, { threshold: [0, .3, .6] }).observe(escena);
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(reloj) : programar(1200));
  addEventListener('resize', medir); medir(); verPausa();
  // El primer barrido espera a que la imagen que va a enseñar esté lista
  const lista = $('img', mundos[1]); (lista.decode ? lista.decode().catch(() => {}) : Promise.resolve()).then(() => { barra.classList.add('pide'); programar(1900); });

  /* ───── Títulos partidos en líneas ───── */
  const titulos = $$('[data-sube]').map(t => ({ t, txt: t.textContent }));
  function partir() {
    titulos.forEach(({ t, txt }) => {
      t.textContent = ''; const pals = txt.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w; t.append(s, ' '); return s; });
      const lineas = []; let y = null;
      pals.forEach(s => { if (y === null || Math.abs(s.offsetTop - y) > 6) { lineas.push([]); y = s.offsetTop; } lineas.at(-1).push(s.textContent); });
      t.replaceChildren(...lineas.flatMap((l, i) => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'linea'; a.style.setProperty('--l', i); b.textContent = l.join(' '); a.append(b); return i ? [' ', a] : [a]; }));
    });
  }
  let ancho = innerWidth; document.fonts.ready.then(partir);
  addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; partir(); } });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: .1 });
  [...$$('[data-sube]'), ies, $('#pasos')].forEach(e => io.observe(e));

  /* ───── Todo lo que va con el scroll ───── */
  const casos = $$('[data-caso]').map(c => { const m = $('.marco', c), g = document.createElement('span'); g.className = 'guia'; m.append(g); return { c, m, largo: m.classList.contains('largo') ? $('img', m) : null }; });
  const moviles = $('#moviles'), pant = $$('img', moviles), firma = $('.firma'), contacto = $('#contacto'), pie = $('.pie'), portada = $('.portada');
  // La barra se esconde al bajar y vuelve al subir. Se mide desde el último cambio de sentido (yRef), no de un fotograma a otro:
  // así ni la inercia, ni un dedo lento, ni el rebote de Safari al final de la página la hacen parpadear.
  let yRef = scrollY, baja = true, pedido = false;
  function alScroll() {
    pedido = false; const H = innerHeight, y = lim(scrollY, 0, document.documentElement.scrollHeight - H);
    const fin = portada.offsetHeight - 90 + (cab.classList.contains('arriba') ? 24 : 0); // margen para que no dude justo en el límite
    if (baja ? y > yRef : y < yRef) yRef = y;
    else if (Math.abs(y - yRef) > (baja ? 24 : 8)) { baja = !baja; yRef = y; }
    cab.classList.toggle('arriba', y < fin); cab.classList.toggle('tope', y < 40); cab.classList.toggle('fija', y >= fin);
    cab.classList.toggle('sube', y >= fin && baja && !$(':focus-visible', cab));
    if (quieto.matches) return;
    casos.forEach(({ c, m, largo }) => {
      const r = c.getBoundingClientRect(); if (r.bottom < -H || r.top > H) return;
      const k = r.height > H * 1.2 ? lim(-r.top / (r.height - H)) : lim((H - r.top) / (H + r.height)), e = lim((H * .62 - r.top) / (H * .62));
      m.style.setProperty('--e', (1 - (1 - e) ** 3).toFixed(4));
      if (largo) largo.style.transform = `translate3d(0,${(-lim((k - .04) / .92) * Math.max(0, largo.offsetHeight - m.clientHeight)).toFixed(1)}px,0)`;
    });
    const rm = moviles.getBoundingClientRect();
    if (rm.bottom > 0 && rm.top < H) {
      const k = lim((H - rm.top) / (H + rm.height)); moviles.style.setProperty('--k', k.toFixed(3));
      pant.forEach((im, i) => { const cj = im.parentNode.clientHeight; im.style.transform = `translate3d(0,${(-lim((k - .22) * (1 + i % 2 * .35)) * (im.offsetHeight - cj) * .8).toFixed(1)}px,0)`; });
    }
    const rc = contacto.getBoundingClientRect(); firma.style.setProperty('--k', lim(1 - (rc.bottom - H + pie.offsetHeight) / (H * .4)).toFixed(3));
  }
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(alScroll); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); addEventListener('load', pide); alScroll();

  /* ───── Vídeo de la galería de Lidia: solo se carga y se mueve cuando está a la vista ───── */
  const video = $('.c-luque video'), para = $('#para-luque');
  let vista = false, quietoV = quieto.matches;
  const mover = () => { vista && !quietoV ? video.play().catch(() => {}) : video.pause(); para.textContent = quietoV ? 'Mover la galería' : 'Parar la galería'; };
  para.hidden = false; para.addEventListener('click', () => { quietoV = !quietoV; mover(); });
  new IntersectionObserver(es => { vista = es.at(-1).isIntersecting; mover(); }, { rootMargin: '15% 0px' }).observe(video);

  /* ───── Taller: cada casilla monta su pieza y escribe el mensaje ───── */
  const form = $('#pide'), plano = $('#plano'), iso = $('.iso', plano), enl = $('#pide-wa'), txt = $('#pide-txt');
  function montar() {
    const piden = [];
    $$('input[type=checkbox]', form).forEach(c => { $(`[data-z="${c.dataset.m}"]`, plano).classList.toggle('fuera', !c.checked); if (c.checked) piden.push(c.value); });
    const n = $('#negocio').value.trim();
    const con = piden.length ? ' Me gustaría que tuviera ' + (piden.length > 1 ? piden.slice(0, -1).join(', ') + ' y ' : '') + piden.at(-1) + '.' : '';
    const t = `Hola, quiero una web de diseño para mi negocio${n ? ': ' + n.replace(/\.+$/, '') : ''}.${con}`;
    txt.textContent = t; enl.href = wa(`${t} Te he visto ${donde}.`);
  }
  // El cuadro que recorre la curva repinta la página en cada fotograma: fuera de la vista se para
  const curva3d = $('.z-ani svg', plano);
  new IntersectionObserver(es => es.at(-1).isIntersecting ? curva3d.unpauseAnimations() : curva3d.pauseAnimations(), { rootMargin: '20% 0px' }).observe(plano);
  form.addEventListener('input', montar); form.addEventListener('submit', e => { e.preventDefault(); enl.click(); }); montar();
  if (matchMedia('(hover:hover)').matches && !quieto.matches) $('.taller').addEventListener('pointermove', e => iso.style.setProperty('--g', ((e.clientX / innerWidth - .5) * 14).toFixed(2)));
}
