import { type NextRequest, NextResponse } from "next/server";

import { assignDailyProduct } from "@/lib/daily";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const secret =
    request.headers.get("x-cron-secret") ?? request.headers.get("authorization");
  if (
    secret !== process.env.CRON_SECRET &&
    secret !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const today = new Date().toISOString().split("T")[0];
    console.log(`[sync] Assigning daily product for ${today}...`);

    const product = await assignDailyProduct(today);

    if (!product) {
      return NextResponse.json(
        { error: "Failed to assign daily product" },
        { status: 500 }
      );
    }

    console.log(`[sync] Daily product: ${product.sku} — ${product.name}`);

    return NextResponse.json({
      success: true,
      date: today,
      sku: product.sku,
      name: product.name,
    });
  } catch (error) {
    console.error("[sync] Failed:", error);
    return NextResponse.json(
      { error: "Sync failed", details: String(error) },
      { status: 500 }
    );
  }
}
