import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeText } from "@/lib/validators/qais";
import { sendQaisEmail } from "@/lib/email/resend";

const payoutSchema = z.object({
  amountPkr: z.number().int().min(100).max(500000),
  accountDetails: z.string().min(5).max(200),
});

const CONFIRMED_STATUSES = new Set(["confirmed", "shipped", "delivered"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (!profile || !["poet", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = payoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payout request" }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const [{ data: items }, { data: payouts }, { data: settings }] =
    await Promise.all([
      adminDb
        .from("order_items")
        .select("poet_earning_pkr, orders!inner(status)")
        .eq("seller_id", user.id),
      adminDb.from("payouts").select("amount_pkr, status").eq("poet_id", user.id),
      adminDb.from("platform_settings").select("min_payout_pkr").eq("id", 1).single(),
    ]);

  const minPayout = Number(settings?.min_payout_pkr ?? 1000);
  if (parsed.data.amountPkr < minPayout) {
    return NextResponse.json(
      { error: `Minimum withdrawal is Rs. ${minPayout}` },
      { status: 400 }
    );
  }

  let totalEarning = 0;
  for (const row of items ?? []) {
    const ord = Array.isArray(row.orders) ? row.orders[0] : row.orders;
    if (ord && CONFIRMED_STATUSES.has(ord.status)) {
      totalEarning += row.poet_earning_pkr;
    }
  }

  const withdrawnOrPending = (payouts ?? [])
    .filter((p) => p.status !== "rejected")
    .reduce((sum, p) => sum + p.amount_pkr, 0);

  const available = Math.max(0, totalEarning - withdrawnOrPending);
  if (parsed.data.amountPkr > available) {
    return NextResponse.json(
      { error: "Requested amount exceeds available balance" },
      { status: 400 }
    );
  }

  const { data: created, error } = await adminDb
    .from("payouts")
    .insert({
      poet_id: user.id,
      amount_pkr: parsed.data.amountPkr,
      account_details: sanitizeText(parsed.data.accountDetails),
      status: "requested",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (user.email) {
    await sendQaisEmail({
      to: user.email,
      subject: "Qais — Payout Request Received",
      html: `<p>Salam ${profile.full_name},</p><p>Your payout request of <strong>Rs. ${parsed.data.amountPkr}</strong> has been received and will be processed in 2–3 business days.</p>`,
    });
  }

  return NextResponse.json({ payout: created }, { status: 201 });
}
