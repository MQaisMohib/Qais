import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { poemInputSchema, sanitizeText } from "@/lib/validators/qais";

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("poems")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ poems: data ?? [] });
}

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
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["poet", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = poemInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid poem input", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const cleanTitle = sanitizeText(parsed.data.title);
  const cleanBody = sanitizeText(parsed.data.body);
  const cleanTags = parsed.data.tags.map(sanitizeText).filter(Boolean);
  const excerpt = cleanBody.split(/\n\s*\n/)[0]?.slice(0, 220) ?? cleanBody.slice(0, 220);
  const slug = `poem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const readingMinutes = Math.max(1, Math.ceil(cleanBody.split("\n").length / 4));

  const { data: created, error } = await supabase
    .from("poems")
    .insert({
      slug,
      author_id: user.id,
      category_id: parsed.data.categoryId,
      title: cleanTitle,
      excerpt,
      body: cleanBody,
      tags: cleanTags,
      reading_minutes: readingMinutes,
      status: parsed.data.status,
      is_featured: false,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ poem: created }, { status: 201 });
}
