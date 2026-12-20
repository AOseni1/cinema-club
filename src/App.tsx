import { useState } from "react";
import {
  Clapperboard,
  Compass,
  Library,
  ListMusic,
  Search,
  Dices,
  ChevronRight,
  Star,
  MapPin,
  Plus,
  Menu,
} from "lucide-react";
import Discover from "./pages/Discover";
import LibraryPage from "./pages/LibraryPage";
import Playlists from "./pages/Playlists";
import { DESTINATIONS } from "./data/destinations";
import DestinationRecommendations from "./pages/DestinationRecommendations";

const movies = [
  {
    id: 438631, // Dune: Part Two TMDB ID
    title: "Dune: Part Two",
    year: "2024",
    genre: "Sci-Fi",
    rating: "8.5",
    poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
  },
  {
    id: 329867, // The Grand Budapest Hotel TMDB ID
    title: "The Grand Budapest Hotel",
    year: "2014",
    genre: "Comedy",
    rating: "8.1",
    poster: "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
  },
  {
    id: 157336, // Interstellar TMDB ID
    title: "Interstellar",
    year: "2014",
    genre: "Sci-Fi",
    rating: "8.7",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    id: 38009, // Lost in Translation TMDB ID
    title: "Lost in Translation",
    year: "2003",
    genre: "Drama",
    rating: "7.7",
    poster: "https://image.tmdb.org/t/p/w500/3jCLmYDIIiSMPujbwygNpqdpM8N.jpg",
  },
];
type MovieResponse = {
  results: Array<{
    id: number;
    title: string;
    release_date: string;
    vote_average: number;
    poster_path: string | null;
  }>;
};

function App() {
  const [selectedMovie, setSelectedMovie] = useState<
    (typeof movies)[number] | null
  >(null);

  const [selectedDestination, setSelectedDestination] = useState("");

  const [activeNav, setActiveNav] = useState("Home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedEnvironment, setSelectedEnvironment] = useState<string | null>(
    null,
  );

  const [returnNav, setReturnNav] = useState("Discover");
  const [featuredMovie, setFeaturedMovie] = useState(movies[0]);

  function handleExploreEnvironment(environment: string) {
    if (activeNav !== "Playlists") {
      setReturnNav(activeNav);
    }

    setSelectedEnvironment(environment);
    setActiveNav("Playlists");
    setMobileMenuOpen(false);
  }

  function handleReturnFromPlaylists() {
    setSelectedEnvironment(null);
    setActiveNav(returnNav);
  }

  const rollTheDice = async () => {
    try {
      // Fetch a random popular movie from TMDB
      const response = await fetch("/api/tmdb/movie/popular");

      if (!response.ok) {
        throw new Error(`TMDB returned status ${response.status}`);
      }

      const data: MovieResponse = await response.json();
      const results = data.results ?? [];

      if (results.length === 0) {
        console.warn("No movies returned from TMDB");
        return;
      }

      const randomIndex = Math.floor(Math.random() * results.length);
      const randomMovie = results[randomIndex];

      const formattedMovie = {
        id: randomMovie.id,
        title: randomMovie.title,
        year: randomMovie.release_date
          ? randomMovie.release_date.substring(0, 4)
          : "Unknown",
        genre: "Popular",
        rating: randomMovie.vote_average?.toFixed(1) || "N/A",
        poster: randomMovie.poster_path
          ? `https://image.tmdb.org/t/p/w500${randomMovie.poster_path}`
          : "/placeholder-poster.jpg",
      };

      setFeaturedMovie(formattedMovie);
      setSelectedMovie(formattedMovie);
    } catch (error) {
      console.error("Failed to fetch random movie:", error);

      const randomIndex = Math.floor(Math.random() * movies.length);
      const fallbackMovie = movies[randomIndex];

      setFeaturedMovie(fallbackMovie);
      setSelectedMovie(fallbackMovie);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-[#f5f0e8]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0b0d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c49a5a] text-black">
              <Clapperboard size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-[0.15em]">
                CINEMA CLUB
              </h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#a49a89]">
                Your personal film journal
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-8 md:flex">
            {[
              { name: "Home", icon: Compass },
              { name: "Discover", icon: Search },
              { name: "My Library", icon: Library },
              { name: "Playlists", icon: ListMusic },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => setActiveNav(item.name)}
                  className={`flex items-center gap-2 text-sm transition ${
                    activeNav === item.name
                      ? "text-[#d4ad70]"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-full border border-white/15 p-2 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu size={20} />
          </button>

          <div className="hidden h-10 w-10 items-center justify-center rounded-full border border-[#c49a5a]/50 bg-[#c49a5a]/10 text-[#d4ad70] md:flex">
            <span className="text-sm font-semibold">F</span>
          </div>
        </div>
      </header>
      {mobileMenuOpen && (
        <nav className="border-b border-white/10 bg-[#111113] px-6 py-4 md:hidden">
          {[
            { name: "Home", icon: Compass },
            { name: "Discover", icon: Search },
            { name: "My Library", icon: Library },
            { name: "Playlists", icon: ListMusic },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveNav(item.name);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-4 text-sm transition ${
                  activeNav === item.name
                    ? "bg-[#c49a5a]/10 text-[#d4ad70]"
                    : "text-white/60 hover:bg-white/5"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>
      )}
      {activeNav === "Home" ? (
        <main className="mx-auto max-w-7xl space-y-20 px-6 py-12">
          {/* Editorial Hero */}
          <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[#171614]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_50%,rgba(196,154,90,0.13),transparent_55%)]" />

            <div className="relative grid items-center gap-10 px-7 py-12 md:grid-cols-[1.1fr_0.9fr] md:px-14 md:py-16">
              {/* Editorial introduction */}
              <div className="relative z-10">
                <p className="mb-6 text-[11px] uppercase tracking-[0.35em] text-[#c49a5a]">
                  Your private cinema · Est. 2026
                </p>

                <h2 className="max-w-xl text-5xl font-light leading-[1.12] tracking-tight md:text-7xl">
                  Follow a feeling.
                  <br />
                  <span className="font-serif italic text-[#c49a5a]">
                    Find a film.
                  </span>
                </h2>

                <p className="mt-7 max-w-md text-sm leading-7 text-white/55 md:text-base">
                  A personal space to discover, collect, and remember the films
                  that move you. Find your next favorite through the places,
                  moods, and moments you love.
                </p>

                <div className="mt-9 flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setActiveNav("Discover");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-full bg-[#c49a5a] px-7 py-3.5 text-sm font-medium text-[#151515] transition hover:bg-[#dfbd85] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4ad70]"
                  >
                    Explore films
                  </button>

                  <button
                    type="button"
                    onClick={rollTheDice}
                    className="flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm text-white/85 transition hover:border-[#c49a5a]/60 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4ad70]"
                  >
                    <Dices size={17} />
                    Roll the dice - Surprise me
                  </button>
                </div>

                {selectedMovie && (
                  <div className="mt-8 flex max-w-md items-center gap-4 border-t border-white/10 pt-6">
                    <img
                      src={selectedMovie.poster}
                      alt={`${selectedMovie.title} poster`}
                      className="h-20 w-14 rounded-md object-cover"
                    />
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#c49a5a]">
                        Tonight's selection
                      </p>
                      <h3 className="mt-1 text-base font-medium">
                        {selectedMovie.title}
                      </h3>
                      <p className="mt-1 text-xs text-white/45">
                        {selectedMovie.year} · {selectedMovie.genre} · ★{" "}
                        {selectedMovie.rating}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Featured film */}
              <div className="relative mx-auto w-full max-w-[340px]">
                <div className="absolute -inset-5 rounded-full bg-[#c49a5a]/10 blur-3xl" />

                <div className="relative overflow-hidden rounded-xl border border-white/15 shadow-2xl shadow-black/60 transition duration-500 hover:scale-[1.02]">
                  <img
                    src={featuredMovie.poster}
                    alt={`${featuredMovie.title} poster`}
                    className="aspect-[2/3] w-full object-cover"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6 pt-28">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#d4ad70]">
                      Your next film
                    </p>

                    <h3 className="mt-2 font-serif text-2xl text-white">
                      {featuredMovie.title}
                    </h3>

                    <p className="mt-1 text-xs text-white/65">
                      {featuredMovie.year} · {featuredMovie.genre}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-center text-[10px] uppercase tracking-[0.3em] text-white/35">
                  Cinema is a feeling.
                </p>
              </div>
            </div>
          </section>

          {/* Take Me Somewhere */}
          <section>
            <div className="mb-7 flex items-end justify-between">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c49a5a]">
                  Escape for a while
                </p>
                <h3 className="text-3xl font-light">
                  Take me{" "}
                  <span className="font-serif italic text-[#c49a5a]">
                    somewhere.
                  </span>
                </h3>
                <p className="mt-2 text-sm text-white/40">
                  Where would you like to spend the next two hours?
                </p>
              </div>

              <Compass className="hidden text-[#c49a5a] md:block" size={28} />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {DESTINATIONS.map((destination) => (
                <button
                  key={destination.name}
                  onClick={() => {
                    setSelectedDestination(destination.name);
                    setActiveNav("Destination");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`group relative h-72 overflow-hidden rounded-2xl border text-left transition duration-500 hover:-translate-y-1 ${
                    selectedDestination === destination.name
                      ? "border-[#d4ad70]"
                      : "border-white/10 hover:border-[#c49a5a]/60"
                  }`}
                >
                  {destination.image ? (
                    <img
                      src={destination.image}
                      alt={destination.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${destination.color}`}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent transition duration-300 group-hover:from-black/90" />

                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h4 className="text-xl font-medium text-white">
                      {destination.name}
                    </h4>

                    <p className="mt-2 text-xs leading-relaxed text-white/70">
                      {destination.description}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-xs text-[#d4ad70] transition group-hover:gap-3">
                      Explore <ChevronRight size={14} />
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {selectedDestination && (
              <p className="mt-4 text-sm text-[#d4ad70]">
                <MapPin size={15} className="mr-2 inline" />
                Destination selected: {selectedDestination}. Movie
                recommendations coming soon!
              </p>
            )}
          </section>

          {/* Movie Collection */}
          <section>
            <div className="mb-7 flex items-end justify-between">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c49a5a]">
                  Handpicked for discovery
                </p>
                <h3 className="text-3xl font-light">A little inspiration.</h3>
              </div>

              <button className="hidden items-center gap-2 text-sm text-[#d4ad70] md:flex">
                Explore all <ChevronRight size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {movies.map((movie) => (
                <div key={movie.title} className="group min-w-0">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-white/5">
                    <img
                      src={movie.poster}
                      alt={`${movie.title} poster`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/80 px-3 py-1 text-xs text-[#d4ad70]">
                      <Star size={12} fill="currentColor" />
                      {movie.rating}
                    </div>
                  </div>

                  <h4 className="mt-3 text-sm font-medium">{movie.title}</h4>

                  <p className="mt-1 text-xs text-white/40">
                    {movie.year} · {movie.genre}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Create Playlist */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c49a5a]">
                  Your taste, your rules
                </p>
                <h3 className="text-2xl font-light">
                  Every movie tells a story.
                  <br />
                  <span className="font-serif italic text-[#c49a5a]">
                    Make your own collection.
                  </span>
                </h3>
              </div>

              <button
                onClick={() => {
                  setActiveNav("Playlists");
                  setSelectedEnvironment(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="flex items-center justify-center gap-2 self-start rounded-full border border-[#c49a5a]/50 px-6 py-3 text-sm text-[#d4ad70] transition hover:bg-[#c49a5a]/10"
              >
                <Plus size={17} />
                Create a playlist
              </button>
            </div>
          </section>

          {/* Footer */}
          <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-8 text-xs text-white/30 md:flex-row">
            <p>© CINEMA CLUB · Made for the love of movies.</p>
            <p>A little less scrolling. A little more cinema.</p>
          </footer>
        </main>
      ) : (
        <main className="mx-auto max-w-7xl min-h-screen px-6 py-12">
          {activeNav === "Destination" ? (
            <DestinationRecommendations
              destination={
                DESTINATIONS.find(
                  (destination) => destination.name === selectedDestination,
                ) ?? DESTINATIONS[0]
              }
              onBack={() => {
                setSelectedDestination("");
                setActiveNav("Home");
              }}
              onExploreEnvironment={handleExploreEnvironment}
            />
          ) : activeNav === "Discover" ? (
            <Discover onExploreEnvironment={handleExploreEnvironment} />
          ) : activeNav === "My Library" ? (
            <LibraryPage onExploreEnvironment={handleExploreEnvironment} />
          ) : activeNav === "Playlists" ? (
            <Playlists
              selectedEnvironment={selectedEnvironment}
              onExploreEnvironment={handleExploreEnvironment}
              onBack={handleReturnFromPlaylists}
            />
          ) : (
            <>
              <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#c49a5a]">
                Cinema Club
              </p>
              <h2 className="text-4xl font-light">{activeNav}</h2>
              <p className="mt-4 text-sm text-white/50">
                Your {activeNav.toLowerCase()} experience is coming together.
              </p>
            </>
          )}
        </main>
      )}
    </div>
  );
}

export default App;
