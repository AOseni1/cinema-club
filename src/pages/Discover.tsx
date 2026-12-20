import { useEffect, useState } from "react";
import { Search, Star, Loader2, SlidersHorizontal, X } from "lucide-react";
import MovieModal, { type Movie } from "../components/MovieModal";

type MovieResponse = {
  results: Movie[];
};

type Genre = {
  id: number;
  name: string;
};

type DiscoverProps = {
  onExploreEnvironment?: (environment: string) => void;
};

function Discover({ onExploreEnvironment }: DiscoverProps) {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingGenres, setLoadingGenres] = useState(true);
  const [error, setError] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Load movies using search and multiple genre filters
  async function loadMovies(
    searchTerm = query,
    genreIds: string[] = selectedGenres,
  ) {
    setLoading(true);
    setError("");

    try {
      let url: string;

      if (genreIds.length > 0) {
        const params = new URLSearchParams({
          with_genres: genreIds.join(","),
          sort_by: "popularity.desc",
        });

        if (searchTerm.trim()) {
          params.set("with_text_query", searchTerm.trim());
        }

        url = `/api/tmdb/discover/movie?${params.toString()}`;
      } else if (searchTerm.trim()) {
        url = `/api/tmdb/search/movie?query=${encodeURIComponent(
          searchTerm.trim(),
        )}`;
      } else {
        url = "/api/tmdb/movie/popular";
      }

      const response = await fetch(url);

      if (!response.ok) {
        const details = await response.text();
        throw new Error(
          `Could not load movies (${response.status})${details ? `: ${details}` : ""}`,
        );
      }

      const data: MovieResponse = await response.json();
      setMovies(data.results ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Submit text search
  function searchMovies(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadMovies(query, selectedGenres);
  }

  // Toggle individual genres
  function handleGenreChange(genreId: string) {
    const updatedGenres = selectedGenres.includes(genreId)
      ? selectedGenres.filter((id) => id !== genreId)
      : [...selectedGenres, genreId];

    setSelectedGenres(updatedGenres);
    loadMovies(query, updatedGenres);
  }

  // Clear all filters
  function clearFilters() {
    setQuery("");
    setSelectedGenres([]);
    loadMovies("", []);
  }

  useEffect(() => {
    let cancelled = false;
    const genresController = new AbortController();
    const moviesController = new AbortController();
    const genresTimeout = window.setTimeout(
      () => genresController.abort(),
      12_000,
    );
    const moviesTimeout = window.setTimeout(
      () => moviesController.abort(),
      12_000,
    );

    async function loadInitialGenres() {
      try {
        const response = await fetch("/api/tmdb/genre/movie/list", {
          signal: genresController.signal,
        });

        if (cancelled) return;

        if (response.ok) {
          const data: { genres: Genre[] } = await response.json();
          setGenres(data.genres ?? []);
        } else {
          console.error("Genre loading failed:", response.status);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Genre loading failed:", err);
        }
      } finally {
        window.clearTimeout(genresTimeout);
        if (!cancelled) setLoadingGenres(false);
      }
    }

    async function loadInitialMovies() {
      try {
        const response = await fetch("/api/tmdb/movie/popular", {
          signal: moviesController.signal,
        });

        if (cancelled) return;

        if (response.ok) {
          const data: MovieResponse = await response.json();
          setMovies(data.results ?? []);
        } else {
          const details = await response.text();
          setError(
            `Could not load movies (${response.status})${details ? `: ${details}` : ""}`,
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Movie loading failed:", err);
          setError(
            err instanceof DOMException && err.name === "AbortError"
              ? "Movie loading timed out. Please try again."
              : err instanceof Error
                ? err.message
                : "Something went wrong.",
          );
        }
      } finally {
        window.clearTimeout(moviesTimeout);
        if (!cancelled) setLoading(false);
      }
    }

    void loadInitialGenres();
    void loadInitialMovies();

    return () => {
      cancelled = true;
      window.clearTimeout(genresTimeout);
      window.clearTimeout(moviesTimeout);
      genresController.abort();
      moviesController.abort();
    };
  }, []);

  const selectedGenreNames = genres
    .filter((genre) => selectedGenres.includes(String(genre.id)))
    .map((genre) => genre.name);

  const genreHeading =
    selectedGenreNames.length > 0
      ? `${selectedGenreNames.join(" + ")} Movies`
      : "";

  return (
    <div>
      {/* Heading */}
      <div className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#c49a5a]">
          Find your next favourite
        </p>

        <h2 className="text-4xl font-light md:text-5xl">
          Discover{" "}
          <span className="font-serif italic text-[#c49a5a]">movies.</span>
        </h2>

        <p className="mt-4 text-sm text-white/45">
          Search thousands of films and find something worth watching.
        </p>
      </div>

      {/* Search */}
      <form onSubmit={searchMovies} className="mb-5">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 focus-within:border-[#c49a5a]/60">
          <Search className="shrink-0 text-[#c49a5a]" size={20} />

          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for a movie..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#c49a5a] px-5 py-2 text-sm font-semibold text-black transition hover:bg-[#dfbd85] disabled:opacity-50"
          >
            Search
          </button>
        </div>
      </form>

      {/* Genre Filters */}
      <div className="mb-10 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-[#c49a5a]" />

            <h3 className="text-xs uppercase tracking-[0.2em] text-white/60">
              Explore by genre
            </h3>
          </div>

          {(selectedGenres.length > 0 || query) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-white/40 transition hover:text-[#d4ad70]"
            >
              <X size={13} />
              Clear filters
            </button>
          )}
        </div>

        {loadingGenres ? (
          <p className="text-xs text-white/40">Loading genres...</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedGenres([]);
                loadMovies(query, []);
              }}
              className={`rounded-full border px-4 py-2 text-xs transition ${
                selectedGenres.length === 0
                  ? "border-[#c49a5a] bg-[#c49a5a]/15 text-[#d4ad70]"
                  : "border-white/10 text-white/50 hover:border-[#c49a5a]/50 hover:text-white"
              }`}
            >
              All Genres
            </button>

            {genres.map((genre) => {
              const genreId = String(genre.id);
              const isSelected = selectedGenres.includes(genreId);

              return (
                <button
                  key={genre.id}
                  onClick={() => handleGenreChange(genreId)}
                  aria-pressed={isSelected}
                  className={`rounded-full border px-4 py-2 text-xs transition ${
                    isSelected
                      ? "border-[#c49a5a] bg-[#c49a5a]/15 text-[#d4ad70]"
                      : "border-white/10 text-white/50 hover:border-[#c49a5a]/50 hover:text-white"
                  }`}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
        )}

        {selectedGenreNames.length > 0 && (
          <p className="mt-4 text-xs text-[#d4ad70]">
            Exploring {selectedGenreNames.join(" + ")} movies
          </p>
        )}
      </div>

      {/* Results heading */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-light">
            {genreHeading ||
              (query.trim() ? "Search results" : "Popular right now")}
          </h3>

          {query.trim() && selectedGenreNames.length > 0 && (
            <p className="mt-1 text-xs text-white/40">
              Searching for "{query}" in {selectedGenreNames.join(" + ")}
            </p>
          )}
        </div>

        <span className="text-xs text-white/40">{movies.length} movies</span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-[#c49a5a]" size={32} />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="py-10 text-center text-sm text-red-400">{error}</p>
      )}

      {/* Movies */}
      {!loading && !error && (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {movies.map((movie) => (
            <button
              key={movie.id}
              type="button"
              onClick={() => setSelectedMovie(movie)}
              className="group min-w-0 text-left"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-white/5">
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={`${movie.title} poster`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-sm text-white/40">
                    No poster available
                  </div>
                )}

                <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/80 px-2 py-1 text-xs text-[#d4ad70]">
                  <Star size={12} fill="currentColor" />
                  {movie.vote_average.toFixed(1)}
                </div>
              </div>

              <h4 className="mt-3 text-sm font-medium leading-5">
                {movie.title}
              </h4>

              <p className="mt-1 text-xs text-white/40">
                {movie.release_date
                  ? movie.release_date.substring(0, 4)
                  : "Release date unknown"}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Empty results */}
      {!loading && !error && movies.length === 0 && (
        <p className="py-16 text-center text-white/40">
          No movies found. Try another search or genre.
        </p>
      )}

      {/* Movie Details Modal */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onExploreEnvironment={onExploreEnvironment}
        />
      )}
    </div>
  );
}

export default Discover;
