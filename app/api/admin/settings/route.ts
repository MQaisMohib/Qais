import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const settingsSchema = z.object({
  commissionPercent: z.number().min(0).max(50),
});

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const json = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Commission must be between 0 and 50" },
      { status: 400 }
    );
  }

  const adminDb = createAdminClient();
  const { data: updated, error } = await adminDb
    .from("platform_settings")
    .update({
      commission_percent: parsed.data.commissionPercent,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminDb.from("audit_log").insert({
    actor_id: auth.profile.id,
    actor_name: auth.profile.full_name,
    action: `کمیشن کی شرح ${parsed.data.commissionPercent}% مقرر کی`,
    target_table: "platform_settings",
    target_id: "1",
    metadata: { commission_percent: parsed.data.commissionPercent },
  });

  return NextResponse.json({ settings: updated });
}
