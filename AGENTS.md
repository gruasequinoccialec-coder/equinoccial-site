# AGENTS.md

Guía para asistentes de programación que trabajen en este repositorio.

## Proyecto

Sitio web estático de Equinoccial (Maniobras e Izajes — alquiler de grúas e izajes industriales, Ambato, Ecuador). Sin framework: HTML/CSS/JS plano ensamblado por un pequeño script de Node.js. Todo el contenido del sitio está en español.

Repositorio: `gruasequinoccialec-coder/equinoccial-site` (rama `main`). Se publica en Cloudflare (y en GitHub Pages, de respaldo) mediante GitHub Actions: en cada push a `main`, el flujo arma `docs/` con `npm run build`, corre `npm test` y publica solo si pasa.

## Comandos

```
npm run build   # node build.js — arma docs/*.html desde partials/ + pages/ y copia assets/ a docs/assets/
npm run serve   # npx serve docs — sirve docs/ en local (ej. http://localhost:3000)
npm test        # revisa docs/ en un navegador real (celular y PC): errores, enlaces, menú, formulario y mapa
```

`npm test` usa Playwright (`npm install` y `npx playwright install chromium` la primera vez). La misma revisión corre en GitHub Actions (`.github/workflows/revisar-sitio.yml`) en cada push a `main` y en cada pull request: arma el sitio con `npm run build` y corre `npm test`. En `main`, si pasa, publica en GitHub Pages el `docs/` recién armado (trabajo "publicar"); si falla, no publica nada y GitHub avisa por correo.

Alternativa para ver el sitio en local: extensión "Live Server" de VS Code sobre `docs/index.html` (después de `npm run build`).

## Arquitectura

Sistema de ensamblado por plantillas:

- `partials/layout.html` — estructura base (`<head>`, `<body>`, script) con los marcadores `{{TITLE}}`, `{{DESCRIPTION}}`, `{{HEADER}}`, `{{CONTENT}}`, `{{FOOTER}}`.
- `partials/header.html` / `partials/footer.html` — header con menú y footer con botón de WhatsApp, compartidos por todas las páginas.
- `pages/*.content.html` — solo el contenido de cada página (sin head/header/footer).
- `build.js` — define el arreglo `PAGES` (`contentFile`, `outputFile`, `title`, `description`), reemplaza los marcadores, borra y regenera `docs/`, y copia `assets/` a `docs/assets/`.
- `assets/css/styles.css` (estilos base) y `assets/css/rediseno.css` (capa visual del rediseño de dic-2026: tipografía, tarjetas, portada, botones y animaciones; se carga después y manda sobre styles.css), `assets/js/script.js` (menú móvil, video del hero, formulario de cotización), `assets/img/`.
- `public/` — archivos que van a la raíz del sitio tal cual: favicons, `.nojekyll` y, si se usa dominio propio, `CNAME`.
- `build.js` también genera `docs/sitemap.xml` y `docs/robots.txt`, y contiene `SITE_URL` (dirección pública usada en etiquetas para redes sociales, sitemap y datos estructurados). Al conectar un dominio propio, cambiar `SITE_URL` y agregar `public/CNAME`.
- Video del hero: `hero-video-mobile.mp4` (640 px, para pantallas ≤ 700 px) y `hero-video.mp4` (1280 px). Mantenerlos livianos (≈1 MB y ≈3 MB).
- La sección de certificaciones está comentada en `pages/index.content.html` hasta tener logos reales.
- `build.js` agrega una marca de versión (`?v=` + huella del archivo) a estilos, código, imágenes y videos, para que los navegadores no muestren versiones viejas en caché al reemplazar un archivo con el mismo nombre.
- `docs/` — salida generada y publicada. **Nunca editar `docs/` a mano**: `npm run build` la borra y la regenera.

## Seguridad y rendimiento

- **Política de seguridad (CSP)** en `partials/layout.html`: solo se permiten scripts, estilos, fuentes e imágenes del propio sitio, y envíos/conexiones a `api.web3forms.com`. Si se agrega un servicio externo (analítica, mapas, videos incrustados), hay que añadir su dominio a la CSP o el navegador lo bloqueará (`npm test` lo detecta).
- **Sin scripts en línea**: todo el JavaScript va en `assets/js/script.js`.
- **Tipografías locales** en `assets/fonts/` (Inter y Barlow Semi Condensed, licencia OFL): no se cargan recursos de Google ni de otros dominios al abrir la página.
- **Imágenes livianas para celular**: si existe `assets/img/NOMBRE-480.jpg`, `build.js` agrega `srcset` automáticamente. Al subir una foto nueva de más de 600 px de ancho, crear también su versión de 480 px.
- El enlace de video de cada trabajo del mapa solo se muestra si empieza con `https://`.
- GitHub Actions corre con permisos de solo lectura y sin guardar credenciales (`persist-credentials: false`). Dependabot (`.github/dependabot.yml`) abre un pull request mensual si hay versiones nuevas de las acciones.
- **Protección contra iframes (clickjacking)**: GitHub Pages no permite cabeceras propias, así que `assets/js/script.js` impide que el sitio se muestre dentro de otra página. La CSP además bloquea iframes, workers y plugins (`frame-src`, `worker-src`, `object-src` en `'none'`).
- **`public/.well-known/security.txt`**: contacto para reportar problemas de seguridad. Tiene fecha de vencimiento (`Expires`): renovarla un año más antes de que venza (`npm test` avisa 30 días antes).
- **Respuesta al toque**: los efectos de "pasar el mouse" (`:hover`) van dentro de `@media (hover:hover)` para que en iPhone un solo toque abra el enlace; en celular hay un efecto al tocar (`:active`). Al agregar un `:hover` nuevo, ponerlo dentro de ese bloque. `npm test` falla si un toque tarda más de 200 ms en responder.

## Tareas comunes

- **Teléfonos y WhatsApp**: teléfonos +593 98 814 5824, +593 96 875 9686 y +593 98 361 6335; WhatsApp oficial y número de emergencias (botón "Llamar ahora" del rescate 24/7): +593 96 875 9686. Aparecen en `partials/footer.html` (lista de contacto y botón flotante), `pages/index.content.html` (bloque de cotización y botón "Llamar ahora"), `assets/js/script.js` (`WHATSAPP_NUMBER` del formulario) y `build.js` (datos para Google). Después: `npm run build`.
- **Agregar una página**: crear `pages/<nombre>.content.html`, añadirla a `PAGES` en `build.js`, luego `npm run build`.
- **Blog**: oculto hasta tener artículos (`pages/blog.content.html` se conserva). Para activarlo, quitar los comentarios de su entrada en `PAGES` (`build.js`) y volver a poner el enlace "Blog" en el header y el footer.
- **Colores / estilos**: `assets/css/styles.css`; los colores de marca están en `:root`. Curvas de animación y espaciados del rediseño en el `:root` de `assets/css/rediseno.css`. La aparición al bajar (clases `rv` / `is-in`) está al final de `script.js`; respeta "reducir movimiento".

## Catálogo técnico

`pages/flota.content.html` → `flota.html`: catálogo con estilo de dossier (secciones 01, 02, 03 con fondo negro/dorado y tarjetas de fotos). El botón "Ver catálogo técnico completo" de la página de inicio lo abre en la misma pestaña. Los camiones grúa y equipos de apoyo solo están aquí (`flota.html#camiones`, `#apoyo`).

## Mapa de cobertura

Los datos están en el bloque `<script type="application/json" id="coverageData">` de `pages/index.content.html`: `base` y la lista `trabajos` (titulo, lugar, provincia, lat, lon, sector, detalle, enlace). Los puntos que quedan juntos se separan solos; `npm test` comprueba que cada punto se pueda tocar.

## Publicar

Basta con subir los cambios de los archivos fuente a `main` (con `git push` o editando directamente en github.com). GitHub Actions arma el sitio, lo revisa y, si todo pasa, lo publica en GitHub Pages en unos minutos. En Settings → Pages, "Source" debe estar en **GitHub Actions**.

Desde la laptop se sigue recomendando `npm run build` y `npm test` antes de subir, y hacer commit también de `docs/` para que quede al día en el repositorio (sirve de respaldo). Si `docs/` en el repositorio queda desactualizado (por ejemplo, tras editar en github.com), no afecta al sitio publicado: lo que se publica siempre es lo que arma GitHub Actions.

## Alojamiento en Cloudflare (activo desde el 29-dic-2026)

El dominio se sirve desde Cloudflare (Worker `equinoccial-site`); GitHub Pages se sigue publicando igual y queda de respaldo. Motivo: un proveedor de internet de Ecuador dejó de llegar a las IP de GitHub Pages y el sitio no abría desde esa conexión, que sí llegaba a Cloudflare. Aprobado por Alexander.

- `wrangler.jsonc` y `cloudflare/worker.js` sirven el mismo `docs/` con las mismas direcciones (`/flota.html` y `/flota`), la página 404 y entrega de videos por partes (la necesita Safari). `public/_headers` solo lo lee Cloudflare.
- En cada push a `main`, el trabajo `publicar-cloudflare` publica si las pruebas pasan. Usa la variable `CLOUDFLARE_ACTIVO` = `si` y los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. **Si ese trabajo falla, el sitio en vivo se queda en la versión anterior**, aunque GitHub Pages sí se haya actualizado.
- Dirección de prueba: https://equinoccial-site.gruasequinoccial-ec.workers.dev (no se indexa en Google).
- En Cloudflare: rutas `gruasequinoccial.com/*` y `www.gruasequinoccial.com/*` hacia el Worker, "Always Use HTTPS" activado y "Email Address Obfuscation" desactivado.
- DNS: en nube naranja solo los 4 registros A de la raíz y el CNAME `www`. No tocar MX, TXT ni CAA.
- **Para volver atrás:** poner esos registros otra vez en nube gris. GitHub podría no renovar su certificado mientras la nube esté naranja (el actual vence el 17-feb-2027); si ya venció, hay que esperar a que lo emita de nuevo.
- Probar en local: `npm run build` y `npx wrangler dev`.

## Decisiones del cliente y pendientes

### Decisiones del cliente

- La cifra "100t capacidad máxima" es correcta (la pidió el cliente).
- Blog oculto hasta tener artículos.
- WhatsApp y emergencias: +593 96 875 9686. Otros teléfonos: +593 98 814 5824, +593 98 361 6335.
- Correo de contacto: info@gruasequinoccial.com.
- Flota: 15 unidades. 7 grúas: Luna 50 t, Grove 40 t, Terex 30 t, Sany STC300 30 t, Lorain 28 t, Sany STC250 25 t, P&H Omega 20 t.
- Tocar una tarjeta de grúa abre su video de TikTok; si no tiene video, lleva al catálogo.
- DNS en Cloudflare: nube naranja en los registros web (raíz y `www`) desde el 29-dic-2026; el resto no se toca. No borrar el registro TXT `_github-pages-challenge`.
- DNSSEC activado (10-dic-2026, dominio registrado en Cloudflare) y registros CAA: solo Let's Encrypt puede emitir certificados (el que usa GitHub Pages), sin comodines; avisos a info@. Si algún día se cambia de hosting a uno que use otra autoridad, agregar su CAA.
- Commits sin firma de Claude.

### Pendientes

- Videos de TikTok de la Grove, la Terex y la Lorain.
- Alcance de la Sany STC300 (sin jib y con jib).
- Videos repetidos en el mapa: Huambaló = Salcedo (Luna) y Macas = Sangay.
- Fotos reales de camiones grúa, montacargas y rescate.
- Revisar Search Console desde mediados de diciembre.
- Perfil de Google: subir logo y pedir reseñas.
