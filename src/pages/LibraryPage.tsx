import { useState } from "react";
import { Star, Trash2, Eye, EyeOff, Film } from "lucide-react";
import MovieModal from "../components/MovieModal";
import {
  getLibrary,
  removeFromLibrary,
  toggleWatched,
  type LibraryMovie,
} from "../utils/library";

type LibraryPageProps = {
  onExploreEnvironment?: (environment: string) => void;
};

function Library({ onExploreEnvironment }: LibraryPageProps) {
  const [movies, setMovies] = useState<LibraryMovie[]>(getLibrary);
  const [selectedMovie, setSelectedMovie] = useState<LibraryMovie | null>(null);
  const [filter, setFilter] = useState("All");

  function refreshLibrary() {
    setMovies(getLibrary());
  }

  function handleRemove(id: number) {
    removeFromLibrary(id);
    refreshLibrary();
  }

  function handleWatched(id: number) {
    toggleWatched(id);
    refreshLibrary();
  }

  const filteredMovies = movies.filter((movie) => {
    if (filter === "Watched") return movie.watched;
    if (filter === "Watchlist") return !movie.watched;
    return true;
  });

  return (
    <div>
      {/* Heading */}
      <div className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#c49a5a]">
          Your personal collection
        </p>

        <h2 className="text-4xl font-light md:text-5xl">
          My <span className="font-serif italic text-[#c49a5a]">library.</span>
        </h2>

        <p className="mt-4 text-sm text-white/45">
          Every film has a place. Keep track of what you've watched and what
          you're saving for later.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-10 grid grid-cols-3 gap-3">
        {[
          { label: "Total movies", value: movies.length },
          { label: "Watched", value: movies.filter((m) => m.watched).length },
          { label: "To watch", value: movies.filter((m) => !m.watched).length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <p className="text-2xl font-light text-[#d4ad70]">{stat.value}</p>
            <p className="mt-1 text-xs text-white/40">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-8 flex gap-2">
        {["All", "Watchlist", "Watched"].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-full px-5 py-2 text-sm transition ${
              filter === item
                ? "bg-[#c49a5a] text-black"
                : "border border-white/10 text-white/50 hover:bg-white/5"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filteredMovies.length === 0 && (
        <div className="rounded-3xl border border-white/10 bg-white/[0.02] px-6 py-20 text-center">
          <Film className="mx-auto mb-5 text-[#c49a5a]" size={38} />

          <h3 className="text-xl font-light">
            {movies.length === 0
              ? "Your library is waiting."
              : `No ${filter.toLowerCase()} movies yet.`}
          </h3>

          <p className="mt-3 text-sm text-white/40">
            Discover something wonderful and add it to your collection.
          </p>
        </div>
      )}

      {/* Movie grid */}
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {filteredMovies.map((movie) => (
          <div key={movie.id} className="group min-w-0">
            <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-white/5">
              <button
                onClick={() => setSelectedMovie(movie)}
                className="h-full w-full"
                aria-label={`View ${movie.title}`}
              >
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={`${movie.title} poster`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-white/40">
                    No poster
                  </div>
                )}
              </button>

              <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/80 px-2 py-1 text-xs text-[#d4ad70]">
                <Star size={12} fill="currentColor" />
                {movie.vote_average.toFixed(1)}
              </div>

              <button
                onClick={() => handleWatched(movie.id)}
                className="absolute right-2 top-2 rounded-full bg-black/75 p-2 text-white hover:text-[#d4ad70]"
                aria-label={movie.watched ? "Mark unwatched" : "Mark watched"}
                title={movie.watched ? "Mark unwatched" : "Mark watched"}
              >
                {movie.watched ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>

              <button
                onClick={() => handleRemove(movie.id)}
                className="absolute right-2 bottom-2 rounded-full bg-black/75 p-2 text-white hover:text-red-400"
                aria-label={`Remove ${movie.title}`}
                title="Remove from library"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <h4 className="mt-3 text-sm font-medium">{movie.title}</h4>

            <p className="mt-1 text-xs text-white/40">
              {movie.release_date?.substring(0, 4) || "Unknown year"}
              {" · "}
              {movie.watched ? "Watched" : "Watchlist"}
            </p>
            {movie.environments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {movie.environments.map((environment) => (
                  <button
                    key={environment}
                    type="button"
                    onClick={() => onExploreEnvironment?.(environment)}
                    className="rounded-full border border-[#c49a5a]/30 bg-[#c49a5a]/5 px-2.5 py-1 text-[10px] text-[#d4ad70] transition hover:border-[#c49a5a] hover:bg-[#c49a5a]/15"
                    title={`Explore ${environment}`}
                  >
                    {environment}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Movie modal */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => {
            setSelectedMovie(null);
            refreshLibrary();
          }}
          onExploreEnvironment={onExploreEnvironment}
        />
      )}
    </div>
  );
}

export default Library;
