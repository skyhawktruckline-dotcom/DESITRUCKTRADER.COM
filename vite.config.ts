import devServer from "@hono/vite-dev-server"
import fs from "fs"
import path from "path"
const __dirname = import.meta.dirname
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { legalPageDir } from "./api/lib/vite"

function legalPagesDev(): Plugin {
  const serve = (req: { url?: string; method?: string }, res: { statusCode: number; setHeader: (name: string, value: string) => void; end: (body?: string) => void }, next: () => void) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const pathname = (req.url ?? "").split("?")[0] ?? "";
    const dir = legalPageDir(pathname);
    if (!dir) return next();
    const file = path.resolve(__dirname, "public", dir, "index.html");
    if (!fs.existsSync(file)) return next();
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300");
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(fs.readFileSync(file, "utf-8"));
  };
  return {
    name: "legal-pages-dev",
    configureServer(server) {
      server.middlewares.use(serve);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serve);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: "kimi-preview-host",
      config(config) {
        const hosts = config.server?.allowedHosts;
        if (hosts === true || hosts?.includes("3000.proxy.internal")) return;
        return { server: { allowedHosts: ["3000.proxy.internal"] } };
      },
    },
    legalPagesDev(),
    devServer({ entry: "api/boot.ts", exclude: [/^\/(?!api\/).*$/] }),
    react()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@contracts": path.resolve(__dirname, "./contracts"),
      "@db": path.resolve(__dirname, "./db"),
      "db": path.resolve(__dirname, "./db"),
    },
  },
  envDir: path.resolve(__dirname),
  build: {
    outDir: path.resolve(__dirname, "dist/public"),
    emptyOutDir: true,
  },
});
