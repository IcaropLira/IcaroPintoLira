// Roda depois do `vite build`. Para cada rota, grava dist/<rota>/index.html com
// título, descrição, canonical, og:image e JSON-LD próprios, e um bloco com o texto
// principal, as fotos (<figure> com legenda) e os links da página já no HTML. Assim o
// Google vê as imagens, os nomes e os metadados sem precisar executar o JavaScript
// (o React substitui esse conteúdo ao carregar).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SITE, getRoutes } from './seo-routes.mjs';

const DIST = path.join(process.cwd(), 'dist');
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
// JSON dentro de <script>: impede que "</script>" no texto feche a tag.
const json = (v) => JSON.stringify(v).replaceAll('<', '\\u003c');
const template = await readFile(path.join(DIST, 'index.html'), 'utf8');

function setTag(html, regex, replacement) {
  if (!regex.test(html)) throw new Error(`Tag não encontrada no index.html: ${regex}`);
  return html.replace(regex, replacement);
}

for (const r of await getRoutes()) {
  const canonical = SITE + r.path;
  const cover = r.images[0] ?? { src: '/assets/icaro-pinto-lira.jpg', w: 400, h: 400, alt: 'Ícaro Pinto Lira' };
  const coverUrl = SITE + cover.src;
  let html = template;
  html = setTag(html, /<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`);
  html = setTag(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${esc(canonical)}">`);
  for (const [attr, key, value] of [
    ['name', 'description', r.description],
    ['property', 'og:title', r.title],
    ['property', 'og:description', r.description],
    ['property', 'og:url', canonical],
    ['property', 'og:image', coverUrl],
    ['property', 'og:image:alt', cover.alt],
    ['name', 'twitter:title', r.title],
    ['name', 'twitter:description', r.description],
    ['name', 'twitter:image', coverUrl],
    ['name', 'twitter:image:alt', cover.alt],
  ]) {
    html = setTag(html, new RegExp(`<meta ${attr}="${key}" content="[^"]*">`), `<meta ${attr}="${key}" content="${esc(value)}">`);
  }
  if (!/\.jpe?g$/i.test(cover.src)) html = html.replace(/<meta property="og:image:type" content="[^"]*">\n?/, '');
  html = html.replace(/<meta property="og:image:width" content="[^"]*">\n?<meta property="og:image:height" content="[^"]*">\n?/, '');
  if (cover.w) html = html.replace('<meta property="og:image:alt"', `<meta property="og:image:width" content="${cover.w}">\n<meta property="og:image:height" content="${cover.h}">\n<meta property="og:image:alt"`);
  if (r.jsonLd) {
    html = setTag(html, /<\/head>/, `<script type="application/ld+json" id="page-seo-jsonld" data-path="${esc(r.path)}">${json(r.jsonLd)}</script>\n</head>`);
  }

  const figure = (img, i) => {
    const size = img.w ? ` width="${img.w}" height="${img.h}"` : '';
    const caption = img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : '';
    return `<figure style="display:inline-block;max-width:260px;margin:8px;vertical-align:top"><img src="${esc(img.src)}" alt="${esc(img.alt)}"${size}${i < 2 ? '' : ' loading="lazy"'} style="max-width:100%;height:auto">${caption}</figure>`;
  };
  const content = [
    `<h1>${esc(r.heading)}</h1>`,
    `<p>${esc(r.description)}</p>`,
    ...(r.paragraphs ?? []).map((p) => `<p>${esc(p)}</p>`),
    ...r.images.map(figure),
    `<nav>${(r.links ?? []).map((l) => `<a href="${esc(l.href)}">${esc(l.text)}</a>`).join('\n')}</nav>`,
  ].join('\n');
  html = setTag(html, /<div id="root"><\/div>/, `<div id="root"><div class="prerender" style="max-width:860px;margin:40px auto;padding:0 20px">\n${content}\n</div></div>`);

  const out = r.path === '/' ? path.join(DIST, 'index.html') : path.join(DIST, r.path, 'index.html');
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, html);
}

// Página 404 de verdade: sem ela, endereços inexistentes respondiam a home com status 200.
let notFound = setTag(template, /<title>[^<]*<\/title>/, '<title>Página não encontrada — Ícaro Pinto Lira</title>');
notFound = setTag(notFound, /<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,follow">');
notFound = notFound.replace(/<link rel="canonical" href="[^"]*">\n?/, '');
await writeFile(path.join(DIST, '404.html'), notFound);
console.log('HTML pré-renderizado para todas as rotas.');
