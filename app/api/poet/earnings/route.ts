import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const CONFIRMED_STATUSES = new Set(["confirmed", "shipped", "delivered"]);

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminDb = createAdminClient();

  const [{ data: items }, { data: payouts }, { data: settings }] =
    await Promise.all([
      adminDb
        .from("order_items")
        .select(
          "quantity, unit_price_pkr, poet_earning_pkr, orders!inner(status, created_at)"
        )
        .eq("seller_id", user.id),
      adminDb
        .from("payouts")
        .select("*")
        .eq("poet_id", user.id)
        .order("created_at", { ascending: false }),
      adminDb.from("platform_settings").select("*").eq("id", 1).single(),
    ]);

  let grossSales = 0;
  let totalEarning = 0;
  let booksSold = 0;

  for (const row of items ?? []) {
    const ord = Array.isArray(row.orders) ? row.orders[0] : row.orders;
    if (ord && CONFIRMED_STATUSES.has(ord.status)) {
      grossSales += row.unit_price_pkr * row.quantity;
      totalEarning += row.poet_earning_pkr;
      booksSold += row.quantity;
    }
  }

  const withdrawnOrPending = (payouts ?? [])
    .filter((p) => p.status !== "rejected")
    .reduce((sum, p) => sum + p.amount_pkr, 0);

  const availableBalance = Math.max(0, totalEarning - withdrawnOrPending);
  const commissionAmount = Math.max(0, grossSales - totalEarning);

  return NextResponse.json({
    grossSales,
    commissionAmount,
    totalEarning,
    availableBalance,
    booksSold,
    commissionPercent: Number(settings?.commission_percent ?? 10),
    minPayoutPkr: Number(settings?.min_payout_pkr ?? 1000),
    payouts: payouts ?? [],
  });
}
