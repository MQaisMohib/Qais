import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const orderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "payment_review",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id: orderId } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = orderStatusSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const { data: updated, error } = await adminDb
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminDb.from("audit_log").insert({
    actor_id: auth.profile.id,
    actor_name: auth.profile.full_name,
    action: `آرڈر کی کیفیت تبدیل کی: ${parsed.data.status}`,
    target_table: "orders",
    target_id: orderId,
    metadata: { order_number: updated.order_number, status: parsed.data.status },
  });

  return NextResponse.json({ order: updated });
}
