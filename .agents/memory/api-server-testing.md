---
name: api-server testing
description: How to write tests for the Express api-server (route isolation, live-LLM gating).
---

# Testing the api-server

The api-server has no shared test runner — vitest + supertest live as devDeps in
the package itself (`pnpm --filter @workspace/api-server run test`).

## Mount routes in isolation, don't boot the whole app
Importing `src/app.ts` pulls in the dev logger (`src/lib/logger.ts`), which uses a
`pino-pretty` transport that spawns a worker thread. Under a test runner that
worker can hang process exit. It also drags in every router (shopChat, health)
and their deps.

**How to apply:** in tests, build a minimal `express()` app and `app.use()` only
the router under test. The search route reads `req.log` in its error path, so add
a tiny middleware that sets `req.log = { error(){}, info(){} }`. The `test`
script also sets `NODE_ENV=production` as a belt-and-suspenders guard against the
pretty-print transport.

## Brand-accuracy / search tests are LIVE LLM integration
The search route's brand-accuracy behavior lives entirely in the system prompt
(no deterministic logic to unit-test). Tests issue real Groq calls and assert on
*store categories*, not exact names: branded queries must exclude competitor
mono-brand house-label stores (Bata, Ndure, Servis/"Service Shoes", Chen One,
Stylo, Borjan); generic queries must keep a physical+online mix.

**Why tolerant + gated:** the model is non-deterministic. Match banned stores by
whole word/phrase (`\bword\b`), never raw substring — bare "service" collides
with legit names like "Apple Service Center". Gate the suite with
`describe.skipIf(!process.env.GROQ_API_KEY)` so it never fails without a key.
