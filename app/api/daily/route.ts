import { NextResponse } from "next/server";

import { assignDailyProduct } from "@/lib/daily";
import { createServerClient } from "@/lib/supabase";
import type { DailyResponse } from "@/types";

export async function GET() {
  const supabase = createServerClient();
  const today = new Date().toISOString().split("T")[0];

  try {
    // Get or assign today's product
    const product = await assignDailyProduct(today);

    if (!product) {
      return NextResponse.json(
        { error: "No daily product available" },
        { status: 503 }
      );
    }

    // Get total players from global stats
    const { data: stats } = await supabase
      .from("global_stats")
      .select("total_plays")
      .eq("date", today)
      .single();

    const response: DailyResponse = {
      sku: product.sku,
      price: product.price,
      category_name: product.category_name,
      category_slug: product.category_slug,
      country_of_origin: product.country_of_origin,
      tags: product.tags,
      image_url: product.image_url,
      total_players: stats?.total_plays ?? 0,
      date: today,
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
      },
    });
  } catch (error) {
    console.error("[daily] Failed to get daily product:", error);
    return NextResponse.json(
      { error: "Failed to get daily product" },
      { status: 500 }
    );
  }
}
