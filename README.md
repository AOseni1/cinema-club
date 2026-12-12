Cinema Club 🎬

A personal film journal and discovery experience built around the moods, places, and atmospheres that make cinema memorable.

Live Application · GitHub Repository

Overview

Cinema Club is a movie discovery and personal journaling application designed to make finding your next film more personal and experiential.

Rather than relying exclusively on traditional genre-based discovery, Cinema Club introduces an environment-based discovery experience, allowing users to explore films through destinations, atmospheres, and visual themes.

Features
Movie Discovery: Search and explore films using TMDB.
Personal Library: Organize watchlists, watched films, favorites, and personal ratings.
Film Journaling: Record reviews and viewing dates.
Atmosphere-Based Discovery: Explore films through curated environments such as Neon Nights, Rainy Days, and Golden Horizons.
Smart Environment Suggestions: Connect movie keywords with a searchable environment catalogue.
Custom Playlists: Create personalized movie collections.
Responsive Experience: Browse Cinema Club across desktop and mobile devices.
Technology Stack
React 19
TypeScript
Vite
Tailwind CSS 4
TMDB API
Vercel Serverless Functions
Browser localStorage
Engineering Highlights
Modular application structure separating pages, components, data, and utilities.
Reusable movie and library functionality.
Custom environment-tag normalization and matching.
Backward-compatible localStorage data handling.
API integration through a server-side proxy.
Responsive navigation and interactive filtering.
Architecture Decisions

Cinema Club uses browser-based persistence to provide a lightweight personal experience without requiring account creation or a database.

Movie discovery data is retrieved through TMDB, while personal library information, ratings, reviews, and environment preferences are stored locally.

Environment tags are maintained independently of the primary movie library, allowing users to curate movie atmospheres even before adding a film to their collection.

Future Improvements
Automated component and utility testing.
Enhanced keyboard navigation and accessibility.
Cloud-based synchronization and user authentication.
Expanded movie recommendation capabilities.
Improved personalized discovery experiences.
Acknowledgments

Movie metadata and discovery functionality are powered by The Movie Database (TMDB).

This product uses the TMDB API but is not endorsed or certified by TMDB.
