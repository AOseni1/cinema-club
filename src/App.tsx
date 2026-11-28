import { useState } from "react";
import {
  Clapperboard,
  Compass,
  Library,
  ListMusic,
  Search,
  Sparkles,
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

const movies = [
  {
    title: "Dune: Part Two",
    year: "2024",
    genre: "Sci-Fi",
    rating: "8.5",
    poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
  },
  {
    title: "The Grand Budapest Hotel",
    year: "2014",
    genre: "Comedy",
    rating: "8.1",
    poster: "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
  },
  {
    title: "Interstellar",
    year: "2014",
    genre: "Sci-Fi",
    rating: "8.7",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    title: "Lost in Translation",
    year: "2003",
    genre: "Drama",
    rating: "7.7",
    poster: "https://image.tmdb.org/t/p/w500/3jCLmYDIIiSMPujbwygNpqdpM8N.jpg",
  },
];

const destinations = [
  {
    name: "New York City",
    description: "Neon lights & late nights",
    emoji: "🌃",
    color: "from-blue-950 to-slate-900",
  },
  {
    name: "Scottish Highlands",
    description: "Mist, mountains & solitude",
    emoji: "🏔️",
    color: "from-emerald-950 to-green-900",
  },
  {
    name: "Outer Space",
    description: "Somewhere beyond Earth",
    emoji: "🚀",
    color: "from-indigo-950 to-purple-950",
  },
  {
    name: "The Desert",
    description: "Endless golden horizons",
    emoji: "🏜️",
    color: "from-amber-950 to-orange-900",
  },
];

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

  function rollTheDice() {
    const randomIndex = Math.floor(Math.random() * movies.length);
    setSelectedMovie(movies[randomIndex]);
  }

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
          {/* Welcome */}
          <section>
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#c49a5a]">
              Your private cinema
            </p>

            <h2 className="text-4xl font-light tracking-tight md:text-6xl">
              Good evening.
              <br />
              <span className="font-serif italic text-[#c49a5a]">
                What are we feeling tonight?
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/45">
              A world of cinema, curated around you. Discover something new,
              revisit an old favorite, or let the universe decide.
            </p>
          </section>

          {/* Movie Picker */}
          <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#30261b] via-[#171514] to-[#101014] p-8 md:p-12">
            <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#c49a5a]/10 blur-3xl" />

            <div className="relative z-10 max-w-2xl">
              <div className="mb-6 flex items-center gap-2 text-[#d4ad70]">
                <Sparkles size={18} />
                <span className="text-xs uppercase tracking-[0.3em]">
                  The nightly ritual
                </span>
              </div>

              <h3 className="text-3xl font-light md:text-5xl">
                Too many movies.
                <br />
                <span className="font-serif italic text-[#d4ad70]">
                  Not enough evenings.
                </span>
              </h3>

              <p className="mt-5 max-w-md text-sm leading-7 text-white/50">
                Let us find something worth staying in for. Get a personalized
                suggestion or leave it entirely to chance.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={rollTheDice}
                  className="flex items-center gap-2 rounded-full bg-[#c49a5a] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#dfbd85]"
                >
                  <Dices size={18} />
                  Roll the dice
                </button>

                <button
                  onClick={rollTheDice}
                  className="flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm text-white transition hover:bg-white/10"
                >
                  <Sparkles size={17} />
                  Surprise me
                </button>
              </div>

              {selectedMovie && (
                <div className="mt-8 rounded-2xl border border-[#c49a5a]/40 bg-black/40 p-5">
                  <p className="mb-3 text-xs uppercase tracking-widest text-[#d4ad70]">
                    🎲 The universe has spoken
                  </p>
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedMovie.poster}
                      alt={`${selectedMovie.title} poster`}
                      className="h-24 w-16 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="text-xl font-semibold">
                        {selectedMovie.title}
                      </h4>
                      <p className="mt-1 text-sm text-white/50">
                        {selectedMovie.year} · {selectedMovie.genre}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-sm text-[#d4ad70]">
                        <Star size={13} fill="currentColor" />
                        {selectedMovie.rating}
                      </p>
                    </div>
                  </div>
                </div>
              )}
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {destinations.map((destination) => (
                <button
                  key={destination.name}
                  onClick={() => setSelectedDestination(destination.name)}
                  className={`group rounded-2xl border bg-gradient-to-br ${destination.color} p-6 text-left transition duration-300 hover:-translate-y-1 ${
                    selectedDestination === destination.name
                      ? "border-[#d4ad70]"
                      : "border-white/10 hover:border-[#c49a5a]/60"
                  }`}
                >
                  <span className="text-4xl">{destination.emoji}</span>
                  <h4 className="mt-8 text-lg font-medium">
                    {destination.name}
                  </h4>
                  <p className="mt-1 text-xs text-white/50">
                    {destination.description}
                  </p>
                  <div className="mt-5 flex items-center gap-2 text-xs text-[#d4ad70]">
                    Explore <ChevronRight size={14} />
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
          {activeNav === "Discover" ? (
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
            // Keep your existing fallback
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
