import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Invalid date parameter (expected YYYY-MM-DD)" },
      { status: 400 }
    );
  }

  const supabase = createServerClient();

  const { data: stats, error } = await supabase
    .from("global_stats")
    .select("*")
    .eq("date", date)
    .single();

  if (error || !stats) {
    return NextResponse.json(
      { error: "No stats found for this date" },
      { status: 404 }
    );
  }

  return NextResponse.json(stats, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
    },
  });
}
