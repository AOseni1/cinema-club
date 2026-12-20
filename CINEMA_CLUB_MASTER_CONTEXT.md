# Cinema Club Master Context

Last updated: 2026-12-20

## 1. Current Project Architecture

Cinema Club is a client-side React + TypeScript film journal and discovery app built with Vite and Tailwind CSS.

- **Framework:** React 19 with TypeScript
- **Build/tooling:** Vite 7, TypeScript 5.8, ESLint 10
- **Styling:** Tailwind CSS 4 through `@tailwindcss/vite`, plus global CSS in `src/index.css`
- **Icons:** `lucide-react`
- **Primary data source:** TMDB through a Vite development proxy at `/api/tmdb`
- **Destination recommendations:** TMDB title/keyword searches and keyword-based discover results
- **Random discovery:** Home “Roll the dice” fetches a popular TMDB movie and falls back to the static featured collection
- **Production API:** The `/api/tmdb/:path*` rewrite forwards to a concrete Vercel `api/tmdb.js` function
- **Static discoverability:** `index.html` includes rich title, description, Open Graph, Twitter card, robots, theme, and WebApplication JSON-LD metadata plus a fallback homepage summary in `#root`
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
7. Environment tags can route from Discover, the library, and movie modals into matching Playlists collections.
8. `src/pages/DestinationRecommendations.tsx` searches TMDB by destination name and environment terms.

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
- `src/pages/DestinationRecommendations.tsx` - TMDB-backed destination recommendation results
- `src/App.tsx` owns in-app navigation, environment selection, and return-navigation state

### Components

- `src/components/MovieModal.tsx` - movie details, personal rating/review/favourite/watched fields, and environment editing
- `src/components/MovieModal.tsx` was recently expanded with searchable, category-filterable environment catalogue suggestions

### Data

- `src/data/atmospheres.ts` - 8 atmosphere collections
- `src/data/destinations.ts` - 10 destination collections
- `src/data/destinations.ts` now includes Unsplash destination imagery and environment matching terms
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
  - Editorial hero layout
  - TMDB-backed “Roll the dice” random popular-movie picker
  - Featured-movie selection and static fallback collection
  - Destination cards with Unsplash imagery
  - Featured movie cards
  - Create-playlist call-to-action
- Destination recommendation pages that combine TMDB title searches, exact keyword searches, and keyword-based discovery
- Destination requests use direct TMDB proxy routes and cancel after 12 seconds, with an in-place retry action
- Unsplash destination imagery with gradient fallbacks
- TMDB popular-movie loading and movie title search
- Discover initial genres and popular movies load independently, with 12-second request cancellation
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
- Environment-tag navigation from Discover, library cards, and movie modals into matching destination or atmosphere collections
- Return-to-origin navigation after leaving the Playlists page through an environment tag
- Playlist selected-environment context, matching collection detection, direct tagged-movie results, and movie removal/refresh handling
- Concrete Vercel TMDB serverless function and `/api/tmdb/:path*` rewrite
- Improved TMDB poster and image fallback handling
- Verified production build after utility duplication cleanup
- Build verification completed on 2026-12-20 with `npm run build`
- Discover lint verification completed on 2026-12-20 with `npm run lint`
- Destination loading and route verification completed on 2026-12-20 with lint and production build

## 3A. Significant Work In Progress

- **Deployment verification:** The concrete Vercel API route is implemented, but a live TMDB request/deployment environment check has not been recorded in this document.

## 4. Outstanding Tasks

### Resolved build and lint work

- The Discover mount-only async effect now loads genres and popular movies without synchronous state updates.
- The unused initial-load genre helper was removed.
- `npm run lint` and `npm run build` pass as of 2026-12-20.

### Deployment

- Vercel deployment requires `TMDB_READ_ACCESS_TOKEN` to be configured in the Vercel project environment settings.
- Production TMDB requests now pass through `api/tmdb.js` via an explicit Vercel rewrite instead of relying on Vite's development-only proxy.
- The Vite build and Vercel output directory are explicitly configured in `vercel.json`.
- The Home featured collection remains partly hard-coded, while “Roll the dice” performs live TMDB popular-movie requests.
- Discover reports the HTTP status/body for failed movie requests to make deployment errors diagnosable.
- Confirm that `TMDB_READ_ACCESS_TOKEN` is available in the Vercel environment and verify the production `/api/tmdb` endpoint from the deployed app.

### Product features

- Replace the remaining static home-page featured-movie data with a broader catalogue-backed or TMDB-backed collection.
- Wire the Home "Explore all" action.
- Improve destination recommendation ranking and relevance beyond title/keyword matching.
- Improve random-movie filtering and avoid repeated selections.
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
- **Tag navigation:** Environment tags in Discover, library cards, and movie modals route to Playlists through `onExploreEnvironment`; Playlists derives matching destinations/atmospheres and displays direct environment matches.
- **Return navigation:** `App.tsx` remembers the originating navigation state and Playlists' Back action restores it while clearing the selected environment.
- **Environment matching:** Destination and atmosphere cards match tags case-insensitively.
- **Destination imagery:** Each destination uses a remote Unsplash image; the card retains a gradient fallback if no image is present.
- **Destination recommendations:** `DestinationRecommendations.tsx` deduplicates title and exact-keyword matches, adds high-rated TMDB keyword discovery results, sorts by rating, and limits the result set to 40 films.
- **Destination recommendation requests:** Uses direct `/api/tmdb/search/movie`, `/api/tmdb/search/keyword`, and `/api/tmdb/discover/movie` routes, with a 12-second cancellation timeout and retry action.
- **Random discovery:** “Roll the dice” requests the TMDB popular endpoint and chooses a random result; failures return a static local movie fallback.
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

Verify a live deployment with `TMDB_READ_ACCESS_TOKEN` configured and test `/api/tmdb/movie/popular`, destination search/keyword requests, and destination discover requests. Continue with remaining static Home content and recommendation ranking improvements.
