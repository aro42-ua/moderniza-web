# moderniza-web

Web de moderniza, publicada en https://moderniza.es (Cloudflare Workers con assets). Rediseño completo del 23 dic 2026: da el mismo peso a las webs de diseño (sin precio fijo) y a las de 50 €.
HTML, CSS y JS a mano, sin compilación ni dependencias. Cada push a una rama genera una vista previa; `main` despliega en producción.

## Qué hay en cada sitio

- `index.html`: la página. `css/estilos.css` y `js/sitio.js`: estilos y animaciones, compartidos con `gracias/` y `privacidad/` (solo el CSS).
- `fonts/`: Parkinsans y Host Grotesk, más tres tipografías recortadas a las letras de la portada. Si cambias un texto de la portada en esos mundos, hay que volver a recortarlas.
- `img/portada-*.webp`: escenas 3D hechas con Blender (`-v` es la versión vertical). Son negocios de ejemplo, no clientes.
- `img/luque-galeria.mp4`: grabación de la galería real de lidialuque.com (23 dic 2026). `img/global-pagina.webp`: captura de la web de Global Interiorismo.
- `img/movil-*.webp`: maquetas de negocios inventados (proyectos/moderniza-ai/maquetas).

## Cuando se venda una plaza

Cambia un solo número: `data-plazas-libres` en la etiqueta `<html>` de `index.html`. El script lo reparte por todos los textos y por el dibujo de las 50 plazas.
Conviene cambiar también los números escritos dentro de los `<span data-libres>`, que son los que se ven sin JavaScript.

## WhatsApp

Los botones llevan la clase `js-wa` (la usa el contador; no la quites) y `data-asunto` (`general`, `cincuenta` o `diseno`). El mensaje dice de dónde viene la visita según `?o=ig|tiktok|correo|historia`.

## Contador sin cookies (desde el 20 dic 2026)

`worker.js` corre delante de los assets (`run_worker_first: true`). En cada página HTML apunta una visita en la base D1 `moderniza-stats` (origen `?o=`, país, móvil o escritorio, si parece bot) e inyecta al final del `<body>` un script invisible que avisa a `/t` cuando alguien pulsa un botón `a.js-wa` (WhatsApp). No guarda IP, cookies ni datos personales. Esquema en `schema.sql`.

También sirve los `.mp4` por trozos (`Range`/206): sin eso, el iPhone no reproduce la galería de Lidia.

Desplegar siempre con `npx wrangler deploy` desde esta carpeta para no perder el contador.
