# ShopNear AI

**An AI-powered shopping assistant that finds products near you.**

Search any product — get real prices, store locations, and in-stock availability from local stores and online retailers.

## ✨ Features

- **Product Search** — Search by name or upload a photo (AI identifies the product)
- **Real Store Data** — Powered by SerpAPI Google Shopping (real prices, ratings, stock)
- **AI Fallback** — When real data is unavailable, AI estimates results (clearly marked)
- **Interactive Map** — View physical stores on OpenStreetMap (free, no API key needed)
- **Location Auto-Detect** — Uses device GPS to fill your city automatically
- **Filters** — Cheapest, Best Rated, Online Only, Physical Stores
- **AI Chat Assistant** — Conversational shopping assistant with tool-calling
- **Dark Theme** — Modern glassmorphism UI with dark mode
- **Saved Items** — Bookmark products to compare later
- **Size Matching** — Filter clothing/shoes by user measurements

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- **Groq API key** (free at https://console.groq.com/keys)
- **SerpAPI key** (optional, free tier at https://serpapi.com/)

### Setup

```bash
# Install dependencies
pnpm install

# Copy env config
cp .env.example .env
# Edit .env with your API keys

# Start the API server
pnpm --filter @workspace/api-server run dev

# In another terminal, start the mobile app
pnpm --filter @workspace/mobile run dev
```

### Required API Keys

| Service | Required | Cost | Purpose |
|---------|----------|------|---------|
| [Groq](https://console.groq.com/keys) | ✅ Yes | Free | AI search, chat, vision |
| [SerpAPI](https://serpapi.com/) | No | 100 free/mo | Real product search data |
| [Clerk](https://clerk.com/) | No | Free | User authentication |

## 🏗 Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────┐
│   Mobile App     │────▶│   API Server     │────▶│   SerpAPI    │
│  (Expo/RN)       │     │  (Express/Node)  │     │  (optional)  │
│                  │     │                  │     ├──────────────┤
│ - Search UI      │     │ - /api/search    │────▶│   Groq LLM   │
│ - Map View       │     │ - /api/chat      │     │  (fallback)  │
│ - AI Chat        │     │ - /api/identify  │     └──────────────┘
│ - Saved Items    │     │ - /api/healthz   │
└─────────────────┘     └──────────────────┘
```

## 🛠 Tech Stack

- **Mobile:** Expo 54, React Native 0.81, Expo Router 6
- **Backend:** Express 5, esbuild, Pino logger
- **AI:** Groq API (llama-3.3-70b, llama-4-scout)
- **Data:** SerpAPI, Drizzle ORM + PostgreSQL
- **UI:** TailwindCSS, shadcn/ui, Framer Motion
- **Maps:** OpenStreetMap (free, no API key)

## 📦 Packages

| Package | Description |
|---------|-------------|
| `artifacts/api-server` | Express API backend |
| `artifacts/mobile` | Expo React Native mobile app |
| `artifacts/mockup-sandbox` | UI component preview (vite) |
| `lib/api-spec` | OpenAPI specification + Orval codegen |
| `lib/api-zod` | Generated Zod validation schemas |
| `lib/api-client-react` | Generated React Query hooks |
| `lib/db` | Drizzle ORM schema + migrations |

## 💰 Monetization

This codebase can be sold as:
1. **White-label app** — Rebrand and deploy for local markets
2. **SaaS template** — Add payment integration and launch as a service
3. **Learning resource** — Full-stack Expo + AI integration example

## 📄 License

MIT - see LICENSE file
