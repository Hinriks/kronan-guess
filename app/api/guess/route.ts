import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";

import { compareProducts } from "@/lib/clues";
import { toProductRow } from "@/lib/daily";
import { fetchProductDetail } from "@/lib/kronan";
import { createServerClient } from "@/lib/supabase";
import type { GuessDistribution, GuessResult, Product } from "@/types";

const MAX_GUESSES = 6;

const GuessSchema = z.object({
  session_token: z.string().min(1),
  sku: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

/** Get a product from the cache, or fetch from Krónan and cache it */
async function getOrFetchProduct(
  sku: string,
  supabase: ReturnType<typeof createServerClient>
): Promise<Product | null> {
  // Check cache first
  const { data: cached } = await supabase
    .from("products")
    .select("*")
    .eq("sku", sku)
    .single();

  if (cached) return cached as Product;

  // Fetch from Krónan API and cache
  try {
    const detail = await fetchProductDetail(sku);
    const row = toProductRow(detail);
    await supabase.from("products").upsert(row, { onConflict: "sku" });
    return row as unknown as Product;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = GuessSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { session_token, sku, date } = parsed.data;
  const supabase = createServerClient();

  // Get the daily product for this date
  const { data: dailyRow } = await supabase
    .from("daily_products")
    .select("sku")
    .eq("date", date)
    .single();

  if (!dailyRow) {
    return NextResponse.json(
      { error: "No daily product for this date" },
      { status: 404 }
    );
  }

  // Get the daily product details (always cached from assignment)
  const dailyProduct = await getOrFetchProduct(dailyRow.sku, supabase);
  if (!dailyProduct) {
    return NextResponse.json(
      { error: "Daily product not found" },
      { status: 500 }
    );
  }

  // Get the guessed product — fetch from Krónan if not cached
  const guessProduct = await getOrFetchProduct(sku, supabase);
  if (!guessProduct) {
    return NextResponse.json(
      { error: "Product not found" },
      { status: 404 }
    );
  }

  // Reject products missing key fields
  if (
    !guessProduct.country_of_origin?.trim() ||
    !guessProduct.tags ||
    guessProduct.tags.length === 0
  ) {
    return NextResponse.json(
      { error: "Vara ekki gild — vantar upplýsingar" },
      { status: 422 }
    );
  }

  // Get or create session
  const { data: session } = await supabase
    .from("game_sessions")
    .select("*")
    .eq("session_token", session_token)
    .eq("date", date)
    .single();

  const previousGuesses: GuessResult[] = session?.guesses ?? [];

  if (session?.solved) {
    return NextResponse.json(
      { error: "Already solved", guesses: previousGuesses },
      { status: 403 }
    );
  }

  if (previousGuesses.length >= MAX_GUESSES) {
    return NextResponse.json(
      { error: "Maximum guesses reached", guesses: previousGuesses },
      { status: 403 }
    );
  }

  if (previousGuesses.some((g) => g.sku === sku)) {
    return NextResponse.json(
      { error: "Already guessed this product" },
      { status: 400 }
    );
  }

  // Compare the guess
  const clues = compareProducts(guessProduct, dailyProduct);
  const correct = sku === dailyRow.sku;

  const guessResult: GuessResult = {
    sku: guessProduct.sku,
    name: guessProduct.name,
    thumbnail_url: guessProduct.thumbnail_url,
    correct,
    clues,
  };

  const updatedGuesses = [...previousGuesses, guessResult];
  const solved = correct;
  const gameOver = solved || updatedGuesses.length >= MAX_GUESSES;

  // Upsert session
  if (session) {
    await supabase
      .from("game_sessions")
      .update({
        guesses: updatedGuesses,
        solved,
        updated_at: new Date().toISOString(),
      })
      .eq("id", session.id);
  } else {
    await supabase.from("game_sessions").insert({
      session_token,
      date,
      guesses: updatedGuesses,
      solved,
    });
  }

  // Update global stats on game over
  if (gameOver) {
    const { data: stats } = await supabase
      .from("global_stats")
      .select("*")
      .eq("date", date)
      .single();

    if (stats) {
      const distribution = stats.guess_distribution as GuessDistribution;
      if (solved) {
        const guessNum = updatedGuesses.length.toString() as keyof Omit<
          GuessDistribution,
          "failed"
        >;
        distribution[guessNum] = (distribution[guessNum] || 0) + 1;
      } else {
        distribution.failed = (distribution.failed || 0) + 1;
      }

      await supabase
        .from("global_stats")
        .update({
          total_plays: (stats.total_plays || 0) + 1,
          total_solves: (stats.total_solves || 0) + (solved ? 1 : 0),
          guess_distribution: distribution,
        })
        .eq("date", date);
    }
  }

  // If game is over and lost, reveal the answer
  let answer: { name: string; image_url: string | null } | undefined;
  if (gameOver && !solved) {
    answer = { name: dailyProduct.name, image_url: dailyProduct.image_url };
  }

  return NextResponse.json({
    guess: guessResult,
    guesses: updatedGuesses,
    solved,
    game_over: gameOver,
    guesses_remaining: MAX_GUESSES - updatedGuesses.length,
    answer,
  });
}
