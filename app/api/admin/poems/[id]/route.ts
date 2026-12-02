import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const reviewSchema = z.object({
  action: z.enum(["publish", "reject"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: poemId } = await context.params;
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

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const nextStatus = parsed.data.action === "publish" ? "published" : "rejected";

  const { data: updated, error } = await supabase
    .from("poems")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", poemId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const adminDb = createAdminClient();
  await adminDb.from("audit_log").insert({
    actor_id: user.id,
    actor_name: profile.full_name,
    action: parsed.data.action === "publish" ? "کلام شائع کیا" : "کلام واپس بھیجا",
    target_table: "poems",
    target_id: poemId,
    metadata: { title: updated.title, status: nextStatus },
  });

  return NextResponse.json({ poem: updated });
}
