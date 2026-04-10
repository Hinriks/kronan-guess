import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/kronan";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");

  if (!q || q.trim().length < 2) {
    return NextResponse.json([]);
  }

  try {
    const results = await searchProducts(q.trim());
    return NextResponse.json(
      results.map((r) => ({
        sku: r.sku,
        name: r.name,
        thumbnail_url: r.thumbnail,
      }))
    );
  } catch (error) {
    console.error("[search] Search failed:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
