/**
 * Brand-accuracy regression tests for the /search route.
 *
 * These are integration tests that verify search results. They can use either:
 * - SerpAPI for real web search (requires SERPAPI_API_KEY)
 * - Groq LLM for AI-estimated results (requires GROQ_API_KEY)
 * 
 * If neither API key is set, the suite is skipped. Run with:
 *
 *   pnpm --filter @workspace/api-server run test
 *
 * Because the model is non-deterministic, assertions are intentionally
 * tolerant: they check store *categories* (no competitor house-label stores for
 * a branded search; a local + online mix for a generic search) rather than
 * exact store names.
 */
import { describe, it, expect } from "vitest";
import express, { type Express } from "express";
import request from "supertest";
import searchRouter from "./search";

const HAS_SERPAPI_KEY = Boolean(process.env.SERPAPI_API_KEY);
const HAS_GROQ_KEY = Boolean(process.env.GROQ_API_KEY);
const HAS_KEY = HAS_SERPAPI_KEY || HAS_GROQ_KEY;

// Single-brand retailers that only sell their own house label. None of these
// stock other brands, so they must never appear for another brand's search.
// Matched as whole words/phrases (see `mentionsStore`) so generic tokens like
// "service" don't false-positive on legitimate names (e.g. "Apple Service Center").
const HOUSE_LABEL_STORES = [
  "bata",
  "ndure",
  "servis",
  "service shoes",
  "chen one",
  "stylo",
  "borjan",
];

function mentionsStore(name: string, banned: string): boolean {
  const escaped = banned.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`).test(name);
}

function makeApp(): Express {
  const app = express();
  app.use(express.json());
  // The route uses `req.log` in its error path; supply a no-op logger so the
  // handler works without the pino-http middleware (which spawns a worker).
  app.use((req, _res, next) => {
    (req as unknown as { log: { error: () => void; info: () => void } }).log = {
      error: () => {},
      info: () => {},
    };
    next();
  });
  app.use(searchRouter);
  return app;
}

function search(body: Record<string, unknown>) {
  return request(makeApp()).post("/search").send(body);
}

function storeNames(results: Array<{ storeName: string }>): string[] {
  return results.map((r) => r.storeName.toLowerCase());
}

function expectNoHouseLabelStores(names: string[]) {
  for (const banned of HOUSE_LABEL_STORES) {
    const offender = names.find((n) => mentionsStore(n, banned));
    expect(
      offender,
      `unexpected house-label store "${offender}" (matched "${banned}")`,
    ).toBeUndefined();
  }
}

describe.skipIf(!HAS_KEY)(
  "search brand accuracy (requires GROQ_API_KEY)",
  () => {
    it("excludes competitor house-label stores for a branded shoe search", async () => {
      const res = await search({
        country: "Pakistan",
        city: "Lahore",
        product: "Nike Air Force 1",
      });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.results)).toBe(true);
      expect(res.body.results.length).toBeGreaterThan(0);
      expectNoHouseLabelStores(storeNames(res.body.results));
    });

    it("excludes shoe house-label stores for a branded electronics search", async () => {
      const res = await search({
        country: "Pakistan",
        city: "Karachi",
        product: "iPhone 16 Pro",
      });
      expect(res.status).toBe(200);
      expect(res.body.results.length).toBeGreaterThan(0);
      expectNoHouseLabelStores(storeNames(res.body.results));
    });

    it("returns the normal local + online mix for a generic category search", async () => {
      const res = await search({
        country: "Pakistan",
        city: "Lahore",
        product: "running shoes",
      });
      expect(res.status).toBe(200);
      expect(res.body.results.length).toBeGreaterThan(0);
      const types = (res.body.results as Array<{ storeType: string }>).map(
        (r) => r.storeType,
      );
      expect(types).toContain("physical");
      expect(types).toContain("online");
    });
  },
);
