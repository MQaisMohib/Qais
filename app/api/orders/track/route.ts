import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const trackSchema = z.object({
  orderNumber: z.string().min(4).max(40),
  email: z.string().email().max(254),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = trackSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid order number and email" },
      { status: 400 }
    );
  }

  const adminDb = createAdminClient();
  const { data: order } = await adminDb
    .from("orders")
    .select(
      "id, order_number, status, payment_method, subtotal_pkr, shipping_pkr, total_pkr, city, created_at"
    )
    .eq("order_number", parsed.data.orderNumber.trim().toUpperCase())
    .ilike("buyer_email", parsed.data.email.trim())
    .maybeSingle();

  if (!order) {
    return NextResponse.json(
      { error: "No order found matching that order number and email" },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
