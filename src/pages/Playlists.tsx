import { useState } from "react";
import {
  Compass,
  MapPin,
  Sparkles,
  Star,
  X,
  ArrowLeft,
  Plus,
  Trash2,
  ListVideo,
} from "lucide-react";

import MovieModal, { type Movie } from "../components/MovieModal";
import { DESTINATIONS } from "../data/destinations";
import { ATMOSPHERES } from "../data/atmospheres";
import {
  getTaggedMovies,
  environmentTagsMatch,
  getLibrary,
  getCustomPlaylists,
  createPlaylist as createCustomPlaylist,
  deletePlaylist,
  addMovieToPlaylist,
  removeMovieFromPlaylist,
} from "../utils/library";

type Category = "Destinations" | "Atmospheres" | "My Playlists";

type PlaylistsProps = {
  selectedEnvironment: string | null;
  onExploreEnvironment?: (environment: string) => void;
  onBack: () => void;
};

function Playlists({
  selectedEnvironment,
  onExploreEnvironment,
  onBack,
}: PlaylistsProps) {
  const [category, setCategory] = useState<Category>("Destinations");
  const [selectedCollection, setSelectedCollection] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [customPlaylists, setCustomPlaylists] = useState(() =>
    getCustomPlaylists(),
  );

  const [libraryMovies, setLibraryMovies] = useState(() => getLibrary());

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistDescription, setNewPlaylistDescription] = useState("");
  const [activeCustomPlaylist, setActiveCustomPlaylist] = useState<
    string | null
  >(null);

  function refreshPlaylists() {
    setCustomPlaylists(getCustomPlaylists());
    setLibraryMovies(getLibrary());
    setRefreshKey((current) => current + 1);
  }

  function handleCreatePlaylist() {
    const name = newPlaylistName.trim();

    if (!name) {
      alert("Please enter a playlist name.");
      return;
    }

    try {
      const created = createCustomPlaylist(name, newPlaylistDescription.trim());

      if (!created?.id) {
        alert("Could not create playlist. Please try again.");
        return;
      }

      // Reload playlists from storage
      const updatedPlaylists = getCustomPlaylists();

      setCustomPlaylists(updatedPlaylists);
      setLibraryMovies(getLibrary());

      // Reset form
      setNewPlaylistName("");
      setNewPlaylistDescription("");
      setShowCreateForm(false);

      // Automatically open the newly created playlist
      setActiveCustomPlaylist(created.id);
    } catch (error) {
      console.error("Playlist creation failed:", error);
      alert("Something went wrong while creating your playlist.");
    }
  }

  function handleDeletePlaylist(id: string) {
    if (!window.confirm("Delete this playlist?")) return;

    deletePlaylist(id);

    if (activeCustomPlaylist === id) {
      setActiveCustomPlaylist(null);
    }

    refreshPlaylists();
  }

  function handleAddMovie(playlistId: string, movieId: number) {
    addMovieToPlaylist(playlistId, movieId);
    refreshPlaylists();
  }

  function handleRemoveMovie(playlistId: string, movieId: number) {
    removeMovieFromPlaylist(playlistId, movieId);
    refreshPlaylists();
  }

  // Get the latest tagged movies.
  const taggedMovies = getTaggedMovies();

  // Find matching destination and atmosphere collections.
  const matchingDestinations = selectedEnvironment
    ? DESTINATIONS.filter((collection) =>
        collection.environments.some((tag) =>
          environmentTagsMatch(tag, selectedEnvironment),
        ),
      )
    : [];

  const matchingAtmospheres = selectedEnvironment
    ? ATMOSPHERES.filter((collection) =>
        collection.environments.some((tag) =>
          environmentTagsMatch(tag, selectedEnvironment),
        ),
      )
    : [];

  // Determine the automatically matching collection.
  const matchingDestination = matchingDestinations[0];
  const matchingAtmosphere = matchingAtmospheres[0];

  // Derive the active category without setting state inside an effect.
  const activeCategory: Category = matchingDestination
    ? "Destinations"
    : matchingAtmosphere
      ? "Atmospheres"
      : category;

  // The environment match takes priority over manual selection.
  const activeCollectionName =
    matchingDestination?.name ?? matchingAtmosphere?.name ?? selectedCollection;

  // Get collections for the active category.
  const collections =
    activeCategory === "Destinations"
      ? DESTINATIONS
      : activeCategory === "Atmospheres"
        ? ATMOSPHERES
        : [];

  // Find the active collection.
  const activeCollection = collections.find(
    (item) => item.name === activeCollectionName,
  );

  // Find movies belonging to the active collection.
  const matchingMovies = activeCollection
    ? taggedMovies.filter((entry) =>
        entry.environments.some((environment) =>
          activeCollection.environments.some((tag) =>
            environmentTagsMatch(tag, environment),
          ),
        ),
      )
    : [];

  // Find collections matching the selected environment.
  const matchingCollections = [
    ...matchingDestinations.map((collection) => ({
      name: collection.name,
      category: "Destinations" as Category,
    })),
    ...matchingAtmospheres.map((collection) => ({
      name: collection.name,
      category: "Atmospheres" as Category,
    })),
  ];

  // Find movies directly tagged with the selected environment.
  const directlyMatchingMovies = selectedEnvironment
    ? taggedMovies.filter((entry) =>
        entry.environments.some((tag) =>
          environmentTagsMatch(tag, selectedEnvironment),
        ),
      )
    : [];

  function handleMovieClose() {
    setSelectedMovie(null);
    setRefreshKey((current) => current + 1);
  }

  function handleCategoryChange(nextCategory: Category) {
    setCategory(nextCategory);
    setSelectedCollection("");
  }

  function handleCollectionSelect(name: string) {
    setSelectedCollection((current) => (current === name ? "" : name));
  }

  function renderMovieCard(movie: Movie) {
    return (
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
            {movie.vote_average.toFixed(1)}
          </div>
        </div>

        <h4 className="mt-3 text-sm font-medium leading-5">{movie.title}</h4>

        <p className="mt-1 text-xs text-white/40">
          {movie.release_date?.substring(0, 4) || "Unknown year"}
        </p>
      </button>
    );
  }

  return (
    <div key={refreshKey}>
      {/* Return Navigation */}
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-sm text-white/50 transition hover:text-[#d4ad70]"
      >
        <ArrowLeft size={16} />
        Back to previous page
      </button>

      {/* Environment Search Context */}
      {selectedEnvironment && (
        <div className="mb-8 rounded-2xl border border-[#c49a5a]/30 bg-[#c49a5a]/5 p-5">
          <p className="text-xs uppercase tracking-widest text-[#c49a5a]">
            Exploring environment
          </p>

          <h3 className="mt-2 text-2xl font-light text-[#d4ad70]">
            {selectedEnvironment}
          </h3>

          <p className="mt-2 text-sm text-white/50">
            {directlyMatchingMovies.length} movies tagged with this environment.
          </p>

          {matchingCollections.length > 0 ? (
            <div className="mt-4">
              <p className="mb-2 text-xs text-white/40">
                Matching cinematic collections:
              </p>

              <div className="flex flex-wrap gap-2">
                {matchingCollections.map((collection) => (
                  <button
                    key={`${collection.category}-${collection.name}`}
                    onClick={() => {
                      setCategory(collection.category);
                      setSelectedCollection(collection.name);
                    }}
                    className="rounded-full border border-[#c49a5a]/40 px-3 py-2 text-xs text-[#d4ad70] transition hover:bg-[#c49a5a]/15"
                  >
                    {collection.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-white/40">
              This is a custom environment without a curated collection yet.
              Your matching movies are shown below.
            </p>
          )}
        </div>
      )}

      {/* Heading */}
      <div className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#c49a5a]">
          Escape into another world
        </p>

        <h2 className="text-4xl font-light md:text-5xl">
          Take Me{" "}
          <span className="font-serif italic text-[#c49a5a]">Somewhere.</span>
        </h2>

        <p className="mt-4 max-w-xl text-sm leading-7 text-white/45">
          Sometimes you don't know what movie you want to watch. You just know
          where you want to go.
        </p>
      </div>

      {/* Category Switch */}
      <div className="mb-8 flex flex-wrap gap-3">
        <button
          onClick={() => handleCategoryChange("Destinations")}
          className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm transition ${
            category === "Destinations"
              ? "bg-[#c49a5a] text-black"
              : "border border-white/10 text-white/50 hover:bg-white/5"
          }`}
        >
          <Compass size={16} />
          Destinations
        </button>

        <button
          onClick={() => handleCategoryChange("Atmospheres")}
          className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm transition ${
            category === "Atmospheres"
              ? "bg-[#c49a5a] text-black"
              : "border border-white/10 text-white/50 hover:bg-white/5"
          }`}
        >
          <Sparkles size={16} />
          Atmospheres
        </button>
        <button
          onClick={() => handleCategoryChange("My Playlists")}
          className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm transition ${
            category === "My Playlists"
              ? "bg-[#c49a5a] text-black"
              : "border border-white/10 text-white/50 hover:bg-white/5"
          }`}
        >
          <ListVideo size={16} />
          My Playlists
        </button>
      </div>

      {/* MY PLAYLISTS */}
      {category === "My Playlists" && (
        <section className="mt-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-light">
                Your{" "}
                <span className="font-serif italic text-[#c49a5a]">
                  Collections.
                </span>
              </h3>
              <p className="mt-2 text-sm text-white/40">
                Your movies. Your mood. Your own cinematic worlds.
              </p>
            </div>

            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-2 rounded-full bg-[#c49a5a] px-5 py-3 text-sm text-black transition hover:bg-[#d4ad70]"
            >
              <Plus size={16} />
              Create Playlist
            </button>
          </div>

          {/* CREATE PLAYLIST FORM */}
          {showCreateForm && (
            <div className="mb-8 rounded-2xl border border-[#c49a5a]/30 bg-white/[0.03] p-6">
              <h4 className="mb-4 text-lg">Create a new playlist</h4>

              <input
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="Playlist name..."
                className="mb-3 w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white outline-none focus:border-[#c49a5a]"
              />

              <textarea
                value={newPlaylistDescription}
                onChange={(e) => setNewPlaylistDescription(e.target.value)}
                placeholder="Describe the feeling, story or mood..."
                className="mb-4 w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white outline-none focus:border-[#c49a5a]"
                rows={3}
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCreatePlaylist}
                  disabled={!newPlaylistName.trim()}
                  className="rounded-full bg-[#c49a5a] px-6 py-2 text-sm text-black disabled:opacity-40"
                >
                  Create
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-full border border-white/10 px-6 py-2 text-sm text-white/60"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* PLAYLIST COLLECTIONS */}
          {customPlaylists.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] py-16 text-center">
              <ListVideo size={40} className="mx-auto mb-4 text-[#c49a5a]" />
              <h4 className="text-xl font-light">Your story starts here.</h4>
              <p className="mt-3 text-sm text-white/40">
                Create your first playlist and start building your own cinematic
                world.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {customPlaylists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#29221b] to-[#151416] p-6"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <span className="text-3xl">🎬</span>

                    <button
                      onClick={() => handleDeletePlaylist(playlist.id)}
                      className="text-white/30 transition hover:text-red-400"
                      aria-label="Delete playlist"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <h4 className="text-xl font-medium">{playlist.name}</h4>

                  <p className="mt-2 min-h-10 text-sm text-white/40">
                    {playlist.description || "Your personal movie collection"}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-[#d4ad70]">
                      {playlist.movieIds.length} movies
                    </span>

                    <button
                      onClick={() => setActiveCustomPlaylist(playlist.id)}
                      className="rounded-full border border-[#c49a5a]/40 px-4 py-2 text-xs text-[#d4ad70] transition hover:bg-[#c49a5a]/15"
                    >
                      Open Playlist →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SELECTED CUSTOM PLAYLIST */}
          {activeCustomPlaylist &&
            (() => {
              const playlist = customPlaylists.find(
                (item) => item.id === activeCustomPlaylist,
              );

              if (!playlist) return null;

              const playlistMovies = playlist.movieIds
                .map((id) => libraryMovies.find((movie) => movie.id === id))
                .filter(
                  (movie): movie is (typeof libraryMovies)[number] => !!movie,
                );

              const availableMovies = libraryMovies.filter(
                (movie) => !playlist.movieIds.includes(movie.id),
              );

              return (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
                  <div className="relative max-h-[85vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/10 bg-[#151416] p-6 md:p-10">
                    <button
                      onClick={() => setActiveCustomPlaylist(null)}
                      className="absolute right-5 top-5 rounded-full bg-white/10 p-2"
                      aria-label="Close playlist"
                    >
                      <X size={20} />
                    </button>

                    <p className="text-xs uppercase tracking-widest text-[#c49a5a]">
                      Your personal collection
                    </p>

                    <h3 className="mt-3 text-3xl font-light">
                      {playlist.name}
                    </h3>

                    <p className="mt-2 text-sm text-white/40">
                      {playlist.description}
                    </p>

                    <div className="my-8">
                      <h4 className="mb-4 text-lg">
                        Add movies from your library
                      </h4>

                      {availableMovies.length === 0 ? (
                        <p className="text-sm text-white/40">
                          All your library movies are already in this playlist.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                          {availableMovies.map((movie) => (
                            <button
                              key={movie.id}
                              onClick={() =>
                                handleAddMovie(playlist.id, movie.id)
                              }
                              className="group text-left"
                            >
                              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-white/5">
                                {movie.poster_path && (
                                  <img
                                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                                    alt={movie.title}
                                    className="h-full w-full object-cover transition group-hover:scale-105"
                                  />
                                )}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                                  <Plus size={28} />
                                </div>
                              </div>
                              <p className="mt-2 text-xs">{movie.title}</p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="my-8 border-t border-white/10 pt-8">
                      <h4 className="mb-5 text-lg">
                        Your movies ({playlistMovies.length})
                      </h4>

                      {playlistMovies.length === 0 ? (
                        <p className="py-8 text-center text-sm text-white/40">
                          This playlist is waiting for its first movie.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {playlistMovies.map((movie) => (
                            <div key={movie.id} className="group relative">
                              <button
                                onClick={() => setSelectedMovie(movie)}
                                className="w-full text-left"
                              >
                                <div className="aspect-[2/3] overflow-hidden rounded-xl bg-white/5">
                                  {movie.poster_path && (
                                    <img
                                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                                      alt={movie.title}
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                </div>
                                <p className="mt-2 text-sm">{movie.title}</p>
                              </button>

                              <button
                                onClick={() =>
                                  handleRemoveMovie(playlist.id, movie.id)
                                }
                                className="absolute right-2 top-2 rounded-full bg-black/80 p-2 text-white hover:text-red-400"
                                aria-label={`Remove ${movie.title}`}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
        </section>
      )}

      {/* Collection Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => {
          const selected = activeCollectionName === collection.name;

          const count = taggedMovies.filter((entry) =>
            entry.environments.some((environment) =>
              collection.environments.some((tag) =>
                environmentTagsMatch(tag, environment),
              ),
            ),
          ).length;

          return (
            <button
              key={collection.name}
              onClick={() => handleCollectionSelect(collection.name)}
              className={`rounded-2xl border bg-gradient-to-br ${collection.color} p-6 text-left transition duration-300 hover:-translate-y-1 ${
                selected
                  ? "border-[#d4ad70] ring-1 ring-[#c49a5a]/30"
                  : "border-white/10 hover:border-[#c49a5a]/60"
              }`}
            >
              {"emoji" in collection && (
                <span className="text-4xl">{collection.emoji}</span>
              )}

              <h3 className="mt-6 text-xl font-medium">{collection.name}</h3>

              <p className="mt-2 text-sm text-white/50">
                {collection.description}
              </p>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-[#d4ad70]">
                  {count} {count === 1 ? "movie" : "movies"}
                </span>

                <MapPin size={16} className="text-white/40" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Direct Environment Matches */}
      {selectedEnvironment && directlyMatchingMovies.length > 0 && (
        <section className="mt-10">
          <h3 className="mb-5 text-xl font-light">
            Movies featuring{" "}
            <span className="font-serif italic text-[#c49a5a]">
              {selectedEnvironment}.
            </span>
          </h3>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {directlyMatchingMovies.map((entry) =>
              renderMovieCard(entry.movie),
            )}
          </div>
        </section>
      )}

      {/* Matching Movies Popup */}
      {category !== "My Playlists" && activeCollection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCollection("")}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/10 bg-[#151416] p-6 shadow-2xl md:p-10"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedCollection("")}
              className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
              aria-label="Close destination"
            >
              <X size={20} />
            </button>

            {/* Heading */}
            <div className="mb-8 pr-10">
              <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c49a5a]">
                Your cinematic escape
              </p>

              <h3 className="text-3xl font-light md:text-4xl">
                {"emoji" in activeCollection && `${activeCollection.emoji} `}
                {activeCollection.name}
              </h3>

              <p className="mt-2 text-sm text-white/40">
                {activeCollection.description}
              </p>

              <p className="mt-3 text-xs text-[#d4ad70]">
                {matchingMovies.length} matching movies
              </p>
            </div>

            {/* No matching movies */}
            {matchingMovies.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
                <Compass size={36} className="mx-auto mb-4 text-[#c49a5a]" />

                <h4 className="text-lg font-light">
                  This destination is waiting to be explored.
                </h4>

                <p className="mt-3 text-sm text-white/40">
                  No matching movies yet. We'll work on automatically populating
                  these collections.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {matchingMovies.map((entry) => renderMovieCard(entry.movie))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Movie Details */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={handleMovieClose}
          onExploreEnvironment={(environment) => {
            setSelectedMovie(null);
            onExploreEnvironment?.(environment);
          }}
        />
      )}
    </div>
  );
}

export default Playlists;
