/** Product stored in Supabase, synced from Krónan API */
export interface Product {
  sku: string;
  name: string;
  price: number;
  image_url: string | null;
  thumbnail_url: string | null;
  category_slug: string | null;
  category_name: string | null;
  country_of_origin: string | null;
  tags: string[];
  description: string | null;
  price_per_kilo: number | null;
  last_synced_at: string;
}

/** Daily product assignment */
export interface DailyProduct {
  date: string;
  sku: string;
  created_at: string;
}

/** Anonymous game session */
export interface GameSession {
  id: string;
  session_token: string;
  date: string;
  guesses: GuessResult[];
  solved: boolean;
  created_at: string;
  updated_at: string;
}

/** Global stats for a given day */
export interface GlobalStats {
  date: string;
  total_plays: number;
  total_solves: number;
  guess_distribution: GuessDistribution;
}

export interface GuessDistribution {
  "1": number;
  "2": number;
  "3": number;
  "4": number;
  "5": number;
  "6": number;
  failed: number;
}

/** Clue comparison result returned to the client */
export interface ClueResult {
  category: "correct" | "wrong";
  price: "correct" | "higher" | "lower";
  country: "correct" | "wrong";
  tags: string[];
}

/** Full guess result returned from POST /api/guess */
export interface GuessResult {
  sku: string;
  name: string;
  thumbnail_url: string | null;
  correct: boolean;
  clues: ClueResult;
}

/** Lightweight product for search results */
export interface ProductSearchResult {
  sku: string;
  name: string;
  thumbnail_url: string | null;
}

/** Response from GET /api/daily */
export interface DailyResponse {
  sku: string;
  price: number;
  category_name: string | null;
  category_slug: string | null;
  country_of_origin: string | null;
  tags: string[];
  image_url: string | null;
  total_players: number;
  date: string;
}

/** Krónan API types */
export interface KronanCategory {
  slug: string;
  name: string;
  children: KronanCategory[];
}

export interface KronanProduct {
  sku: string;
  name: string;
  price: number;
  image: string | null;
  thumbnail: string | null;
}

export interface KronanProductDetail {
  sku: string;
  name: string;
  price: number;
  image: string | null;
  thumbnail: string | null;
  description: string | null;
  countryOfOrigin: string | null;
  tags: string[];
  pricePerKilo: number | null;
  category: {
    slug: string;
    name: string;
  } | null;
}

export interface KronanSearchResult {
  sku: string;
  name: string;
  thumbnail: string | null;
}

/** Game state for the frontend hook */
export type GameStatus = "playing" | "won" | "lost";

export interface GameState {
  status: GameStatus;
  guesses: GuessResult[];
  date: string;
  dailyProduct: DailyResponse | null;
  maxGuesses: number;
}
