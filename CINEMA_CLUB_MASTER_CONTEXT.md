# Cinema Club Master Context

Last updated: 2026-11-27

## 1. Current Project Architecture

Cinema Club is a client-side React + TypeScript film journal and discovery app built with Vite and Tailwind CSS.

- **Framework:** React 19 with TypeScript
- **Build/tooling:** Vite 7, TypeScript 5.8, ESLint 10
- **Styling:** Tailwind CSS 4 through `@tailwindcss/vite`, plus global CSS in `src/index.css`
- **Icons:** `lucide-react`
- **Primary data source:** TMDB through a Vite development proxy at `/api/tmdb`
- **Persistence:** Browser `localStorage`; no backend or database
- **Navigation:** In-app view switching through `activeNav`; no router dependency
- **Visual direction:** Dark cinematic interface with gold accents, serif italics, modal overlays, and responsive grids

### Runtime data flow

1. `src/pages/Discover.tsx` requests popular/search results from TMDB.
2. `src/components/MovieModal.tsx` displays movie details and personal metadata.
3. `src/utils/library.ts` persists library movies and separate environment tags.
4. `src/pages/LibraryPage.tsx` reads and updates watchlist, watched, and removal state.
5. `src/pages/Playlists.tsx` matches tagged movies to destinations and atmospheres.
6. TMDB movie keywords are translated into environment tags by `src/data/environmentKeywords.ts`.

## 2. Files Created or Modified

This document was created on 2026-11-27.

### Application entry and shell

- `index.html`
- `src/main.tsx`
- `src/App.tsx`
- `src/App.css`
- `src/index.css`
- Production build baseline was restored after removing duplicated utility declarations

### Pages

- `src/pages/Discover.tsx` - TMDB popular/search discovery, genre loading/filtering, and movie selection
- `src/pages/LibraryPage.tsx` - personal library, filters, watched state, and removal
- `src/pages/Playlists.tsx` - destination and atmosphere collections matched against tagged movies

### Components

- `src/components/MovieModal.tsx` - movie details, personal rating/review/favourite/watched fields, and environment editing
- `src/components/MovieModal.tsx` was recently expanded with searchable, category-filterable environment catalogue suggestions

### Data

- `src/data/atmospheres.ts` - 8 atmosphere collections
- `src/data/destinations.ts` - 10 destination collections
- `src/data/environmentKeywords.ts` - TMDB keyword-to-environment mappings
- `src/data/environmentKeywords.ts` was recently expanded with catalogue-backed normalization, explicit TMDB-to-catalogue aliases, exact catalogue matching, and multi-word catalogue-name matching
- `src/data/environmentCatalogue.ts` - master environment catalogue and search/filter helpers

### Utilities and configuration

- `src/utils/library.ts` - `localStorage` library and environment-tag persistence
- `src/utils/library.ts` was recently expanded with unique/canonical environment tag helpers, backward-compatible environment storage, tag synchronization, and unified tagged-movie retrieval
- `src/utils/library.ts` was cleaned to remove duplicated imports, types, movie-library functions, environment-storage functions, and `getTaggedMovies`; the file now retains one implementation of each function plus custom playlist support
- `vite.config.ts` - React/Tailwind plugins and `/api/tmdb` proxy
- `api/tmdb.js` - Vercel Node.js function for TMDB production API requests
- `vercel.json` - Vite build and `dist` output configuration for Vercel
- `vercel.json` rewrites `/api/tmdb/:path*` to the concrete `/api/tmdb` function, passing the TMDB endpoint in a `path` query parameter
- `api/tmdb.js` forwards the rewritten endpoint and remaining query parameters to TMDB
- `package.json`
- `eslint.config.js`
- `tsconfig.json`
- `tsconfig.app.json`
- `tsconfig.node.json`
- `README.md`

### Static assets

- `public/favicon.svg`
- `public/icons.svg`
- `src/assets/hero.png`
- `src/assets/react.svg`
- `src/assets/vite.svg`

## 3. Completed Features

- Responsive application shell with desktop and mobile navigation
- Home page with:
  - Static nightly movie picker
  - Destination cards
  - Featured movie cards
  - Create-playlist call-to-action
- TMDB popular-movie loading and movie title search
- Discover now includes HTTP status and response details when movie requests fail
- Movie details modal
- Personal library with add/remove behavior
- Watchlist and watched filters
- Personal 1-5 star rating
- Personal review text
- Favourite flag
- Watched date tracking
- Environment tag selection and custom environment entry
- Automatic environment suggestions from TMDB keywords
- Searchable environment catalogue in the movie modal
- Environment category filtering in the movie modal
- TMDB genre loading and single-genre filtering in Discover
- Multiple genre selection in Discover, with independently toggled genre pills and comma-separated `with_genres` TMDB requests
- Catalogue-backed automatic TMDB keyword mapping that emits only environment names found in the master catalogue
- Current environment-tag chips in the movie modal and direct custom/catalogue tag selection
- Separate environment persistence for movies that are not in the library
- Destination and atmosphere collection browsing
- Matching-movie counts and matching-movie popups
- Library statistics for total, watched, and to-watch counts
- Custom playlist persistence and library/playlist utility functions
- Verified production build after utility duplication cleanup

## 3A. Significant Work In Progress

- **Making tags link to the Playlists page:** Environment tags are not yet routed or linked to matching destinations/atmospheres as navigation actions. The keyword and catalogue work is now more reliable, but no tag-to-playlist navigation implementation exists.
- **Additional started work:** The exact third item is not currently recalled. It should not be guessed or documented as fact until identified.

## 4. Outstanding Tasks

### Build and lint blockers

- Restore a clean lint run (`npm run lint`) and resolve any remaining ESLint findings.
- Review whether React effect/lifecycle warnings remain after recent feature additions.

### Deployment

- Vercel deployment requires `TMDB_READ_ACCESS_TOKEN` to be configured in the Vercel project environment settings.
- Production TMDB requests now pass through `api/tmdb.js` via an explicit Vercel rewrite instead of relying on Vite's development-only proxy.
- The Vite build and Vercel output directory are explicitly configured in `vercel.json`.
- The Home page's sample movies are currently hard-coded; actual TMDB requests occur in Discover and movie keyword lookup.
- Discover reports the HTTP status/body for failed movie requests to make deployment errors diagnosable.

### Product features

- Make environment tags in `src/components/MovieModal.tsx` and library/movie views navigate or link to matching entries on `src/pages/Playlists.tsx`, while preserving the modal or appropriate return state.
- Replace the static home-page movie and destination data with real catalogue-backed or TMDB-backed data.
- Wire "Create a playlist" and Home "Explore all" actions.
- Make home destination recommendations return matching movies instead of a placeholder message.
- Replace static random selection with a data-backed movie recommendation mechanism.
- Improve catalogue search UX; the current modal displays only the first 40 catalogue suggestions.
- Review and broaden TMDB keyword mappings.
- Add data migration/validation if existing `localStorage` schemas change.
- Replace or supplement `localStorage` if cross-device/cloud persistence is desired.

## 5. Important Code Decisions

- **Library storage key:** `cinema-club-library`
- **Environment storage key:** `cinema-club-environments`
- **Dual storage model:** Environment tags are stored independently so tags can exist before a movie is added to the library.
- **Backward compatibility:** `getEnvironmentCollection()` accepts an older environment format that stored only an array of tags.
- **Default normalization:** Missing personal fields are normalized with safe defaults in `getLibrary()`.
- **TMDB proxy:** Browser requests use `/api/tmdb`; Vite rewrites them to TMDB `/3` and uses `TMDB_READ_ACCESS_TOKEN` for authorization.
- **Vercel proxy path handling:** Use a concrete root `api/tmdb.js` function and explicit rewrite for `/api/tmdb/:path*`; the handler reads its endpoint from `path`, validates path segments, and forwards remaining query parameters.
- **Genre filtering:** Discover supports multiple independently toggled genre IDs. Selected IDs are joined with commas and passed as TMDB `with_genres`; headings and filters display all active genre names.
- **TMDB keyword mapping:** Keywords are normalized before matching. Mapping is constrained to names that exist in `ENVIRONMENT_CATALOGUE`, preventing arbitrary TMDB terms from becoming catalogue tags.
- **Keyword alias strategy:** `KEYWORD_ALIASES` maps TMDB terminology and nationality/place phrases to one or more canonical catalogue names.
- **Keyword fallback:** Exact catalogue matches and multi-word catalogue names contained in longer TMDB keywords are also resolved, while broad one-word catalogue matches are avoided.
- **Environment tags:** Catalogue tags are canonicalized when matching, but custom tags remain valid strings.
- **Tag navigation:** Environment tags are currently display/edit elements only and do not yet navigate to a preselected Playlists collection.
- **Environment matching:** Destination and atmosphere cards match tags case-insensitively.
- **Environment catalogue:** Tags contain a name, category, and aliases; aliases are currently empty but supported for future synonyms.
- **Client-only state:** Library and tag data do not currently synchronize across devices or tabs via a backend.

## 6. Current Catalogue Contents

### Master environment catalogue

The master catalogue contains **1,267 environment tags** across **15 categories**.

| Category          |     Count |
| ----------------- | --------: |
| Continent         |         7 |
| Country           |       197 |
| Region            |        78 |
| City              |       217 |
| Natural Landscape |        85 |
| Water             |        90 |
| Weather           |        90 |
| Lighting          |        38 |
| Architecture      |        88 |
| Urban             |        88 |
| Lifestyle         |        95 |
| Historical        |        54 |
| Fictional         |        60 |
| Space             |        48 |
| Other             |        32 |
| **Total**         | **1,267** |

The catalogue exports:

- `ENVIRONMENT_CATALOGUE`
- `searchEnvironmentCatalogue(query)`
- `getEnvironmentsByCategory(category)`
- `getEnvironmentByName(name)`
- `getEnvironmentCategories()`
- `getEnvironmentCatalogueCount()`

### Curated destination collections

There are **10** destinations in `DESTINATIONS`:

- New York City
- Tokyo
- Scottish Highlands
- The Desert
- Outer Space
- Rainy European Cities
- Deep Forests
- Medieval Worlds
- Africa
- American Road Trips

### Curated atmosphere collections

There are **8** atmospheres in `ATMOSPHERES`:

- Somewhere Cold
- Somewhere Isolated
- Neon Nights
- Deep Wilderness
- Rainy Days
- Golden Horizons
- Otherworldly
- Small Town Life

## 7. Exact Next Development Step

ReCommit and deploy the concrete `api/tmdb.js` function plus its rewrite in `vercel.json` to the connected `cinema-club` branch. Confirm the deployment lists `/api/tmdb` as a function and test Discover's popular-movies request. If it still fails, inspect the function invocation logs and expanded error message, and confirm `TMDB_READ_ACCESS_TOKEN` is configured in the Vercel Production environment before proceeding with tag-to-Playlists navigation.
