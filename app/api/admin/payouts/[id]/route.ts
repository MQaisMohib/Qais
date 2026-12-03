import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const payoutStatusSchema = z.object({
  status: z.enum(["paid", "rejected"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id: payoutId } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = payoutStatusSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const { data: updated, error } = await adminDb
    .from("payouts")
    .update({ status: parsed.data.status })
    .eq("id", payoutId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminDb.from("audit_log").insert({
    actor_id: auth.profile.id,
    actor_name: auth.profile.full_name,
    action:
      parsed.data.status === "paid"
        ? "ادائیگی مکمل کی"
        : "ادائیگی مسترد کی",
    target_table: "payouts",
    target_id: payoutId,
    metadata: { amount_pkr: updated.amount_pkr },
  });

  return NextResponse.json({ payout: updated });
}
