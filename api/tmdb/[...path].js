export default async function handler(request, response) {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;

  if (!token) {
    return response
      .status(500)
      .json({ error: "TMDB_READ_ACCESS_TOKEN is not configured." });
  }

  const pathParts = Array.isArray(request.query.path)
    ? request.query.path
    : [request.query.path];
  const tmdbPath = pathParts.filter(Boolean).join("/");
  const queryIndex = request.url?.indexOf("?") ?? -1;
  const query = queryIndex >= 0 ? request.url.slice(queryIndex) : "";

  if (!tmdbPath) {
    return response.status(400).json({ error: "Missing TMDB API path." });
  }

  try {
    const tmdbResponse = await fetch(
      `https://api.themoviedb.org/3/${tmdbPath}${query}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      },
    );

    const body = await tmdbResponse.text();

    response.status(tmdbResponse.status);
    response.setHeader(
      "Content-Type",
      tmdbResponse.headers.get("content-type") ?? "application/json",
    );
    return response.send(body);
  } catch (error) {
    console.error("TMDB proxy failed:", error);
    return response
      .status(502)
      .json({ error: "Unable to reach The Movie Database." });
  }
}
