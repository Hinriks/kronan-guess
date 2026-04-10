import type { ClueResult, Product } from "@/types";

const PRICE_TOLERANCE = 0.05; // 5%

/** Compare a guessed product against the daily product and return clues */
export function compareProducts(guess: Product, daily: Product): ClueResult {
  // Category comparison
  const category: ClueResult["category"] =
    guess.category_slug === daily.category_slug ? "correct" : "wrong";

  // Price comparison (within 10% = correct)
  let price: ClueResult["price"];
  const priceDiff = Math.abs(guess.price - daily.price);
  const threshold = daily.price * PRICE_TOLERANCE;
  if (priceDiff <= threshold) {
    price = "correct";
  } else if (daily.price > guess.price) {
    price = "higher";
  } else {
    price = "lower";
  }

  // Country of origin comparison
  const country: ClueResult["country"] =
    (guess.country_of_origin || "").toLowerCase() ===
    (daily.country_of_origin || "").toLowerCase()
      ? "correct"
      : "wrong";

  // Tags: find shared tags
  const dailyTags = new Set(daily.tags.map((t) => t.toLowerCase()));
  const sharedTags = guess.tags.filter((t) => dailyTags.has(t.toLowerCase()));

  return { category, price, country, tags: sharedTags };
}
