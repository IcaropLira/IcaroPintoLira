// Fonte única de SEO por rota: usada pelo sitemap (generate-sitemap.mjs) e pelo
// HTML pré-renderizado (prerender.mjs). Liste aqui SÓ imagens que aparecem de fato
// na página — o Google desconfia de sitemaps que apontam imagens que não estão nela.
// Conquistas e competições vêm de content/conquistas.json, o mesmo arquivo que o site lê.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export const SITE = 'https://icaropintolira.vercel.app';
export const PERSON_ID = `${SITE}/#person`;
const ROOT = process.cwd();
const PROJECTS = path.join(ROOT, 'content', 'projects');
export const PORTRAIT = { src: '/assets/icaro-pinto-lira.jpg', w: 400, h: 400, alt: 'Retrato de Ícaro Pinto Lira, estudante de Ciência da Computação da UFCG' };

// Mantenha em sincronia com SHOTS em src/pages/HirakuPage.tsx.
const HIRAKU_SHOTS = [
  { src: '/assets/hiraku/grafo.png', alt: 'Grafo do app com personagens, capítulos, tramas e locais conectados' },
  { src: '/assets/hiraku/matriz.png', alt: 'Matriz de personagens e tramas por capítulo' },
  { src: '/assets/hiraku/timeline.png', alt: 'Linha do tempo com os detalhes de um capítulo' },
  { src: '/assets/hiraku/ficha-layout.png', alt: 'Ficha de personagem no modo Layout' },
  { src: '/assets/hiraku/roteiro-layout.png', alt: 'Roteiro de quadrinhos no modo Layout' },
];

function frontmatter(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  const data = {};
  for (const line of (m?.[1] ?? '').split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: m?.[2] ?? src };
}

export async function getEvents() {
  const { eventos } = JSON.parse(await readFile(path.join(ROOT, 'content', 'conquistas.json'), 'utf8'));
  const byDate = (a, b) => b.ano - a.ano; // no mesmo ano, vale a ordem do JSON
  return {
    all: eventos,
    achievements: eventos.filter((e) => e.tipo === 'conquista').sort(byDate),
    participations: eventos.filter((e) => e.tipo === 'participacao').sort(byDate),
  };
}

const photo = (p) => ({ src: p.src, w: p.w, h: p.h, alt: p.alt, caption: p.legenda });
const abs = (src) => (src.startsWith('http') ? src : SITE + src);

/** ImageObject do schema.org, com tudo que o Google usa para associar a foto ao nome. */
export function imageObject(img, extra = {}) {
  return {
    '@type': 'ImageObject',
    contentUrl: abs(img.src),
    url: abs(img.src),
    name: img.alt,
    caption: img.caption ?? img.alt,
    ...(img.w ? { width: img.w, height: img.h } : {}),
    ...(/\.jpe?g$/i.test(img.src) ? { encodingFormat: 'image/jpeg' } : /\.png$/i.test(img.src) ? { encodingFormat: 'image/png' } : {}),
    ...extra,
  };
}

function eventJsonLd(e, url) {
  const photos = e.fotos.map(photo);
  const competition = { '@type': 'Thing', name: e.competicao, ...(e.links[0] ? { url: e.links[0].href } : {}) };
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    '@id': `${url}#webpage`,
    url,
    name: `${e.titulo} — Ícaro Pinto Lira`,
    headline: `${e.titulo} — Ícaro Pinto Lira`,
    description: e.descricaoSeo,
    inLanguage: 'pt-BR',
    isPartOf: { '@id': `${SITE}/#website` },
    author: { '@id': PERSON_ID },
    about: [{ '@id': PERSON_ID }, competition],
    mentions: (e.equipe?.membros ?? []).filter((n) => n !== 'Ícaro Pinto Lira').map((name) => ({ '@type': 'Person', name })),
    ...(e.data ? { datePublished: e.data.length === 7 ? `${e.data}-01` : e.data } : {}),
    ...(photos[0] ? { primaryImageOfPage: imageObject(photos[0], { representativeOfPage: true }) } : {}),
    image: photos.map((p, i) => imageObject(p, i === 0 ? { representativeOfPage: true } : {})),
  };
}

export async function getRoutes() {
  const files = (await readdir(PROJECTS)).filter((f) => f.endsWith('.md')).sort();
  const projects = await Promise.all(files.map(async (file) => {
    const { data, body } = frontmatter(await readFile(path.join(PROJECTS, file), 'utf8'));
    return { slug: file.replace(/\.md$/, ''), ...data, body };
  }));
  projects.sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99));
  const { achievements, participations } = await getEvents();
  const featured = achievements.find((a) => a.destaque) ?? achievements[0];
  const withPage = [...achievements, ...participations].filter((e) => e.pagina !== 'nenhuma');
  const covers = (list) => list.filter((e) => e.fotos[0]).map((e) => photo(e.fotos[0]));

  const logo = (p) => (p.logo ? { src: `/assets/${p.logo}`, alt: `Logo de ${p.title}, projeto de Ícaro Pinto Lira` } : null);
  const eventLink = (e) => ({ href: `/conquistas/${e.slug}`, text: `${e.titulo} (${e.resultado})` });
  const eventLine = (e) => `${e.titulo} — ${e.resultado}, ${e.dataLabel}. ${e.resumo}`;

  const routes = [
    {
      path: '/',
      title: 'Ícaro Pinto Lira — Ciência da Computação, UFCG',
      description: 'Portfólio oficial de Ícaro Pinto Lira, estudante de Ciência da Computação na UFCG: projetos de software, programação competitiva, medalha de prata na OPI 2026, finalista da OBI 2026 e ferramentas autorais.',
      heading: 'Ícaro Pinto Lira',
      paragraphs: [
        'Estudante de Ciência da Computação na Universidade Federal de Campina Grande (UFCG), em Campina Grande, PB. Programação competitiva, projetos autorais e ferramentas de desenvolvimento.',
        ...[featured, ...participations].filter(Boolean).map(eventLine),
      ],
      images: [
        PORTRAIT,
        ...covers([featured, ...participations].filter(Boolean)),
        { src: '/assets/hsm-logo.svg', alt: 'Logo Hiraku, marca dos projetos de Ícaro Pinto Lira' },
        ...projects.filter((p) => p.featured === 'true').map(logo).filter(Boolean),
      ],
      links: [
        { href: '/conquistas', text: 'Conquistas e competições' },
        ...withPage.map(eventLink),
        ...projects.map((p) => ({ href: `/projetos/${p.slug}`, text: p.title })),
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        '@id': `${SITE}/#webpage`,
        url: `${SITE}/`,
        name: 'Ícaro Pinto Lira — Ciência da Computação, UFCG',
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE}/#website` },
        mainEntity: { '@id': PERSON_ID },
        primaryImageOfPage: imageObject(PORTRAIT, { representativeOfPage: true }),
        image: [imageObject(PORTRAIT, { representativeOfPage: true }), ...covers([featured, ...participations].filter(Boolean)).map((p) => imageObject(p))],
      },
    },
    {
      path: '/conquistas',
      title: 'Conquistas e competições — Ícaro Pinto Lira',
      description: 'Conquistas e competições de Ícaro Pinto Lira: medalha de prata na OPI 2026, finalista da OBI 2026, Maratona Nordestina de Programação, Maratona da SACC na UFCG e outras competições, com fotos.',
      heading: 'Conquistas e competições de Ícaro Pinto Lira',
      paragraphs: [featured, ...participations].filter(Boolean).map(eventLine),
      images: covers([featured, ...achievements.filter((a) => a !== featured), ...participations].filter(Boolean)),
      links: withPage.map(eventLink),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${SITE}/conquistas#webpage`,
        url: `${SITE}/conquistas`,
        name: 'Conquistas e competições — Ícaro Pinto Lira',
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': PERSON_ID },
        image: covers([featured, ...participations].filter(Boolean)).map((p, i) => imageObject(p, i === 0 ? { representativeOfPage: true } : {})),
        hasPart: withPage.map((e) => ({ '@type': 'WebPage', url: `${SITE}/conquistas/${e.slug}`, name: e.titulo })),
      },
    },
    ...withPage.map((e) => {
      const url = `${SITE}/conquistas/${e.slug}`;
      return {
        path: `/conquistas/${e.slug}`,
        title: `${e.titulo} — Ícaro Pinto Lira`,
        description: e.descricaoSeo,
        heading: `Ícaro Pinto Lira — ${e.titulo}`,
        paragraphs: [
          e.resumo,
          [e.equipe && `Equipe: ${e.equipe.nome}${e.equipe.membros ? ` (${e.equipe.membros.join(', ')})` : ''}.`, e.local && `Local: ${e.local}.`, `Resultado: ${e.resultado}.`].filter(Boolean).join(' '),
        ],
        images: e.fotos.map(photo),
        links: [{ href: '/conquistas', text: 'Todas as conquistas e competições' }, ...withPage.filter((o) => o !== e).map(eventLink), ...e.links.map((l) => ({ href: l.href, text: l.label }))],
        jsonLd: eventJsonLd(e, url),
      };
    }),
    ...projects.map((p) => {
      const mdImages = [...p.body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)]
        .filter((m) => m[2].startsWith('/'))
        .map((m) => ({ src: m[2], alt: m[1] || p.title }));
      return {
        path: `/projetos/${p.slug}`,
        title: `${p.title} — Ícaro Pinto Lira`,
        description: p.summary || `Projeto ${p.title}, de Ícaro Pinto Lira.`,
        heading: `${p.title}, por Ícaro Pinto Lira`,
        images: [logo(p), ...mdImages, ...(p.slug === 'hiraku-comic-manager' ? HIRAKU_SHOTS : [])].filter(Boolean),
        links: [{ href: '/', text: 'Ícaro Pinto Lira — início' }],
      };
    }),
  ];

  // remove imagens repetidas dentro de cada rota
  for (const r of routes) {
    const seen = new Set();
    r.images = r.images.filter((img) => !seen.has(img.src) && seen.add(img.src));
  }
  return routes;
}
