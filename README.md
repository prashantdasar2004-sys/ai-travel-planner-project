# Wandr — AI Travel Planner

A full-stack AI-powered travel planner that generates personalized day-by-day itineraries, budget estimates, hotel recommendations, packing lists, and local tips — all from a single form.

**Live Demo:** _[Deploy and add your URL here]_  
**Walkthrough Video:** _[Add Loom/YouTube link here]_

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | Server components, file-based routing, excellent DX |
| Styling | Tailwind CSS | Utility-first, fast iteration, responsive by default |
| Backend | Node.js + Express | Lightweight, async-friendly, familiar ecosystem |
| Database | MongoDB + Mongoose | Flexible schema suits AI-generated nested data (days → activities) |
| AI | Anthropic Claude (claude-sonnet-4-6) | Reliably structured JSON output, strong reasoning for itinerary generation |
| Auth | JWT (jsonwebtoken + bcryptjs) | Stateless, easy to scale, no session store needed |
| State | Zustand (client auth) | Minimal boilerplate, works well with Next.js hydration |

---

## Project Structure

```
ai-travel-planner/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers (auth, trips, itinerary)
│   │   ├── middleware/      # JWT authentication middleware
│   │   ├── models/          # Mongoose schemas (User, Trip)
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # AI service (Anthropic SDK)
│   │   └── utils/           # DB connection
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages
│   │   │   ├── page.tsx          # Landing page
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   └── trips/
│   │   │       ├── new/page.tsx  # Trip creation form
│   │   │       └── [id]/page.tsx # Trip detail + AI generation
│   │   ├── lib/             # API client, Zustand store
│   │   └── types/           # TypeScript interfaces + constants
│   ├── .env.example
│   └── package.json
```

---

## Local Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (`mongod`) or a MongoDB Atlas connection string
- Anthropic API key

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY
npm install
npm run dev
# Runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env: NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## Deployment

### Backend (Railway / Render / Fly.io)
1. Push backend to a Node.js service
2. Set environment variables: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `ANTHROPIC_API_KEY`, `NODE_ENV=production`, `FRONTEND_URL`

### Frontend (Vercel)
1. Connect your GitHub repo, set root directory to `frontend/`
2. Set env var: `NEXT_PUBLIC_API_URL=https://your-backend-url/api`

---

## Architecture

### Request Flow

```
Browser → Next.js (App Router) → Axios → Express API → MongoDB
                                               ↓ (for AI routes)
                                         Anthropic Claude API
```

### Authentication & Authorization

- **Registration/Login**: Password hashed with bcrypt (12 rounds). JWT issued on success.
- **Token storage**: localStorage on the client, sent as `Authorization: Bearer <token>` header.
- **Middleware**: `authenticate` middleware on every protected route decodes the JWT and attaches `req.user`.
- **Data isolation**: Every trip query includes `{ user: req.user._id }` — users physically cannot access other users' data. The `Trip.findByIdAndUser()` static method enforces this as a single-query safeguard.
- **Rate limiting**: Global 100 req/15min, AI endpoints 20 req/hour (cost protection).

### AI Agent Design

The AI service (`backend/src/services/aiService.js`) wraps Anthropic's `claude-sonnet-4-6` model with two functions:

1. **`generateFullItinerary`**: Takes destination, days, budget, interests → returns a complete JSON structure with itinerary, budget breakdown, hotels, packing list, local tips, and trip vibe. The prompt explicitly constrains the output schema and uses enums for type safety.

2. **`regenerateDay`**: Takes the same trip context + a specific day number + an optional natural-language instruction (e.g., "more outdoor activities") → returns a single regenerated day object.

**Why JSON prompting?** Structured JSON output is more reliable than free text for downstream rendering. The prompt says "Respond ONLY with a valid JSON object (no markdown, no extra text)" and the service strips any accidental code fences before parsing.

**Why Sonnet over Haiku?** The itinerary generation requires following a complex nested schema across many fields simultaneously. Sonnet's instruction-following is significantly more reliable here, and the cost difference per trip is ~$0.04 — negligible for user experience.

---

## Creative Feature: Trip Vibe + Extras Bundle

**What it is**: Beyond the core itinerary, every generated trip includes:
- **Trip Vibe** — a single sentence capturing the mood/personality of the trip (e.g., *"A deep dive into ancient temples and sizzling street markets"*)
- **Weather Info** — quick note on typical conditions/best travel time
- **Packing List** — 8 destination-specific items
- **Local Tips** — 5 practical insider tips

**Why I built this**: Standard AI travel tools generate itineraries but leave users to research the surrounding context themselves. The packing list and local tips are the things people Google separately after getting their itinerary. By bundling them into a single AI call, users get a more complete picture in one shot.

The "trip vibe" is the UX differentiator — it's displayed as a hero banner on the trip page and acts as an emotional anchor for the plan. It also makes trips feel more personal and memorable in the dashboard.

**Engineering judgment**: All of this is generated in a single Anthropic API call (the full generation), not separate calls. This keeps latency low and cost predictable. The additional fields add ~200 tokens to the prompt and response but don't require any extra round trips.

---

## Key Design Decisions & Trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| Single AI call for full generation | Lower latency, predictable cost | Larger prompt, slight risk of JSON truncation on very long trips (mitigated by 8000 max_tokens) |
| MongoDB over PostgreSQL | AI output is nested JSON — natural fit. No migrations needed as schema evolves | Less suited for complex relational queries (not needed here) |
| JWT over sessions | Stateless, easier to deploy across services | Token revocation requires blacklist (not implemented — acceptable for MVP) |
| App Router over Pages Router | Modern Next.js, better code splitting | Slightly steeper learning curve, some third-party libs need `'use client'` hints |
| Zustand over Redux | Minimal boilerplate for auth state | Less tooling for complex state (fine for this scope) |

---

## Known Limitations

- **Token revocation**: JWTs aren't invalidated on logout (client-side only). A production system would use a Redis token blacklist or short-lived tokens with refresh.
- **No streaming**: AI generation shows a loading overlay rather than streaming tokens. Streaming would feel faster but adds frontend complexity.
- **No trip sharing**: Trips are private per user. A share-by-link feature would require a public access token on the trip model.
- **Budget estimates are approximate**: Claude provides realistic ballpark figures but not real-time pricing. Integrating a flights/hotels API would improve accuracy.
- **Single currency**: Estimates are in USD. Locale-aware currency would improve UX for non-US users.
