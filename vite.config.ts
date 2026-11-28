import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss()],

    server: {
      proxy: {
        "/api/tmdb": {
          target: "https://api.themoviedb.org",
          changeOrigin: true,

          rewrite: (path) => path.replace(/^\/api\/tmdb/, "/3"),

          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (env.TMDB_READ_ACCESS_TOKEN) {
                proxyReq.setHeader(
                  "Authorization",
                  `Bearer ${env.TMDB_READ_ACCESS_TOKEN}`,
                );
              }
            });
          },
        },
      },
    },
  };
});
