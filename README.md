# RIDELOG — Every road tells a story

Plataforma social de viagens de mota: diário de viagem com mapa, fotografias, avaliações de lugares, garagem, estatísticas e comunidade. MVP **100 % front-end**, sem backend, sem serviços pagos e sem API keys.

Cenário de demonstração: **Sean Slater (@seanontheroad)**, a explorar a Tailândia numa Honda CRF300L — *Lost in Thailand 🇹🇭*.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · React Router · Framer Motion · Lucide · React-Leaflet + OpenStreetMap · Zustand · React Hook Form + Zod · date-fns · Recharts · IndexedDB (`idb`) · PWA (`vite-plugin-pwa`) · Vitest.

## Executar localmente

```bash
npm install
npm run dev       # http://localhost:5173
npm run lint      # oxlint
npm run test      # vitest
npm run build     # tsc + vite build  -> dist/
npm run preview   # servir o build
```

Na página de login usa **“Experimentar como Sean”**. Contas de exemplo (ex.: `sean@ridelog.app`) aceitam a password `ridelog123` (autenticação simulada).

## Arquitetura

```
src/
  types/          modelo de domínio (Dataset, Trip, TripEntry, Post, Review…)
  data/           seeds JSON (users, trips, tripEntries, places, reviews, posts…, routes.geojson)
  repositories/   DataGateway (LocalGateway / RestGateway), seed loader, photoStore (IndexedDB)
  services/       lógica de negócio pura: stats, currency, validation (Zod), backup, queries, feed, explore
  stores/         Zustand: dataStore (ações + persistência), authStore (mock), uiStore (toasts/confirm)
  components/     ui kit, layout, map, trips, feed, garage, reviews…
  pages/          uma página por rota (lazy)
```

Separação UI / lógica: os componentes só leem do `useDb()` e escrevem através de ações do `dataStore`; a lógica de domínio (estatísticas, filtros, validação) vive em `services/` e é testada.

## Persistência

- **Seeds**: os ficheiros `src/data/*.json` são o estado inicial. Uma app estática não consegue reescrevê-los; por isso, na primeira utilização são carregados e copiados para `localStorage` (`ridelog:dataset`, versionado por `DATA_VERSION`).
- **Alterações** (posts, gostos, comentários, registos, despesas, avaliações…) persistem em `localStorage` (debounce) e sobrevivem ao refresh.
- **Fotografias carregadas** pelo utilizador são comprimidas (≤1600 px) e guardadas em **IndexedDB**; os registos guardam a referência `idb:<id>`.
- **Sessão** mock em `localStorage`; passwords de contas registadas guardam-se apenas como hash SHA-256 (nunca texto simples).
- **Definições → Dados**: exportar JSON (inclui fotos locais), importar JSON (validação Zod + integridade referencial), repor dados de demonstração.
- **Migração para API REST**: os stores dependem apenas da interface `DataGateway` (`src/repositories/gateway.ts`). Existe um esqueleto `RestGateway`; para o ativar basta trocar a instância exportada `gateway`. Os componentes não mudam.

## Mapas

React-Leaflet com tiles standard do OpenStreetMap, com atribuição visível (política de utilização do OSM respeitada: sem pré-carregamento em massa, sem cache offline de tiles). Percursos: GeoJSON local de demonstração quando existe; caso contrário a ligação entre paragens é identificada como **percurso aproximado**. Os quilómetros apresentados são sempre os **registados** nos momentos do diário — nunca distâncias em linha reta.

## PWA e offline

Manifest + ícones + service worker (app shell e fotografias locais em cache). Todos os dados e fotografias locais funcionam offline; os tiles do mapa exigem ligação.

## Publicar

**Vercel** — importar o repositório (framework Vite). `vercel.json` já reescreve todas as rotas para `index.html`.

**Netlify** — build `npm run build`, publish `dist`. `public/_redirects` (`/* /index.html 200`) trata das rotas SPA após refresh.

## Créditos

Fotografias: Unsplash (licença Unsplash). Mapas © OpenStreetMap contributors. Taxas de câmbio **demonstrativas** (mock). Todos os utilizadores, viagens e textos são fictícios.
