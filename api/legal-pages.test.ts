import { Hono } from "hono";
import type { HttpBindings } from "@hono/node-server";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LEGAL_PAGES, legalPageDir, serveStaticFiles } from "./lib/vite";

const publicDir = path.resolve(import.meta.dirname, "../public");

function appWithLegalPages() {
  const app = new Hono<{ Bindings: HttpBindings }>();
  serveStaticFiles(app, publicDir);
  return app;
}

const requiredText: Record<string, string[]> = {
  privacy: [
    "Privacy Policy",
    "Desi Truck Trader",
    "Account deletion",
    "Data deletion",
    "Information we collect",
    "We do not sell your personal information",
    "PIPEDA",
    "info@desitrucktrader.com",
  ],
  "delete-account": [
    "Account Deletion",
    "Desi Truck Trader",
    "How to request account deletion",
    "saved listings",
    "business storefront profile",
    "30 days",
    "payment and billing records",
    "info@desitrucktrader.com",
  ],
  "delete-data": [
    "Data Deletion",
    "Desi Truck Trader",
    "without deleting your account",
    "Listings",
    "Photos",
    "Contact information",
    "Messages and requests",
    "30 days",
    "info@desitrucktrader.com",
  ],
};

describe("legal page routing", () => {
  it("maps canonical paths and aliases, including a trailing slash", () => {
    expect(legalPageDir("/privacy")).toBe("privacy");
    expect(legalPageDir("/privacy/")).toBe("privacy");
    expect(legalPageDir("/delete-account")).toBe("delete-account");
    expect(legalPageDir("/account-deletion/")).toBe("delete-account");
    expect(legalPageDir("/delete-data")).toBe("delete-data");
    expect(legalPageDir("/data-deletion")).toBe("delete-data");
    expect(legalPageDir("/terms")).toBeUndefined();
  });

  it("keeps a static HTML file for every legal page directory", () => {
    for (const dir of new Set(Object.values(LEGAL_PAGES))) {
      const file = path.join(publicDir, dir, "index.html");
      expect(fs.existsSync(file), file).toBe(true);
    }
  });
});

describe("legal pages return HTTP 200 to every client", () => {
  const paths = [
    "/privacy",
    "/privacy/",
    "/delete-account",
    "/delete-account/",
    "/account-deletion",
    "/account-deletion/",
    "/delete-data",
    "/delete-data/",
    "/data-deletion",
    "/data-deletion/",
  ];

  it.each(paths)("GET %s without Accept: text/html", async (requestPath) => {
    const app = appWithLegalPages();
    const response = await app.request(requestPath, {
      headers: { Accept: "*/*" },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toMatch(/text\/html/);
    const body = await response.text();
    const dir = legalPageDir(requestPath);
    expect(dir).toBeTruthy();
    for (const snippet of requiredText[dir!]) {
      expect(body).toContain(snippet);
    }
  });

  it.each(paths)("GET %s with Accept: text/html", async (requestPath) => {
    const app = appWithLegalPages();
    const response = await app.request(requestPath, {
      headers: { Accept: "text/html" },
    });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Desi Truck Trader");
  });

  it.each(paths)("HEAD %s returns 200 with an empty body", async (requestPath) => {
    const app = appWithLegalPages();
    const response = await app.request(requestPath, { method: "HEAD" });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
  });

  it("still returns JSON 404 for unknown paths that are not HTML navigations", async () => {
    const app = appWithLegalPages();
    const response = await app.request("/this-page-does-not-exist", {
      headers: { Accept: "*/*" },
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not Found" });
  });
});
