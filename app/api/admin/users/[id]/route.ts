import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const roleSchema = z.object({
  role: z.enum(["reader", "poet", "admin"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id: userId } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = roleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const { data: updated, error } = await adminDb
    .from("profiles")
    .update({ role: parsed.data.role, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminDb.from("audit_log").insert({
    actor_id: auth.profile.id,
    actor_name: auth.profile.full_name,
    action: `صارف کا کردار تبدیل کیا: ${parsed.data.role}`,
    target_table: "profiles",
    target_id: userId,
    metadata: { full_name: updated.full_name, role: parsed.data.role },
  });

  return NextResponse.json({ profile: updated });
}
