import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const CONFIRMED = new Set(["confirmed", "shipped", "delivered"]);

export async function GET() {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const adminDb = createAdminClient();
  const [
    { data: orders },
    { data: orderItems },
    { data: payouts },
    { data: auditLog },
  ] = await Promise.all([
    adminDb
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    adminDb
      .from("order_items")
      .select("unit_price_pkr, quantity, poet_earning_pkr, orders!inner(status)"),
    adminDb
      .from("payouts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    adminDb
      .from("audit_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  let totalSales = 0;
  let platformRevenue = 0;

  for (const item of orderItems ?? []) {
    const ord = Array.isArray(item.orders) ? item.orders[0] : item.orders;
    if (ord && CONFIRMED.has(ord.status)) {
      const gross = item.unit_price_pkr * item.quantity;
      totalSales += gross;
      platformRevenue += Math.max(0, gross - item.poet_earning_pkr);
    }
  }

  return NextResponse.json({
    totalSales,
    platformRevenue,
    orders: orders ?? [],
    payouts: payouts ?? [],
    auditLog: auditLog ?? [],
  });
}
