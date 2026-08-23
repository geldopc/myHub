import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function redirectBaseWithoutTrailingSlash(base: string): Plugin {
  const baseWithoutSlash = base.replace(/\/$/, "");
  return {
    name: "redirect-base-without-trailing-slash",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === baseWithoutSlash) {
          res.writeHead(302, { Location: base });
          res.end();
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
  plugins: [react(), tailwindcss(), redirectBaseWithoutTrailingSlash("/myHub/")],
  base: "/myHub/",
  server: {
    port: 5175,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@elements": path.resolve(__dirname, "./src/components/elements"),
      "@widgets": path.resolve(__dirname, "./src/components/widgets"),
      "@modules": path.resolve(__dirname, "./src/components/modules"),
      "@templates": path.resolve(__dirname, "./src/components/templates"),
      "@pages": path.resolve(__dirname, "./src/pages"),
      "@utils": path.resolve(__dirname, "./src/utils"),
      "@hooks": path.resolve(__dirname, "./src/hooks"),
    },
  },
});
