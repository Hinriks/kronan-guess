# AI Agent Prompt: Krónan Product Guessing Game

## Project Overview

Build a full-stack web game called **"Krónan?" (or "Hvað er þetta?")** — a daily Wordle-style guessing game where players identify an Icelandic supermarket product from its silhouetted image. Each guess reveals comparison clues: category match, price direction, country of origin, and shared tags.

The game is inspired by Loldle/Wordle mechanics applied to Krónan's public grocery API.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Vercel
- **Version Control**: GitHub
- **Package Manager**: pnpm

---

## Repository Setup

1. Initialize a new Next.js 15 app with TypeScript and Tailwind CSS v4 via `pnpm create next-app`
2. Set up ESLint + Prettier with strict config
3. Initialize a GitHub repo with a proper `.gitignore`
4. Configure Vercel project linked to the GitHub repo with automatic deployments on `main`
5. Set up branch protection on `main` — require PRs and passing checks
6. Add a comprehensive `README.md` with setup instructions, environment variables, and architecture overview

---

## Environment Variables

```env
# Krónan API
KRONAN_API_TOKEN=your_access_token_here
KRONAN_API_BASE_URL=https://api.kronan.is/api/v1

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Game Config
DAILY_SEED_SALT=some_random_string
```

---

## Supabase Database Schema

Create the following tables with RLS policies:

### `products` table
Cached product data synced from Krónan API daily.
```sql
create table products (
  sku text primary key,
  name text not null,
  price integer not null,
  image_url text,
  thumbnail_url text,
  category_slug text,
  category_name text,
  country_of_origin text,
  tags jsonb default '[]',
  description text,
  price_per_kilo integer,
  last_synced_at timestamptz default now()
);
```

### `daily_products` table
One row per calendar day (UTC), pointing to the product of the day.
```sql
create table daily_products (
  date date primary key,
  sku text references products(sku) not null,
  created_at timestamptz default now()
);
```

### `game_sessions` table
Anonymous per-browser session tracking (no login required).
```sql
create table game_sessions (
  id uuid primary key default gen_random_uuid(),
  session_token text not null,
  date date not null references daily_products(date),
  guesses jsonb default '[]',
  solved boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(session_token, date)
);
```

### `global_stats` table
Aggregated daily stats for the results share screen.
```sql
create table global_stats (
  date date primary key references daily_products(date),
  total_plays integer default 0,
  total_solves integer default 0,
  guess_distribution jsonb default '{"1":0,"2":0,"3":0,"4":0,"5":0,"6":0,"failed":0}'
);
```

Enable Row Level Security on all tables. `game_sessions` should allow insert/update/select by anyone (using session token as the identity). `products` and `daily_products` are read-only for public. `global_stats` is read-only for public.

---

## Backend: API Routes (Next.js Route Handlers)

### `GET /api/products/sync`
- Protected with a secret header (`x-cron-secret`)
- Fetches all products from Krónan API by crawling all category pages
- Upserts into `products` table in Supabase
- Should be triggered daily via Vercel Cron Jobs
- Log sync results (added, updated, skipped counts)

### `GET /api/daily`
- Returns today's product data **without the name** — only: `sku`, `price`, `category`, `country_of_origin`, `tags`, `image_url`
- Also returns `total_players` from `global_stats` for today
- Caches response for 60 seconds

### `POST /api/guess`
Body: `{ session_token: string, sku: string, date: string }`
- Validates the guess SKU exists in `products`
- Fetches the daily product for the given date
- Compares the guess against the daily product and returns clues:
  ```ts
  {
    sku: string,
    name: string,         // revealed on every guess
    thumbnail_url: string,
    correct: boolean,
    clues: {
      category: 'correct' | 'wrong',
      price: 'correct' | 'higher' | 'lower',  // within 10% = correct
      country: 'correct' | 'wrong',
      tags: string[]  // tags shared with the daily product
    }
  }
  ```
- Saves guess to `game_sessions` (upsert by session_token + date)
- On solve or 6th guess, updates `global_stats`
- Max 6 guesses per session per day — return 403 if exceeded

### `GET /api/search?q=term`
- Proxies to Krónan search API using the server-side token
- Returns lightweight results: `{ sku, name, thumbnail_url }`
- Used for the guess autocomplete input
- Rate limit: 30 requests per minute per IP

### `GET /api/stats?date=YYYY-MM-DD`
- Returns public global stats for a given date
- Used for the results/share screen

---

## Krónan API Integration

Create a typed API client at `lib/kronan.ts`:

```ts
// Headers must include: Authorization: AccessToken <token>
// Base: process.env.KRONAN_API_BASE_URL

// Key endpoints to use:
// GET  /categories/                     — fetch category tree
// GET  /categories/{slug}/products/     — paginated products per category
// GET  /products/{sku}/                 — full product detail with image, tags, countryOfOrigin
// POST /products/search/                — search by query string
```

When syncing products, fetch category tree first, then paginate through each leaf category. Fetch full `ProductDetail` for each product to get `image`, `countryOfOrigin`, and `tags`. Cache aggressively — only re-fetch if `last_synced_at` is older than 24 hours.

---

## Daily Product Selection Logic

In `lib/daily.ts`:
- Each day, pick a product deterministically using: `hash(date + DAILY_SEED_SALT) % total_products`
- The same date always resolves to the same product (no randomness at query time)
- Avoid repeating products — keep a rolling exclusion window of last 30 days
- Prefer products that have a real image, a country of origin, and at least 2 tags
- Run selection as part of the nightly cron sync

---

## Frontend: Pages & Components

### `/` — Main Game Page

**Layout:**
- Header with game title, a streak counter (stored in localStorage), and a `?` help button
- Central game area
- Footer with "Made with Krónan API" link

**Game States (managed in a `useGameState` hook):**

1. **Playing state** — silhouette image + guess input + previous guesses table
2. **Won state** — image revealed, confetti, share button, "Come back tomorrow" countdown
3. **Lost state** — image revealed, correct answer shown, share button, countdown

**Silhouette Image:**
- Load the product image in an `<img>` tag
- Apply CSS filter: `brightness(0) saturate(100%)` to create a black silhouette
- As guesses progress (1→6), gradually reveal the image using a CSS clip-path or brightness animation — each wrong guess reveals ~15% more of the image
- Use a smooth CSS transition between reveal states

**Guess Input:**
- A search input that calls `/api/search` with debounce (300ms)
- Dropdown shows matching products with their thumbnail + name
- Keyboard navigable (arrow keys + enter)
- Already-guessed SKUs are greyed out and unselectable
- On selection, submit the guess immediately

**Guess History Table:**
Each row shows a previous guess with animated reveal of each clue cell (stagger left to right):
| Thumbnail | Product Name | Category | Price | Origin | Tags |
|---|---|---|---|---|---|
- Category: ✅ green if correct, ❌ red if wrong
- Price: ⬆️ if daily is higher, ⬇️ if lower, ✅ if within 10%
- Origin: ✅ green if correct, ❌ red if wrong — show country flag emoji
- Tags: show matching tag pills in green, non-matching in grey

**Share Button (on game end):**
Copies to clipboard:
```
Krónan? 🛒 — [date]
Solved in X/6 guesses

🟩🟥🟥🟥
🟩🟩🟥🟥
🟩🟩🟩🟩
```

### `/stats` — Optional Stats Page
- Bar chart of global guess distribution for today
- Total plays, solve rate percentage

### `/how-to-play` — Modal or Page
- Clear visual explanation of the rules
- Show example clue row with labels

---

## Design System

**Do NOT use:**
- Glassmorphism, frosted glass, blur effects on cards
- Purple/violet gradients
- Generic "AI app" aesthetics
- Inter, Roboto, or system-default fonts
- Dark moody hero backgrounds

**DO use:**
- **Color palette**: Bright and playful but clean. Suggested direction: warm cream/off-white background (`#FDFAF3`), deep ink navy for text (`#1A1A2E`), a punchy tomato red as primary accent (`#E83B2A`), a warm sunny yellow as secondary (`#F5C842`), and a fresh mint green for correct clues (`#2ECC8A`). Commit to this palette with CSS custom properties.
- **Typography**: Use a chunky, characterful display font for the game title (e.g. `Fraunces`, `Playfair Display`, or `Syne` from Google Fonts). Body text in a clean but slightly quirky humanist sans (e.g. `DM Sans`, `Plus Jakarta Sans`, or `Outfit`). NOT Inter.
- **Card style**: Solid borders (2px), slight box shadow offset (not blurred), rounded corners (8px max). Think editorial/board game aesthetic.
- **Buttons**: Bold, solid fills with clear hover states. Consider a subtle press animation (`scale(0.97)` on active).
- **Clue cells**: Color-coded with flat fills — no gradients. Use distinct icons.
- **Animations**: Satisfying flip animation on clue reveal (like Wordle). Stagger each cell. Shake animation on invalid guess.
- **Mobile-first**: Game should be fully playable on mobile. Input and table must be thumb-friendly.

---

## Vercel Configuration

`vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/products/sync",
      "schedule": "0 3 * * *"
    }
  ]
}
```

- Nightly sync at 3am UTC
- Set all environment variables in Vercel dashboard
- Enable Vercel Analytics

---

## Session Management

- Generate a UUID `session_token` on first visit, store in `localStorage`
- Pass this token with every `/api/guess` request
- On page load, call `/api/daily` and check if a session exists for today — if so, restore the game state (previous guesses, solved/failed status)
- No login required — fully anonymous

---

## Error Handling & Edge Cases

- If Krónan API is down during sync, use cached products from Supabase (never fail silently — log errors)
- If no product is assigned for today, fall back to a deterministic hash selection at request time
- If a product image fails to load, show a placeholder silhouette shape
- Handle the case where `countryOfOrigin` is null — show "Unknown" with a neutral indicator
- Rate limit the `/api/guess` endpoint to prevent abuse

---

## Code Quality Standards

- All API routes must have proper TypeScript types — no `any`
- Use Zod for request body validation on all POST routes
- Use `@supabase/supabase-js` v2 with typed client generated from schema
- Separate concerns cleanly: `lib/` for business logic, `app/api/` for route handlers, `components/` for UI
- Write JSDoc comments on all exported functions
- Add a `scripts/seed.ts` script to manually trigger a product sync locally
- Use `next/image` for all product images with proper `alt` text

---

## Folder Structure

```
/
├── app/
│   ├── page.tsx                  # Main game page
│   ├── layout.tsx                # Root layout with fonts
│   ├── globals.css               # CSS custom properties, base styles
│   └── api/
│       ├── daily/route.ts
│       ├── guess/route.ts
│       ├── search/route.ts
│       ├── stats/route.ts
│       └── products/
│           └── sync/route.ts
├── components/
│   ├── game/
│   │   ├── GameBoard.tsx         # Main game container
│   │   ├── SilhouetteImage.tsx   # Progressive reveal image
│   │   ├── GuessInput.tsx        # Search + autocomplete
│   │   ├── GuessRow.tsx          # Single guess row with clues
│   │   ├── GuessTable.tsx        # All previous guesses
│   │   └── ResultScreen.tsx      # Win/lose state + share
│   └── ui/
│       ├── Header.tsx
│       ├── Modal.tsx
│       └── HowToPlay.tsx
├── lib/
│   ├── kronan.ts                 # Krónan API client
│   ├── daily.ts                  # Daily product selection logic
│   ├── supabase.ts               # Supabase client (server + browser)
│   ├── session.ts                # Session token management
│   └── clues.ts                  # Clue comparison logic
├── types/
│   └── index.ts                  # Shared TypeScript types
├── scripts/
│   └── seed.ts                   # Manual product sync script
├── supabase/
│   └── migrations/
│       └── 001_initial.sql       # Full schema migration
├── public/
│   └── og-image.png              # Open Graph image for sharing
├── vercel.json
├── .env.local.example
└── README.md
```

---

## Launch Checklist

Before deploying:
- [ ] All environment variables set in Vercel
- [ ] Supabase migrations run
- [ ] Initial product sync triggered manually
- [ ] Daily product seeded for launch date
- [ ] OG image created for social sharing
- [ ] Test on mobile (iOS Safari + Android Chrome)
- [ ] Verify cron job fires correctly on Vercel
- [ ] Add `robots.txt` and `sitemap.xml`
- [ ] Set `<meta>` description and OG tags in `layout.tsx`