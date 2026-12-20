import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Star } from "lucide-react";
import MovieModal, { type Movie } from "../components/MovieModal";
import type { Destination } from "../data/destinations";

type DestinationRecommendationsProps = {
  destination: Destination;
  onBack: () => void;
  onExploreEnvironment?: (environment: string) => void;
};

type MovieResponse = {
  results?: Movie[];
  success?: boolean;
  status_message?: string;
};

type Keyword = {
  id: number;
  name: string;
};

type KeywordResponse = {
  results?: Keyword[];
};

export default function DestinationRecommendations({
  destination,
  onBack,
  onExploreEnvironment,
}: DestinationRecommendationsProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12_000);

    async function loadRecommendations() {
      setLoading(true);
      setError("");
      setMovies([]);

      try {
        // Search movie titles and TMDB location keywords.
        const searchTerms = Array.from(
          new Set([destination.name, ...destination.environments]),
        );

        const [movieResponses, keywordResponses] = await Promise.all([
          Promise.allSettled(
            searchTerms.map(async (term) => {
              const params = new URLSearchParams({
                query: term,
                include_adult: "false",
                page: "1",
              });

              const response = await fetch(
                `/api/tmdb/search/movie?${params.toString()}`,
                { signal: controller.signal },
              );

              if (!response.ok) {
                throw new Error(`Movie search failed: ${term}`);
              }

              const data: MovieResponse = await response.json();
              return data.results ?? [];
            }),
          ),

          Promise.allSettled(
            searchTerms.map(async (term) => {
              const params = new URLSearchParams({
                query: term,
              });

              const response = await fetch(
                `/api/tmdb/search/keyword?${params.toString()}`,
                { signal: controller.signal },
              );

              if (!response.ok) {
                throw new Error(`Keyword search failed: ${term}`);
              }

              const data: KeywordResponse = await response.json();

              return (data.results ?? []).filter(
                (keyword) => keyword.name.toLowerCase() === term.toLowerCase(),
              );
            }),
          ),
        ]);

        if (cancelled) return;

        // Collect title-search results.
        const successfulResults = movieResponses
          .filter(
            (result): result is PromiseFulfilledResult<Movie[]> =>
              result.status === "fulfilled",
          )
          .flatMap((result) => result.value);

        // Collect exact location/environment keyword matches.
        const keywordIds = Array.from(
          new Set(
            keywordResponses
              .filter(
                (result): result is PromiseFulfilledResult<Keyword[]> =>
                  result.status === "fulfilled",
              )
              .flatMap((result) => result.value)
              .map((keyword) => keyword.id),
          ),
        );

        // Add TMDB discover results where matching keywords exist.
        if (keywordIds.length > 0) {
          const params = new URLSearchParams({
            with_keywords: keywordIds.join("|"),
            sort_by: "vote_average.desc",
            "vote_count.gte": "20",
            include_adult: "false",
          });

          try {
            const response = await fetch(
              `/api/tmdb/discover/movie?${params.toString()}`,
              { signal: controller.signal },
            );

            if (response.ok) {
              const data: MovieResponse = await response.json();
              successfulResults.push(...(data.results ?? []));
            }
          } catch (error) {
            console.warn("TMDB keyword discovery unavailable:", error);
          }
        }

        if (successfulResults.length === 0) {
          throw new Error(
            "We couldn't find movies for this destination. Please try again.",
          );
        }

        const uniqueMovies = Array.from(
          new Map(successfulResults.map((movie) => [movie.id, movie])).values(),
        );

        // Prioritise popular, well-rated films.
        const sortedMovies = uniqueMovies.sort((a, b) => {
          const scoreA = a.vote_average ?? 0;
          const scoreB = b.vote_average ?? 0;
          return scoreB - scoreA;
        });

        if (!cancelled) {
          setMovies(sortedMovies.slice(0, 40));
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Destination recommendations failed:", err);

          setError(
            err instanceof DOMException && err.name === "AbortError"
              ? "Recommendation loading timed out. Please try again."
              : err instanceof Error
                ? err.message
                : "Something went wrong loading recommendations.",
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRecommendations();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [destination, retryKey]);

  return (
    <div>
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-sm text-white/50 transition hover:text-[#d4ad70]"
      >
        <ArrowLeft size={16} />
        Back to destinations
      </button>

      <section className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#c49a5a]">
          Take me somewhere
        </p>

        <h2 className="text-4xl font-light md:text-5xl">{destination.name}</h2>

        <p className="mt-3 text-sm text-white/50">{destination.description}</p>

        <p className="mt-5 text-sm text-white/60">
          Explore films inspired by this destination and its atmosphere.
        </p>
      </section>

      {loading ? (
        <div className="flex flex-col items-center py-20 text-white/50">
          <Loader2 className="mb-4 animate-spin text-[#c49a5a]" size={30} />
          <p className="text-sm">Finding your next cinematic escape...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <p className="text-sm text-white/60">{error}</p>

          <button
            onClick={() => setRetryKey((current) => current + 1)}
            className="mt-5 text-sm text-[#d4ad70] hover:underline"
          >
            Try again
          </button>
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <p className="text-sm text-white/60">
            No films found for this destination yet.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-light">Films to transport you</h3>

            <span className="text-xs text-white/40">{movies.length} films</span>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((movie) => (
              <button
                key={movie.id}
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
                    {(movie.vote_average ?? 0).toFixed(1)}
                  </div>
                </div>

                <h4 className="mt-3 text-sm font-medium leading-5 transition group-hover:text-[#d4ad70]">
                  {movie.title}
                </h4>

                <p className="mt-1 text-xs text-white/40">
                  {movie.release_date?.substring(0, 4) || "Year unknown"}
                </p>
              </button>
            ))}
          </div>
        </>
      )}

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
