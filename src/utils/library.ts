import type { Movie } from "../components/MovieModal";
import { getEnvironmentByName } from "../data/environmentCatalogue";

// ======================================================
// STORAGE KEYS
// ======================================================

const STORAGE_KEY = "cinema-club-library";
const ENVIRONMENT_STORAGE_KEY = "cinema-club-environments";
const PLAYLIST_STORAGE_KEY = "cinema-club-playlists";

// ======================================================
// TYPES
// ======================================================

export type CustomPlaylist = {
  id: string;
  name: string;
  description: string;
  movieIds: number[];
  coverMovieId: number | null;
  dateCreated: string;
};

export type LibraryMovie = Movie & {
  watched: boolean;
  dateAdded: string;
  personalRating: number;
  review: string;
  favorite: boolean;
  watchedDate: string;
  environments: string[];
};

type SavedEnvironmentMovie = {
  movie: Movie;
  environments: string[];
};

type EnvironmentCollection = Record<number, SavedEnvironmentMovie>;

// ======================================================
// HELPERS
// ======================================================

function uniqueTags(tags: string[]): string[] {
  const seen = new Set<string>();

  return tags.filter((tag) => {
    const cleaned = tag.trim();
    const key = cleaned.toLowerCase();

    if (!cleaned || seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

export function canonicalEnvironmentName(name: string): string {
  const cleaned = name.trim();
  const catalogueEntry = getEnvironmentByName(cleaned);

  return catalogueEntry?.name ?? cleaned;
}

export function environmentTagsMatch(a: string, b: string): boolean {
  return (
    canonicalEnvironmentName(a).toLowerCase() ===
    canonicalEnvironmentName(b).toLowerCase()
  );
}

// ======================================================
// MAIN MOVIE LIBRARY
// ======================================================

export function getLibrary(): LibraryMovie[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const movies = JSON.parse(saved) as Partial<LibraryMovie>[];

    return movies.map((movie) => ({
      ...movie,
      watched: movie.watched ?? false,
      dateAdded: movie.dateAdded ?? new Date().toISOString(),
      personalRating: movie.personalRating ?? 0,
      review: movie.review ?? "",
      favorite: movie.favorite ?? false,
      watchedDate: movie.watchedDate ?? "",
      environments: uniqueTags(movie.environments ?? []),
    })) as LibraryMovie[];
  } catch {
    return [];
  }
}

function saveLibrary(movies: LibraryMovie[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

export function addToLibrary(movie: Movie) {
  const library = getLibrary();

  if (library.some((item) => item.id === movie.id)) return;

  const newMovie: LibraryMovie = {
    ...movie,
    watched: false,
    dateAdded: new Date().toISOString(),
    personalRating: 0,
    review: "",
    favorite: false,
    watchedDate: "",
    environments: getMovieEnvironments(movie.id),
  };

  saveLibrary([...library, newMovie]);
}

export function removeFromLibrary(id: number) {
  const library = getLibrary();
  saveLibrary(library.filter((movie) => movie.id !== id));
}

export function toggleWatched(id: number) {
  const library = getLibrary();

  saveLibrary(
    library.map((movie) =>
      movie.id === id ? { ...movie, watched: !movie.watched } : movie,
    ),
  );
}

export function updateMovieDetails(id: number, details: Partial<LibraryMovie>) {
  const library = getLibrary();

  saveLibrary(
    library.map((movie) =>
      movie.id === id
        ? {
            ...movie,
            ...details,
            environments: uniqueTags(
              details.environments ?? movie.environments ?? [],
            ),
          }
        : movie,
    ),
  );
}

export function isInLibrary(id: number): boolean {
  return getLibrary().some((movie) => movie.id === id);
}

// ======================================================
// ENVIRONMENT STORAGE
// ======================================================

function getEnvironmentCollection(): EnvironmentCollection {
  try {
    const saved = localStorage.getItem(ENVIRONMENT_STORAGE_KEY);
    if (!saved) return {};

    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return {};

    const collection: EnvironmentCollection = {};
    const library = getLibrary();

    for (const [id, value] of Object.entries(parsed)) {
      const movieId = Number(id);
      if (!Number.isFinite(movieId)) continue;

      // Older format: array of environment tags.
      if (Array.isArray(value)) {
        const libraryMovie = library.find((movie) => movie.id === movieId);

        if (libraryMovie) {
          collection[movieId] = {
            movie: libraryMovie,
            environments: uniqueTags([
              ...(libraryMovie.environments ?? []),
              ...value.filter((tag): tag is string => typeof tag === "string"),
            ]),
          };
        }

        continue;
      }

      // Current format: movie plus environment tags.
      if (value && typeof value === "object") {
        const entry = value as SavedEnvironmentMovie;

        if (
          entry.movie &&
          typeof entry.movie.id === "number" &&
          Array.isArray(entry.environments)
        ) {
          collection[movieId] = {
            movie: entry.movie,
            environments: uniqueTags(
              entry.environments.filter(
                (tag): tag is string => typeof tag === "string",
              ),
            ),
          };
        }
      }
    }

    return collection;
  } catch {
    return {};
  }
}

function saveEnvironmentCollection(collection: EnvironmentCollection) {
  localStorage.setItem(ENVIRONMENT_STORAGE_KEY, JSON.stringify(collection));
}

export function getMovieEnvironments(movieId: number): string[] {
  const saved = getEnvironmentCollection();
  const libraryMovie = getLibrary().find((movie) => movie.id === movieId);

  return uniqueTags([
    ...(libraryMovie?.environments ?? []),
    ...(saved[movieId]?.environments ?? []),
  ]);
}

export function saveMovieEnvironments(movie: Movie, environments: string[]) {
  const cleaned = uniqueTags(environments);
  const collection = getEnvironmentCollection();

  collection[movie.id] = {
    movie,
    environments: cleaned,
  };

  saveEnvironmentCollection(collection);

  const library = getLibrary();

  const updated = library.map((item) =>
    item.id === movie.id ? { ...item, environments: cleaned } : item,
  );

  if (updated.some((item) => item.id === movie.id)) {
    saveLibrary(updated);
  }
}

// ======================================================
// UNIFIED TAGGED MOVIES
// ======================================================

export function getTaggedMovies(): SavedEnvironmentMovie[] {
  const collection = getEnvironmentCollection();
  const library = getLibrary();

  const movies = new Map<number, SavedEnvironmentMovie>();

  Object.values(collection).forEach((entry) => {
    movies.set(entry.movie.id, {
      movie: entry.movie,
      environments: [...entry.environments],
    });
  });

  library.forEach((movie) => {
    const existing = movies.get(movie.id);

    const environments = uniqueTags([
      ...(existing?.environments ?? []),
      ...(movie.environments ?? []),
    ]);

    if (environments.length > 0) {
      movies.set(movie.id, {
        movie,
        environments,
      });
    }
  });

  return Array.from(movies.values()).filter(
    (entry) => entry.environments.length > 0,
  );
}

// ======================================================
// CUSTOM PLAYLISTS
// ======================================================

export function getCustomPlaylists(): CustomPlaylist[] {
  try {
    const saved = localStorage.getItem(PLAYLIST_STORAGE_KEY);
    if (!saved) return [];

    const playlists = JSON.parse(saved);

    if (!Array.isArray(playlists)) return [];

    return playlists
      .filter(
        (playlist): playlist is CustomPlaylist =>
          !!playlist &&
          typeof playlist.id === "string" &&
          typeof playlist.name === "string",
      )
      .map((playlist) => ({
        ...playlist,
        description: playlist.description ?? "",
        movieIds: Array.isArray(playlist.movieIds)
          ? playlist.movieIds.filter(
              (id: unknown): id is number => typeof id === "number",
            )
          : [],
        coverMovieId: playlist.coverMovieId ?? null,
        dateCreated: playlist.dateCreated ?? new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

function saveCustomPlaylists(playlists: CustomPlaylist[]) {
  try {
    localStorage.setItem(PLAYLIST_STORAGE_KEY, JSON.stringify(playlists));
    return true;
  } catch (error) {
    console.error("Unable to save playlists:", error);
    return false;
  }
}

function generatePlaylistId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `playlist-${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 11)}`;
}

export function createPlaylist(
  name: string,
  description: string,
): CustomPlaylist | null {
  const cleanedName = name.trim();

  if (!cleanedName) return null;

  const playlist: CustomPlaylist = {
    id: generatePlaylistId(),
    name: cleanedName,
    description: description.trim(),
    movieIds: [],
    coverMovieId: null,
    dateCreated: new Date().toISOString(),
  };

  const playlists = getCustomPlaylists();

  const saved = saveCustomPlaylists([...playlists, playlist]);

  return saved ? playlist : null;
}

export function updatePlaylist(id: string, updates: Partial<CustomPlaylist>) {
  const playlists = getCustomPlaylists();

  saveCustomPlaylists(
    playlists.map((playlist) =>
      playlist.id === id ? { ...playlist, ...updates } : playlist,
    ),
  );
}

export function deletePlaylist(id: string) {
  const playlists = getCustomPlaylists();

  saveCustomPlaylists(playlists.filter((playlist) => playlist.id !== id));
}

export function addMovieToPlaylist(playlistId: string, movieId: number) {
  const playlists = getCustomPlaylists();

  saveCustomPlaylists(
    playlists.map((playlist) => {
      if (playlist.id !== playlistId) return playlist;

      const movieIds = playlist.movieIds.includes(movieId)
        ? playlist.movieIds
        : [...playlist.movieIds, movieId];

      return {
        ...playlist,
        movieIds,
        coverMovieId: playlist.coverMovieId ?? movieId,
      };
    }),
  );
}

export function removeMovieFromPlaylist(playlistId: string, movieId: number) {
  const playlists = getCustomPlaylists();

  saveCustomPlaylists(
    playlists.map((playlist) => {
      if (playlist.id !== playlistId) return playlist;

      const movieIds = playlist.movieIds.filter((id) => id !== movieId);

      return {
        ...playlist,
        movieIds,
        coverMovieId:
          playlist.coverMovieId === movieId
            ? (movieIds[0] ?? null)
            : playlist.coverMovieId,
      };
    }),
  );
}
// Update playlist cover
export function setPlaylistCover(playlistId: string, movieId: number) {
  updatePlaylist(playlistId, {
    coverMovieId: movieId,
  });
}

// Reorder playlist movies
export function reorderPlaylistMovies(playlistId: string, movieIds: number[]) {
  updatePlaylist(playlistId, {
    movieIds,
  });
}
