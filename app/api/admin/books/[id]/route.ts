import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const bookAdminSchema = z.object({
  action: z.enum(["approve", "reject", "toggle_featured"]),
  isFeatured: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id: bookId } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = bookAdminSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const updates =
    parsed.data.action === "toggle_featured"
      ? { is_featured: Boolean(parsed.data.isFeatured) }
      : {
          status: parsed.data.action === "approve" ? "approved" : "rejected",
        };

  const { data: updated, error } = await adminDb
    .from("books")
    .update(updates)
    .eq("id", bookId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminDb.from("audit_log").insert({
    actor_id: auth.profile.id,
    actor_name: auth.profile.full_name,
    action:
      parsed.data.action === "approve"
        ? "کتاب منظور کی"
        : parsed.data.action === "reject"
        ? "کتاب مسترد کی"
        : "نمایاں کتاب اپ ڈیٹ کی",
    target_table: "books",
    target_id: bookId,
    metadata: { title: updated.title, ...updates },
  });

  return NextResponse.json({ book: updated });
}
