# moderniza-web

Web de moderniza, publicada en https://moderniza.es (Cloudflare Workers con assets). Rediseño completo del 23 dic 2026: da el mismo peso a las webs de diseño (sin precio fijo) y a las de 50 €.
HTML, CSS y JS a mano, sin dependencias. Cada push a una rama genera una vista previa; `main` despliega en producción.

## Qué hay en cada sitio

- `index.html`: la página. `css/estilos.css` y `js/sitio.js`: estilos y animaciones, compartidos con `gracias/` y `privacidad/` (solo el CSS).
- `preguntas/`: todas las preguntas, con las respuestas a la vista para que buscadores y asistentes citen bien los precios. Si cambia un precio o una condición, cámbialo aquí el mismo día. Está en `sitemap.xml`.
- `fonts/`: Parkinsans y Host Grotesk, más tres tipografías recortadas a las letras de la portada. Si cambias un texto de la portada en esos mundos, hay que volver a recortarlas.
- `img/portada-*.webp`: escenas 3D hechas con Blender (`-v` es la versión vertical). Son negocios de ejemplo, no clientes.
- Cada foto grande va en `.avif` (lo que cargan los navegadores actuales) y en `.webp` (reserva): si cambias una, cambia las dos. `img/mini-*.webp` son las miniaturas de la maqueta en 3D de «Monta la tuya».
- `img/luque-galeria.mp4`: grabación de la galería real de lidialuque.com (23 dic 2026). `img/global-pagina.webp`: captura de la web de Global Interiorismo.
- `img/movil-*.webp`: maquetas de negocios inventados (proyectos/moderniza-ai/maquetas).

## Qué se publica: `dist/`

Se editan los ficheros de siempre y ya está. `wrangler` lanza él solo `construir.mjs` antes de cada `dev`, `preview` y `deploy`, y publica `dist/` (no se edita ni se sube a git):

- Los ficheros que usan las páginas se copian a `/a/` (los `.mp4` a `/v/`) con la huella de su contenido en el nombre. El navegador los guarda un año, y si cambias uno cambia su nombre: no hay que tocar ningún `?v=`.
- El CSS va dentro del HTML, para que la primera pintada no espere otra petición.
- Las direcciones de siempre (`/img/...`, `/promo/...`) siguen funcionando y revalidan en cada visita. El HTML también, así que los cambios se ven al momento.
- Si una página apunta a un fichero que no existe, la publicación falla y se queda la versión anterior.

Una página nueva va en su carpeta (`nueva/index.html`). Los ficheros van en `img/`, `css/`, `js/` o `fonts/`, y se enlazan con rutas relativas. Un fichero que no deba ser público se añade a `.assetsignore`; los `.md`, `.sql`, `.json`, `.jsonc` y `.mjs` no se publican nunca.

Para verla en local: `npx wrangler dev`.

## Cuando se venda una plaza

Cambia un solo número: `data-plazas-libres` en la etiqueta `<html>` de `index.html`. El script lo reparte por todos los textos y por el dibujo de las 50 plazas.
Conviene cambiar también los números escritos dentro de los `<span data-libres>`, que son los que se ven sin JavaScript.

## WhatsApp

Los botones llevan la clase `js-wa` (la usa el contador; no la quites) y `data-asunto` (`general`, `cincuenta` o `diseno`). El mensaje dice de dónde viene la visita según `?o=ig|tiktok|correo|historia`.

## Contador sin cookies (desde el 20 dic 2026)

`worker.js` corre delante de las páginas, `/t` y los vídeos (`run_worker_first`). En cada página HTML apunta una visita en la base D1 `moderniza-stats` (origen `?o=`, país, móvil o escritorio, si parece bot) e inyecta al final del `<body>` un script invisible que avisa a `/t` cuando alguien pulsa un botón `a.js-wa` (WhatsApp). No guarda IP, cookies ni datos personales. Esquema en `schema.sql`.

También sirve los `.mp4` por trozos (`Range`/206): sin eso, el iPhone no reproduce la galería de Lidia.

Desplegar siempre con `npx wrangler deploy` desde esta carpeta para no perder el contador.
