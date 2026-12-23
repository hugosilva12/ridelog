# RIDELOG — Every road tells a story

A social platform for motorcycle travel: trip diary with maps, photos, place reviews, a garage, statistics and a community. This MVP is **100% front-end** — no backend, no paid services, no API keys.

Demo scenario: **Sean Slater (@seanontheroad)** riding through Thailand on a Honda CRF300L — *Lost in Thailand 🇹🇭*.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · React Router · Framer Motion · Lucide · React-Leaflet + OpenStreetMap · Zustand · React Hook Form + Zod · date-fns · Recharts · IndexedDB (`idb`) · PWA (`vite-plugin-pwa`) · Vitest.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run lint      # oxlint
npm run test      # vitest
npm run build     # tsc + vite build  -> dist/
npm run preview   # serve the production build
```

On the login page use **"Try as Sean"**. Sample accounts (e.g. `sean@ridelog.app`) accept the password `ridelog123` (mock authentication).

## Languages

English (default), Portuguese and Thai. Switch with the PT / EN / TH control in the sidebar or the landing page header; the choice is saved in `localStorage`.

- UI strings live in `src/i18n/locales/*.ts` as `{ pt, en, th }` entries and are merged automatically. Use `t('key', { vars })` in components.
- Dates and numbers follow the active language.
- Demo content (posts, diaries, reviews) is written in English and is not translated.

## Architecture

```
src/
  types/          domain model (Dataset, Trip, TripEntry, Post, Review…)
  data/           JSON seeds (users, trips, tripEntries, places, reviews, posts…, routes.geojson)
  repositories/   DataGateway (LocalGateway / RestGateway), seed loader, photoStore (IndexedDB)
  services/       pure business logic: stats, currency, validation (Zod), backup, queries, feed, explore
  stores/         Zustand: dataStore (actions + persistence), authStore (mock), uiStore (toasts/confirm)
  i18n/           translation helper + locale dictionaries
  components/     UI kit, layout, map, trips, feed, garage, reviews…
  pages/          one lazy-loaded page per route
```

UI and logic are kept apart: components read through `useDb()` and write through `dataStore` actions. Domain logic (statistics, filters, validation) lives in `services/` and is unit tested.

## Persistence

- **Seeds** — the files in `src/data/*.json` are the initial state. A static app cannot rewrite them, so on first use they are loaded and copied into `localStorage` (`ridelog:dataset`, versioned by `DATA_VERSION`). When `DATA_VERSION` increases, stored data from older versions is replaced by the fresh seed.
- **Changes** (posts, likes, comments, diary entries, expenses, reviews…) are saved to `localStorage` (debounced) and survive a refresh.
- **Uploaded photos** are compressed (max 1600 px) and stored in **IndexedDB**; records keep an `idb:<id>` reference.
- **Session** is a mock stored in `localStorage`. Passwords of accounts created in the app are kept only as a SHA-256 hash, never as plain text.
- **Settings → Data**: export JSON (includes local photos), import JSON (Zod validation + referential integrity checks), reset demo data.
- **Moving to a REST API** — stores depend only on the `DataGateway` interface (`src/repositories/gateway.ts`). A `RestGateway` skeleton exists; swap the exported `gateway` instance to enable it. Components do not change.

## Maps

React-Leaflet with standard OpenStreetMap tiles and visible attribution, following the OSM tile usage policy (no bulk prefetching, no offline tile caching). Routes come from a local demo GeoJSON when available; otherwise the line between stops is labelled **approximate route**. Distances shown are always the **recorded** kilometres from diary entries — never straight-line estimates.

## PWA and offline

Web manifest, icons and a service worker (app shell and local photos cached). All local data and photos work offline; map tiles need a connection.

## Deploy

**Vercel** — import the repository (Vite framework preset). `vercel.json` rewrites every route to `index.html`, so deep links work after a refresh.

**Netlify** — build command `npm run build`, publish directory `dist`. `public/_redirects` (`/* /index.html 200`) handles SPA routes.

## Credits

Photos: Unsplash (Unsplash License). Maps © OpenStreetMap contributors. Exchange rates are **demonstration values** (mock). All users, trips and texts are fictional.
