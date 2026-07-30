# ShopNear AI

**An AI-powered shopping assistant that finds products near you.**

Search any product — get real-time prices, store locations, ratings, and availability from local stores and online retailers.

## ✨ Features

- **Product Search** — Search by name or upload a photo (AI identifies the product)
- **Real Store Data** — Powered by SerpAPI Google Shopping (real prices, ratings, stock)
- **AI Fallback** — When real data is unavailable, AI estimates results (clearly marked)
- **Demo Mode** — Works out of the box with pre-seeded demo data (no API keys needed)
- **Interactive Map** — View physical stores on an interactive OpenStreetMap map (free, no API key)
- **Location Auto-Detect** — Uses device GPS to fill your city automatically
- **Filters** — Cheapest, Best Rated, Online Only, Physical Stores, Fast Delivery
- **AI Chat Assistant** — Conversational shopping assistant with tool-calling
- **Dark Theme** — Modern glassmorphism UI with dark mode
- **Saved Items** — Bookmark products to compare later
- **Size Matching** — Filter clothing/shoes by user measurements
- **Photo Search** — Take or upload a photo to identify and search for products

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+ (`npm install -g pnpm`)
- Expo Go app on your phone (for mobile testing)

### Setup (Demo Mode — no API keys needed)

```bash
# Clone the repo
git clone https://github.com/yourusername/Shop-Near.ai.git
cd Shop-Near.ai

# Install dependencies
pnpm install

# Copy env config (demo mode is ON by default)
cp .env.example .env

# Start the API server
pnpm --filter @workspace/api-server run dev

# In another terminal, start the mobile app
pnpm --filter @workspace/mobile run dev

# Scan the QR code with Expo Go on your phone
```

The app works immediately with pre-seeded demo data. No API keys required.

### Live Mode (for real data)

1. Get a free Gemini API key: https://aistudio.google.com/apikey
2. Set `DEMO_MODE=false` and `AI_API_KEY=your_key` in `.env`
3. Restart the API server

### Docker Deployment

```bash
# Build and run with Docker
docker compose up --build
```

The API server will be available at http://localhost:3000.

## 🏗 Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────┐
│   Mobile App     │────▶│   API Server     │────▶│   SerpAPI    │
│  (Expo/RN)       │     │  (Express/Node)  │     │  (optional)  │
│                  │     │                  │     ├──────────────┤
│ - Search UI      │     │ - /api/search    │────▶│   AI (LLM)   │
│ - Map View       │     │ - /api/chat      │     │  (fallback)  │
│ - AI Chat        │     │ - /api/identify  │     └──────────────┘
│ - Saved Items    │     │ - /api/healthz   │
└─────────────────┘     └──────────────────┘
```

## 📸 Screenshots

*(Screenshots folder available — take screenshots of the app running in demo mode)*

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Mobile** | Expo 54, React Native 0.81, Expo Router 6 |
| **Backend** | Express 5, esbuild, Pino logger |
| **AI** | Gemini / Groq / any OpenAI-compatible API |
| **Data** | SerpAPI (real) or AI-generated (fallback) / Demo data (pre-seeded) |
| **UI** | Dark mode glassmorphism, Animated backgrounds |
| **Maps** | OpenStreetMap + Leaflet (free, no API key) |

## 💰 Why Buy This?

### For Developers
- **Complete full-stack app** — frontend + backend + AI integration
- **Works immediately** — demo mode means no setup frustration
- **Easy to customize** — clean code, well-organized monorepo
- **Multi-AI support** — works with Gemini, Groq, or any OpenAI-compatible API

### For Businesses
- **White-label ready** — rebrand and launch in your local market
- **No monthly fees** — uses free-tier APIs (Gemini is free, SerpAPI has free tier)
- **Self-hosted** — deploy with Docker, no vendor lock-in
- **Real data when available** — SerpAPI integration for live pricing

## 📦 What's Included

| Item | Description |
|------|-------------|
| Expo React Native mobile app | Cross-platform (iOS + Android + Web) |
| Express API server | RESTful backend with rate limiting |
| AI integration | Gemini / Groq / OpenAI-compatible |
| Map view | Interactive store locations with OpenStreetMap |
| Docker setup | One-command deployment |
| Full documentation | Setup, configuration, monetization guide |

## 🔧 Configuration

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `DEMO_MODE` | No | `true` | Run with pre-seeded demo data |
| `AI_API_KEY` | For live | — | Gemini/Groq/OpenAI API key |
| `SERPAPI_API_KEY` | No | — | Real product search data |
| `PORT` | No | `3000` | API server port |

## 💵 Monetization Ideas

1. **White-label app** — Rebrand for local markets (Pakistan, UAE, India, etc.)
2. **SaaS template** — Add Stripe integration and launch as a service
3. **Learning resource** — Full-stack Expo + AI integration example
4. **Agency portfolio** — Showcase to clients as a proof of concept

## 📄 License

MIT — Free to modify, sell, and distribute.
