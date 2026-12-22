# moderniza-web

Página de la oferta «Tu web por 50 €» de @moderniza.ia, publicada en https://moderniza.es (Cloudflare Workers con assets; antes GitHub Pages).
Copia de la oferta de fffffstudio-web con la marca de moderniza (sin FFFFFFstudio ni Alicante). 1 dic 2026.
Sección «Webs ya publicadas» (2 dic 2026): clientes reales Global Interiorismo (enlace a la vista previa de Vercel hasta que se publique en su dominio) y Luque! (lidialuque.com). Capturas copiadas de fffffstudio-web/portfolio/img. Las imágenes ejemplo-*.webp son maquetas de negocios inventados (proyectos/moderniza-ai/maquetas).

## Contador sin cookies (desde el 20 dic 2026)

`worker.js` corre delante de los assets (`run_worker_first: true`). En cada página HTML apunta una visita en la base D1 `moderniza-stats` (origen `?o=`, país, móvil o escritorio, si parece bot) e inyecta al final del `<body>` un script invisible que avisa a `/t` cuando alguien pulsa un botón `a.js-wa` (WhatsApp). No guarda IP, cookies ni datos personales. Esquema en `schema.sql`.

Desplegar siempre con `npx wrangler deploy` desde esta carpeta para no perder el contador.
