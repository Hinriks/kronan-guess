import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const date = request.nextUrl.searchParams.get("date");

  if (!token || !date) {
    return NextResponse.json(null);
  }

  const supabase = createServerClient();

  const { data: session } = await supabase
    .from("game_sessions")
    .select("*")
    .eq("session_token", token)
    .eq("date", date)
    .single();

  return NextResponse.json(session);
}
