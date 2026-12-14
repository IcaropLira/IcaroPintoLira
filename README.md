# Hiraku Portfolio

Site pessoal em React + TypeScript (Vite). O conteúdo vive em arquivos Markdown.

## Rodar

    npm install
    npm run dev
    npm run build

## Conteúdo

- `content/about.md`: texto do topo.
- `content/projects/*.md`: um arquivo por projeto; o corpo vira a página completa em `/projetos/<slug>`.

Frontmatter: `title`, `summary`, `category` (setup | apps | competitiva), `repo`, `logo` (arquivo em `public/assets`), `featured` (true/false), `order`, `stack`; para extensões, `chrome` e `firefox` (links das lojas, viram botões "Instalar").
Para tirar um projeto da home, use `featured: false`. Para criar um novo, crie um `.md`; nenhum código muda.

Categoria `edificacoes`: projetos do tempo do técnico em Edificações, no IF. A seção "Do tempo de IF" aparece na home sozinha quando existir pelo menos um `.md` com `category: edificacoes`.

## Conquistas e competições

Tudo fica em `content/conquistas.json` (o site e o SEO leem o mesmo arquivo). Para adicionar um evento:

1. Coloque as fotos em `public/assets/competicoes/` com o nome no arquivo, por exemplo `icaro-pinto-lira-<evento>-<ano>-<detalhe>.jpg` (o nome do arquivo ajuda o Google Imagens).
2. Inclua um item em `eventos`:
   - `tipo`: `conquista` (medalha/prêmio) ou `participacao` (aparece em "Competições").
   - `pagina`: `galeria` gera a página `/conquistas/<slug>`; `nenhuma` mostra só o cartão (sem foto, por exemplo).
   - `instituicao`: `UFCG` ou `IF`.
   - `fotos`: `src`, `w`, `h` (tamanho real em pixels), `alt` (descrição com o meu nome) e `legenda`. A primeira foto é a capa.
3. `npm run build`: o sitemap, o HTML pré-renderizado e o JSON-LD de cada página são gerados sozinhos.

## SEO

- `scripts/seo-routes.mjs` monta, para cada rota, título, descrição, imagens e JSON-LD (ProfilePage na home, CollectionPage em /conquistas, ImageGallery em cada competição).
- `scripts/prerender.mjs` grava `dist/<rota>/index.html` com esse conteúdo já no HTML e um `404.html` com `noindex`.
- Depois de publicar, reenvie `https://icaropintolira.vercel.app/sitemap.xml` no Google Search Console e peça indexação da home e de `/conquistas`.

## Deploy

Vercel (Vite, build `npm run build`, saída `dist`). O `vercel.json` já faz o rewrite das rotas.
# IcaroPintoLira
