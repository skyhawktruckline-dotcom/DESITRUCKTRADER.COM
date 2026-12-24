import type { Hono } from "hono";
import type { HttpBindings } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import fs from "fs";
import path from "path";

type App = Hono<{ Bindings: HttpBindings }>;

// Public legal pages are plain HTML files, so they return HTTP 200 with the
// full text for every client (browsers, app-store reviewers, link checkers
// and bots), including requests that do not send "Accept: text/html".
export const LEGAL_PAGES: Record<string, string> = {
  "/privacy": "privacy",
  "/delete-account": "delete-account",
  "/account-deletion": "delete-account",
  "/delete-data": "delete-data",
  "/data-deletion": "delete-data",
};

export function legalPageDir(requestPath: string): string | undefined {
  const normalized =
    requestPath.length > 1 && requestPath.endsWith("/")
      ? requestPath.slice(0, -1)
      : requestPath;
  return LEGAL_PAGES[normalized];
}

export function serveStaticFiles(app: App, publicDir = "./dist/public") {
  const distPath = path.resolve(publicDir);

  app.use("*", async (c, next) => {
    if (c.req.method !== "GET" && c.req.method !== "HEAD") return next();
    const dir = legalPageDir(c.req.path);
    if (!dir) return next();
    const file = path.resolve(distPath, dir, "index.html");
    if (!fs.existsSync(file)) return next();
    c.header("Content-Type", "text/html; charset=utf-8");
    c.header("Cache-Control", "public, max-age=300");
    if (c.req.method === "HEAD") return c.body(null);
    return c.body(fs.readFileSync(file, "utf-8"));
  });

  app.use("*", serveStatic({ root: publicDir }));

  app.notFound((c) => {
    const accept = c.req.header("accept") ?? "";
    if (!accept.includes("text/html")) {
      return c.json({ error: "Not Found" }, 404);
    }
    const indexPath = path.resolve(distPath, "index.html");
    const content = fs.readFileSync(indexPath, "utf-8");
    return c.html(content);
  });
}
