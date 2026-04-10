import type { Product } from "@/types";

import { fetchRandomProduct } from "./kronan";
import { createServerClient } from "./supabase";

const SALT = process.env.DAILY_SEED_SALT || "kronan-default-salt";

/** Deterministic hash of a string, returns a positive integer */
async function hashString(input: string): Promise<number> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = new Uint8Array(hashBuffer);
  return ((hashArray[0] << 24) | (hashArray[1] << 16) | (hashArray[2] << 8) | hashArray[3]) >>> 0;
}

/** Convert a Krónan API product detail into a products table row */
function toProductRow(detail: {
  sku: string;
  name: string;
  price: number;
  image: string | null;
  thumbnail: string | null;
  description: string | null;
  countryOfOrigin: string | null;
  tags: string[];
  pricePerKilo: number | null;
  category: { slug: string; name: string } | null;
}) {
  return {
    sku: detail.sku,
    name: detail.name,
    price: detail.price,
    image_url: detail.image,
    thumbnail_url: detail.thumbnail,
    category_slug: detail.category?.slug ?? null,
    category_name: detail.category?.name ?? null,
    country_of_origin: detail.countryOfOrigin,
    tags: detail.tags || [],
    description: detail.description,
    price_per_kilo: detail.pricePerKilo,
    last_synced_at: new Date().toISOString(),
  };
}

/** Get the daily product for a given date if it's already assigned */
export async function getDailyProduct(dateStr: string): Promise<Product | null> {
  const supabase = createServerClient();

  const { data: existing } = await supabase
    .from("daily_products")
    .select("sku")
    .eq("date", dateStr)
    .single();

  if (existing) {
    const { data: product } = await supabase
      .from("products")
      .select("*")
      .eq("sku", existing.sku)
      .single();
    return product as Product | null;
  }

  return null;
}

/** Pick a product from Krónan and assign it as today's daily product.
 *  Makes ~3 Krónan API calls: categories, one category page, one product detail. */
export async function assignDailyProduct(dateStr: string): Promise<Product | null> {
  const supabase = createServerClient();

  // Already assigned? Return it.
  const existing = await getDailyProduct(dateStr);
  if (existing) return existing;

  // Pick a random product from Krónan using a deterministic seed
  const seed = await hashString(dateStr + SALT);
  const detail = await fetchRandomProduct(seed);

  // Cache it in the products table
  const row = toProductRow(detail);
  await supabase.from("products").upsert(row, { onConflict: "sku" });

  // Assign as daily product
  await supabase.from("daily_products").insert({ date: dateStr, sku: detail.sku });

  // Initialize global stats for today
  await supabase.from("global_stats").insert({ date: dateStr });

  return row as unknown as Product;
}

/** Fetch a product by SKU — check cache first, then fetch from Krónan and cache it */
export { toProductRow };
