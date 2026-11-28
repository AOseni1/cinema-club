import { useState, useEffect } from "react";
import {
  X,
  Star,
  Calendar,
  Plus,
  Check,
  Heart,
  BookOpen,
  MapPin,
} from "lucide-react";

import {
  addToLibrary,
  getLibrary,
  updateMovieDetails,
  getMovieEnvironments,
  saveMovieEnvironments,
} from "../utils/library";

import { getEnvironmentTags } from "../data/environmentKeywords";
import { ENVIRONMENT_CATALOGUE } from "../data/environmentCatalogue";

export type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date: string;
  vote_average: number;
  genre_ids?: number[];
};

type MovieModalProps = {
  movie: Movie;
  onClose: () => void;
  onExploreEnvironment?: (environment: string) => void;
};
type TMDBKeywordResponse = {
  id: number;
  keywords: {
    id: number;
    name: string;
  }[];
};

function MovieModal({ movie, onClose, onExploreEnvironment }: MovieModalProps) {
  const existingMovie = getLibrary().find((item) => item.id === movie.id);

  const [alreadyAdded, setAlreadyAdded] = useState(!!existingMovie);
  const [rating, setRating] = useState(existingMovie?.personalRating ?? 0);
  const [review, setReview] = useState(existingMovie?.review ?? "");
  const [favorite, setFavorite] = useState(existingMovie?.favorite ?? false);
  const [watchedDate, setWatchedDate] = useState(
    existingMovie?.watchedDate ?? "",
  );
  const [watched, setWatched] = useState(existingMovie?.watched ?? false);

  const [environments, setEnvironments] = useState<string[]>(
    getMovieEnvironments(movie.id),
  );

  const [newEnvironment, setNewEnvironment] = useState("");
  const [environmentSearch, setEnvironmentSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loadingEnvironments, setLoadingEnvironments] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAutomaticEnvironments() {
      setLoadingEnvironments(true);

      try {
        const response = await fetch(`/api/tmdb/movie/${movie.id}/keywords`);

        if (!response.ok) {
          throw new Error(`TMDB returned status ${response.status}`);
        }

        const data: TMDBKeywordResponse = await response.json();

        console.log("TMDB keywords:", movie.title, data.keywords);

        const suggestedTags = getEnvironmentTags(data.keywords ?? []);

        console.log("Automatic suggestions:", movie.title, suggestedTags);

        if (cancelled) return;

        // Preserve existing tags and add new automatic suggestions.
        const currentTags = getMovieEnvironments(movie.id);

        const combinedTags = Array.from(
          new Set([...currentTags, ...suggestedTags]),
        );

        if (combinedTags.length > currentTags.length) {
          saveMovieEnvironments(movie, combinedTags);
        }

        setEnvironments((current) =>
          Array.from(new Set([...current, ...combinedTags])),
        );
      } catch (error) {
        console.error(
          "Automatic environment tagging failed:",
          movie.title,
          error,
        );
      } finally {
        if (!cancelled) {
          setLoadingEnvironments(false);
        }
      }
    }

    loadAutomaticEnvironments();

    return () => {
      cancelled = true;
    };
  }, [movie]);

  const releaseYear = movie.release_date
    ? movie.release_date.substring(0, 4)
    : "Release date unknown";

  function addEnvironment(value: string) {
    const cleaned = value.trim();

    if (!cleaned) return;

    const alreadyExists = environments.some(
      (environment) => environment.toLowerCase() === cleaned.toLowerCase(),
    );

    if (alreadyExists) {
      setNewEnvironment("");
      return;
    }

    setEnvironments((current) => [...current, cleaned]);
    setNewEnvironment("");
  }

  function removeEnvironment(environment: string) {
    setEnvironments((current) =>
      current.filter((item) => item !== environment),
    );
  }

  function handleSaveDetails() {
    // Always save environment tags independently
    saveMovieEnvironments(movie, environments);

    // Only save personal details if the movie is in the library
    if (alreadyAdded) {
      updateMovieDetails(movie.id, {
        personalRating: rating,
        review,
        favorite,
        watched,
        watchedDate,
        environments,
      });
    } else {
      // Keep the existing library data in sync if added later
      // The environment tags are already saved separately
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#151416] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 rounded-full bg-black/70 p-2 text-white hover:bg-white/20"
          aria-label="Close movie details"
        >
          <X size={20} />
        </button>

        {/* Backdrop */}
        <div className="relative h-64 overflow-hidden md:h-80">
          {movie.backdrop_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : movie.poster_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w780${movie.poster_path}`}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full bg-gradient-to-br from-amber-950 to-black" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#151416] via-black/20 to-transparent" />
        </div>

        <div className="relative -mt-16 px-6 pb-8 md:px-10">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#c49a5a]">
            Cinema Club Selection
          </p>

          <h2 className="text-3xl font-semibold md:text-5xl">{movie.title}</h2>

          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-white/60">
            <span className="flex items-center gap-2">
              <Calendar size={15} className="text-[#c49a5a]" />
              {releaseYear}
            </span>

            <span className="flex items-center gap-2 text-[#d4ad70]">
              <Star size={15} fill="currentColor" />
              {movie.vote_average.toFixed(1)} / 10 TMDB
            </span>
          </div>

          {/* Overview */}
          <div className="mt-8">
            <h3 className="mb-3 text-xs uppercase tracking-[0.25em] text-[#c49a5a]">
              The Story
            </h3>

            <p className="text-sm leading-7 text-white/60">
              {movie.overview || "No movie description available."}
            </p>
          </div>

          {/* Personal rating */}
          <div className="mt-9 border-t border-white/10 pt-7">
            <h3 className="mb-4 text-xs uppercase tracking-[0.25em] text-[#c49a5a]">
              Your personal rating
            </h3>

            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="transition hover:scale-110"
                >
                  <Star
                    size={30}
                    fill={star <= rating ? "#c49a5a" : "transparent"}
                    color={star <= rating ? "#c49a5a" : "#777"}
                  />
                </button>
              ))}

              <span className="ml-2 text-sm text-white/40">
                {rating ? `${rating}/5` : "Not rated"}
              </span>
            </div>
          </div>

          {/* Favourite */}
          <button
            onClick={() => setFavorite(!favorite)}
            className={`mt-6 flex items-center gap-2 text-sm transition ${
              favorite ? "text-red-400" : "text-white/50 hover:text-red-400"
            }`}
          >
            <Heart size={18} fill={favorite ? "currentColor" : "none"} />
            {favorite ? "Added to favourites" : "Add to favourites"}
          </button>

          {/* Watched status */}
          <div className="mt-6">
            <label className="flex items-center gap-3 text-sm text-white/70">
              <input
                type="checkbox"
                checked={watched}
                onChange={(event) => {
                  setWatched(event.target.checked);
                  if (!event.target.checked) setWatchedDate("");
                }}
                className="accent-[#c49a5a]"
              />
              I've watched this movie
            </label>

            {watched && (
              <div className="mt-4">
                <label className="mb-2 block text-xs text-white/50">
                  When did you watch it?
                </label>

                <input
                  type="date"
                  value={watchedDate}
                  onChange={(event) => setWatchedDate(event.target.value)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white"
                />
              </div>
            )}
          </div>

          {/* Review */}
          <div className="mt-8">
            <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#c49a5a]">
              <BookOpen size={15} />
              Your personal review
            </h3>

            <textarea
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder="What did you think of this film?"
              rows={4}
              className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#c49a5a]/60"
            />
          </div>

          {/* Dynamic Environment Tags */}
          <div className="mt-8 border-t border-white/10 pt-7">
            <h3 className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#c49a5a]">
              <MapPin size={15} />
              Take Me Somewhere
            </h3>

            <p className="mb-5 text-sm text-white/40">
              What environments, places or atmospheres does this movie take you
              to? Add as many as you like.
            </p>

            {loadingEnvironments && (
              <p className="mb-4 text-xs text-[#d4ad70]">
                ✨ Discovering this movie's environments...
              </p>
            )}

            {/* Current Tags */}
            <div className="mb-5">
              <p className="mb-3 text-xs text-white/35">
                Click a tag to explore its cinematic collections.
              </p>

              <div className="flex flex-wrap gap-2">
                {environments.map((environment) => (
                  <div
                    key={environment}
                    className="flex items-center overflow-hidden rounded-full border border-[#c49a5a]/50 bg-[#c49a5a]/10"
                  >
                    <button
                      type="button"
                      onClick={() => onExploreEnvironment?.(environment)}
                      disabled={!onExploreEnvironment}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-[#d4ad70] transition hover:bg-[#c49a5a]/20"
                      title={`Explore ${environment} in Playlists`}
                    >
                      <MapPin size={12} />
                      {environment}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeEnvironment(environment)}
                      className="border-l border-[#c49a5a]/20 px-2 py-2 text-[#d4ad70]/60 transition hover:bg-red-500/10 hover:text-red-300"
                      aria-label={`Remove ${environment}`}
                      title={`Remove ${environment}`}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}

                {environments.length === 0 && (
                  <p className="text-xs text-white/30">
                    No environments added yet.
                  </p>
                )}
              </div>
            </div>

            {/* Custom Tag Input */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                addEnvironment(newEnvironment);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newEnvironment}
                onChange={(event) => setNewEnvironment(event.target.value)}
                placeholder="Add an environment..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#c49a5a]/60"
              />

              <button
                type="submit"
                disabled={!newEnvironment.trim()}
                className="flex items-center gap-2 rounded-xl bg-[#c49a5a] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#dfbd85] disabled:opacity-40"
              >
                <Plus size={17} />
                Add
              </button>
            </form>

            {/* Searchable Environment Catalogue */}
            <div className="mt-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-widest text-white/40">
                  Explore the environment catalogue
                </p>

                <span className="text-xs text-white/30">
                  {ENVIRONMENT_CATALOGUE.length} entries
                </span>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <MapPin
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#c49a5a]"
                />

                <input
                  type="text"
                  value={environmentSearch}
                  onChange={(event) => setEnvironmentSearch(event.target.value)}
                  placeholder="Search cities, countries, mountains, weather..."
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#c49a5a]/60"
                />
              </div>

              {/* Category Filter */}
              <div className="mb-4">
                <select
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#201e20] px-4 py-3 text-sm text-white outline-none focus:border-[#c49a5a]/60"
                >
                  <option value="All">All categories</option>

                  {Array.from(
                    new Set(ENVIRONMENT_CATALOGUE.map((tag) => tag.category)),
                  ).map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Results */}
              {(() => {
                const query = environmentSearch.trim().toLowerCase();

                const filteredEnvironments = ENVIRONMENT_CATALOGUE.filter(
                  (tag) => {
                    const matchesCategory =
                      selectedCategory === "All" ||
                      tag.category === selectedCategory;

                    const matchesSearch =
                      !query ||
                      tag.name.toLowerCase().includes(query) ||
                      tag.aliases.some((alias) =>
                        alias.toLowerCase().includes(query),
                      );

                    const notAlreadySelected = !environments.some(
                      (existing) =>
                        existing.toLowerCase() === tag.name.toLowerCase(),
                    );

                    return (
                      matchesCategory && matchesSearch && notAlreadySelected
                    );
                  },
                );

                return (
                  <>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs text-white/35">
                        {filteredEnvironments.length} environments available
                      </p>

                      {(environmentSearch || selectedCategory !== "All") && (
                        <button
                          onClick={() => {
                            setEnvironmentSearch("");
                            setSelectedCategory("All");
                          }}
                          className="text-xs text-[#c49a5a] hover:text-[#dfbd85]"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-3">
                      {filteredEnvironments.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {filteredEnvironments.map((tag) => (
                            <button
                              key={`${tag.category}-${tag.name}`}
                              onClick={() => addEnvironment(tag.name)}
                              className="rounded-full border border-white/10 px-3 py-2 text-xs text-white/55 transition hover:border-[#c49a5a]/60 hover:bg-[#c49a5a]/10 hover:text-[#d4ad70]"
                              title={tag.category}
                            >
                              + {tag.name}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="py-8 text-center">
                          <p className="text-sm text-white/40">
                            No matching environments found.
                          </p>

                          <p className="mt-2 text-xs text-white/25">
                            Try another search or add a custom environment
                            above.
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={handleSaveDetails}
              className="flex items-center gap-2 rounded-full bg-[#c49a5a] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#dfbd85]"
            >
              <Check size={17} />
              Save Changes
            </button>

            {!alreadyAdded && (
              <button
                onClick={() => {
                  addToLibrary(movie);
                  setAlreadyAdded(true);
                }}
                className="flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm text-white/70 hover:bg-white/10"
              >
                <Plus size={17} />
                Add to Library
              </button>
            )}

            <button
              onClick={onClose}
              className="rounded-full border border-white/15 px-6 py-3 text-sm text-white/70 hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieModal;
