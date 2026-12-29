// Hace que Cloudflare responda igual que GitHub Pages. Solo corre en las páginas,
// en los videos y cuando no existe un archivo con la dirección pedida.
const DOMINIO = "gruasequinoccial.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === `www.${DOMINIO}`) {
      url.hostname = DOMINIO;
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }

    const pedir = (ruta) => env.ASSETS.fetch(new Request(new URL(ruta, url), request));

    if (url.pathname === "/") return pedir("/index.html");
    if (url.pathname.endsWith(".mp4")) return video(request, env);

    if (url.pathname.endsWith(".html")) {
      const pagina = await pedir(url.pathname);
      if (pagina.status !== 404) return pagina;
    }

    // /flota también abre /flota.html, como en GitHub Pages
    if (!/[./]$|\.[^/]+$/.test(url.pathname)) {
      const pagina = await pedir(`${url.pathname}.html`);
      if (pagina.status !== 404) return pagina;
    }

    const error = await env.ASSETS.fetch(new URL("/404.html", url));
    return new Response(request.method === "HEAD" ? null : error.body, { status: 404, headers: error.headers });
  },
};

// Safari (iPhone) solo reproduce videos si el servidor sabe entregar partes del archivo (Range).
async function video(request, env) {
  const rango = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  const headers = new Headers(request.headers);
  headers.delete("range");
  const completo = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers }));
  const salida = new Headers(completo.headers);
  salida.set("accept-ranges", "bytes");
  if (request.method !== "GET" || completo.status !== 200 || !rango || (!rango[1] && !rango[2])) {
    return new Response(completo.body, { status: completo.status, headers: salida });
  }

  const datos = await completo.arrayBuffer();
  const total = datos.byteLength;
  const inicio = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2]));
  const fin = rango[1] && rango[2] ? Math.min(Number(rango[2]), total - 1) : total - 1;
  if (inicio > fin) {
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${total}` } });
  }
  salida.set("content-range", `bytes ${inicio}-${fin}/${total}`);
  salida.set("content-length", String(fin - inicio + 1));
  return new Response(datos.slice(inicio, fin + 1), { status: 206, headers: salida });
}
