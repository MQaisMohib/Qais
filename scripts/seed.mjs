import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

// Load .env.local manually
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) process.env[match[1].trim()] = match[2].trim();
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing Supabase URL or Service Role Key in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureUser(email, password, profileData) {
  const { data: list } = await supabase.auth.admin.listUsers();
  let user = list?.users?.find((u) => u.email === email);

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: profileData.full_name,
        role: profileData.role === "admin" ? "poet" : profileData.role,
      },
    });
    if (error) throw error;
    user = data.user;
  }

  const { error: updateErr } = await supabase
    .from("profiles")
    .update({
      username: profileData.username,
      full_name: profileData.full_name,
      full_name_en: profileData.full_name_en,
      role: profileData.role,
      bio: profileData.bio,
      bio_en: profileData.bio_en,
      city: profileData.city,
      is_founder: Boolean(profileData.is_founder),
    })
    .eq("id", user.id);

  if (updateErr) throw updateErr;

  return user.id;
}

async function run() {
  console.log("Seeding Qais database...");

  const qaisId = await ensureUser("admin@qais.pk", "QaisAdmin123!", {
    username: "muhammad-qais",
    full_name: "محمد قیس",
    full_name_en: "Muhammad Qais",
    role: "admin",
    bio: "لفظ میرے لیے دنیا کو ذرا اور محبت سے دیکھنے کا ایک بہانہ ہیں۔ غزل، نظم اور ان کے بیچ کہیں زندگی۔",
    bio_en: "Words are a way to look at the world with a little more tenderness.",
    city: "لاہور، پاکستان",
    is_founder: true,
  });

  const mehrId = await ensureUser("poet@qais.pk", "QaisPoet123!", {
    username: "mehr-fatima",
    full_name: "مہر فاطمہ",
    full_name_en: "Mehr Fatima",
    role: "poet",
    bio: "نظم اور نئی علامتوں کی شاعرہ۔ خاموشی، شام اور یاد کے موضوعات پر لکھتی ہیں۔",
    bio_en: "Contemporary nazm poet exploring memory, dusk, and quietude.",
    city: "اسلام آباد، پاکستان",
  });

  const aliId = await ensureUser("ali@qais.pk", "QaisPoet123!", {
    username: "ali-sahil",
    full_name: "علی ساحل",
    full_name_en: "Ali Sahil",
    role: "poet",
    bio: "کلاسیکی غزل کی روایت کو نئے عہد کے احساس سے جوڑنے کی کوشش۔",
    bio_en: "Weaving classical ghazal craft with modern sensibilities.",
    city: "کراچی، پاکستان",
  });

  await ensureUser("reader@qais.pk", "QaisReader123!", {
    username: "hassan-ahmed",
    full_name: "حسن احمد",
    full_name_en: "Hassan Ahmed",
    role: "reader",
    bio: "اردو ادب اور کتابوں کا شوقین قاری۔",
    bio_en: "Avid reader of Urdu poetry and independent books.",
    city: "لاہور، پاکستان",
  });

  const { data: cats } = await supabase.from("categories").select("id, slug");
  const catMap = Object.fromEntries((cats ?? []).map((c) => [c.slug, c.id]));

  const books = [
    {
      slug: "dil-ki-masafat",
      seller_id: qaisId,
      title: "دل کی مسافت",
      subtitle: "انتخابِ کلام",
      description:
        "محبت، ہجرت اور اپنے اندر کی دنیا کا سفر۔ ساٹھ غزلوں اور بیس نظموں کا ایک ایسا انتخاب جس کی ہر سطر میں آپ اپنا عکس دیکھیں گے۔",
      price_pkr: 1200,
      stock: 42,
      pages: 160,
      binding: "مجلد",
      cover_color: "#752E40",
      category_slug: "ghazal",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: true,
      is_owner_book: true,
    },
    {
      slug: "harf-e-wafa",
      seller_id: qaisId,
      title: "حرفِ وفا",
      subtitle: "غزلیات",
      description: "وفا، انتظار اور شہرِ دل کے موسموں پر مشتمل سلمان قیس کا پہلا شعری مجموعہ۔",
      price_pkr: 850,
      stock: 25,
      pages: 128,
      binding: "پیپر بیک",
      cover_color: "#343632",
      category_slug: "ghazal",
      edition: "دوسرا ایڈیشن",
      status: "approved",
      is_featured: true,
      is_owner_book: true,
    },
    {
      slug: "khamoshiyan",
      seller_id: qaisId,
      title: "خاموشیاں",
      subtitle: "نظمیں اور قطعات",
      description: "وہ باتیں جو کہی نہ جا سکیں — رات کے سناٹے اور صبح کی روشنی کے درمیان لکھی گئی نظمیں۔",
      price_pkr: 850,
      stock: 18,
      pages: 112,
      binding: "مجلد",
      cover_color: "#9A8168",
      category_slug: "nazm",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: true,
      is_owner_book: true,
    },
    {
      slug: "dareechay",
      seller_id: aliId,
      title: "دریچے",
      subtitle: "غزلیات",
      description: "علی ساحل کی غزلوں کا تازہ مجموعہ، جس میں کلاسیکی رچاؤ اور جدید لہجہ یکجا ہیں۔",
      price_pkr: 850,
      stock: 30,
      pages: 140,
      binding: "پیپر بیک",
      cover_color: "#343632",
      category_slug: "ghazal",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: false,
      is_owner_book: false,
    },
    {
      slug: "shehr-e-khayal",
      seller_id: mehrId,
      title: "شہرِ خیال",
      subtitle: "انتخابِ کلام",
      description: "مہر فاطمہ کی منتخب نظمیں اور غزلیں — کاغذ اور روشنائی کا ایک خوبصورت سفر۔",
      price_pkr: 850,
      stock: 35,
      pages: 148,
      binding: "مجلد",
      cover_color: "#752E40",
      category_slug: "nazm",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: false,
      is_owner_book: false,
    },
    {
      slug: "rang-e-safar",
      seller_id: aliId,
      title: "رنگِ سفر",
      subtitle: "سفری نظمیں",
      description: "راستوں، موسموں اور ان کہی باتوں کا خوبصورت شعری مجموعہ۔",
      price_pkr: 950,
      stock: 28,
      pages: 132,
      binding: "پیپر بیک",
      cover_color: "#9A8168",
      category_slug: "nazm",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: false,
      is_owner_book: false,
    },
    {
      slug: "shab-e-intizar",
      seller_id: qaisId,
      title: "شبِ انتظار",
      subtitle: "غزلیات",
      description: "سلمان قیس کی تازہ غزلوں کا انتخاب — رات کی تنہائی اور امید کے چراغ۔",
      price_pkr: 1100,
      stock: 30,
      pages: 152,
      binding: "مجلد",
      cover_color: "#343632",
      category_slug: "ghazal",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: true,
      is_owner_book: true,
    },
    {
      slug: "qatra-qatra",
      seller_id: mehrId,
      title: "قطرہ قطرہ",
      subtitle: "رباعیات",
      description: "زندگی کے مختصر مگر گہرے لمحوں پر مشتمل سو رباعیات کا مجموعہ۔",
      price_pkr: 750,
      stock: 40,
      pages: 104,
      binding: "پیپر بیک",
      cover_color: "#752E40",
      category_slug: "rubai",
      edition: "پہلا ایڈیشن",
      status: "approved",
      is_featured: false,
      is_owner_book: false,
    },
    {
      slug: "aaina-e-sukhan",
      seller_id: aliId,
      title: "آئینۂ سخن",
      subtitle: "منتخب اشعار",
      description: "عصرِ حاضر کے منتخب اشعار اور کلاسیکی روایت کی خوشبو۔",
      price_pkr: 900,
      stock: 20,
      pages: 120,
      binding: "پیپر بیک",
      cover_color: "#9A8168",
      category_slug: "sher",
      edition: "دوسرا ایڈیشن",
      status: "approved",
      is_featured: false,
      is_owner_book: false,
    },
  ];

  for (const b of books) {
    await supabase.from("books").upsert(b, { onConflict: "slug" });
  }

  const { data: dilBook } = await supabase
    .from("books")
    .select("id")
    .eq("slug", "dil-ki-masafat")
    .single();

  const poems = [
    {
      slug: "dil-ne-phir-yaad-kiya",
      author_id: qaisId,
      category_id: catMap["ghazal"],
      book_id: dilBook?.id ?? null,
      title: "دل نے پھر یاد کیا",
      excerpt: "شام کی چپ میں ترا نام لیا ہے میں نے\nاپنے ہر خواب کو اک خط سا لکھا ہے میں نے",
      body: "شام کی چپ میں ترا نام لیا ہے میں نے\nاپنے ہر خواب کو اک خط سا لکھا ہے میں نے\n\nراستے چپ تھے مگر دل نے صدا دی مجھ کو\nتیری یادوں سے نیا راستہ پایا میں نے\n\nایک دیا رات کی دہلیز پہ روشن رکھا\nتیری آمد کا یقیں دل میں بسایا میں نے",
      tags: ["غزل", "شام", "یاد"],
      reading_minutes: 4,
      status: "published",
      is_featured: true,
      is_daily: true,
    },
    {
      slug: "dhoop-ki-dahleez",
      author_id: qaisId,
      category_id: catMap["ghazal"],
      book_id: dilBook?.id ?? null,
      title: "دھوپ کی دہلیز",
      excerpt: "تیری یادوں سے روشنی سی رہی\nدل کے آنگن میں چاندنی سی رہی",
      body: "تیری یادوں سے روشنی سی رہی\nدل کے آنگن میں چاندنی سی رہی\n\nہم نے خاموشیوں کو لفظ دیے\nہر غزل میں تری کمی سی رہی",
      tags: ["غزل", "روشنی", "محبت"],
      reading_minutes: 3,
      status: "published",
      is_featured: true,
      is_daily: false,
    },
    {
      slug: "shaam-ka-ek-khat",
      author_id: mehrId,
      category_id: catMap["ghazal"],
      title: "شام کا ایک خط",
      excerpt: "شام ڈھلتی ہے تو یاد آتا ہے\nکوئی خاموش سا مسکراتا ہے",
      body: "شام ڈھلتی ہے تو یاد آتا ہے\nکوئی خاموش سا مسکراتا ہے\n\nدل کے آنگن میں روشنی سی رہی\nکوئی جگنو دیا جلاتا ہے",
      tags: ["یاد", "شام", "محبت"],
      reading_minutes: 3,
      status: "published",
      is_featured: false,
      is_daily: false,
    },
    {
      slug: "safar-e-khamoshi",
      author_id: aliId,
      category_id: catMap["nazm"],
      title: "سفرِ خاموشی",
      excerpt: "سڑک کے موڑ پر ٹھہری ہوئی شام\nکسی بھولے ہوئے وعدے کا پیغام",
      body: "سڑک کے موڑ پر ٹھہری ہوئی شام\nکسی بھولے ہوئے وعدے کا پیغام\n\nپرندے لوٹ آئے گھونسلوں میں\nمرے اندر ابھی جاری ہے کہرام",
      tags: ["نظم", "شام", "سفر"],
      reading_minutes: 3,
      status: "published",
      is_featured: false,
      is_daily: false,
    },
    {
      slug: "yaad-ka-mausam",
      author_id: mehrId,
      category_id: catMap["nazm"],
      title: "یاد کا موسم",
      excerpt: "ہوا چلی تو دریچے کھلے رہے شب بھر\nکوئی چراغ جلایا نہ بجھ سکا شب بھر",
      body: "ہوا چلی تو دریچے کھلے رہے شب بھر\nکوئی چراغ جلایا نہ بجھ سکا شب بھر",
      tags: ["نظم", "یاد"],
      reading_minutes: 2,
      status: "submitted",
      is_featured: false,
      is_daily: false,
    },
  ];

  for (const p of poems) {
    await supabase.from("poems").upsert(p, { onConflict: "slug" });
  }

  console.log("Seed complete!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
