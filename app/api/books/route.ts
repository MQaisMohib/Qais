import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sanitizeText } from "@/lib/validators/qais";

const bookSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().min(5).max(3000),
  pricePkr: z.number().int().min(100).max(100000),
  stock: z.number().int().min(1).max(10000),
  pages: z.number().int().min(10).max(3000),
  binding: z.string().min(2).max(40),
  deliveryNote: z.string().min(3).max(200),
  coverPath: z.string().max(300).optional(),
  categorySlug: z.enum(["ghazal", "nazm", "rubai", "sher"]).default("ghazal"),
});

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
  const parsed = bookSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid book details", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const slug = `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const { data: created, error } = await supabase
    .from("books")
    .insert({
      slug,
      seller_id: user.id,
      title: sanitizeText(parsed.data.title),
      description: sanitizeText(parsed.data.description),
      price_pkr: parsed.data.pricePkr,
      stock: parsed.data.stock,
      pages: parsed.data.pages,
      binding: sanitizeText(parsed.data.binding),
      delivery_note: sanitizeText(parsed.data.deliveryNote),
      cover_path: parsed.data.coverPath ?? null,
      category_slug: parsed.data.categorySlug,
      status: "pending",
      is_featured: false,
      is_owner_book: false,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ book: created }, { status: 201 });
}
