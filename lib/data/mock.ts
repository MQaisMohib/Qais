import type {
  AuditLogEntry,
  Book,
  Category,
  Order,
  Payout,
  PlatformSettings,
  Poem,
  PoemComment,
  Profile,
} from "./types";

export const PLATFORM_SETTINGS: PlatformSettings = {
  commission_percent: 10,
  shipping_fee_pkr: 200,
  min_payout_pkr: 1000,
};

export const CATEGORIES: Category[] = [
  { id: "cat-ghazal", slug: "ghazal", name_ur: "غزل", name_en: "Ghazal" },
  { id: "cat-nazm", slug: "nazm", name_ur: "نظم", name_en: "Nazm" },
  { id: "cat-rubai", slug: "rubai", name_ur: "رباعی", name_en: "Rubai" },
  { id: "cat-sher", slug: "sher", name_ur: "شعر", name_en: "Sher" },
];

export const PROFILES: Profile[] = [
  {
    id: "poet-qais",
    username: "salman-qais",
    full_name: "سلمان قیس",
    full_name_en: "Salman Qais",
    role: "admin",
    bio: "لفظ میرے لیے دنیا کو ذرا اور محبت سے دیکھنے کا ایک بہانہ ہیں۔ غزل، نظم اور ان کے بیچ کہیں زندگی۔",
    bio_en:
      "Words are a way to look at the world with a little more tenderness. Ghazal, nazm, and life somewhere in between.",
    city: "لاہور، پاکستان",
    city_en: "Lahore, Pakistan",
    followers_count: 4200,
    poems_count: 48,
    books_count: 3,
    is_founder: true,
  },
  {
    id: "poet-mehr",
    username: "mehr-fatima",
    full_name: "مہر فاطمہ",
    full_name_en: "Mehr Fatima",
    role: "poet",
    bio: "نظم اور نئی علامتوں کی شاعرہ۔ خاموشی، شام اور یاد کے موضوعات پر لکھتی ہیں۔",
    bio_en: "Contemporary nazm poet exploring memory, dusk, and quietude.",
    city: "اسلام آباد، پاکستان",
    city_en: "Islamabad, Pakistan",
    followers_count: 1850,
    poems_count: 24,
    books_count: 1,
  },
  {
    id: "poet-ali",
    username: "ali-sahil",
    full_name: "علی ساحل",
    full_name_en: "Ali Sahil",
    role: "poet",
    bio: "کلاسیکی غزل کی روایت کو نئے عہد کے احساس سے جوڑنے کی کوشش۔",
    bio_en: "Weaving classical ghazal craft with modern sensibilities.",
    city: "کراچی، پاکستان",
    city_en: "Karachi, Pakistan",
    followers_count: 2340,
    poems_count: 36,
    books_count: 1,
  },
  {
    id: "poet-zainab",
    username: "zainab-noor",
    full_name: "زینب نور",
    full_name_en: "Zainab Noor",
    role: "poet",
    bio: "سفر، بارش اور تنہائی کے رنگوں میں ڈوبی شاعری۔",
    bio_en: "Poetry steeped in travel, monsoon rain, and solitude.",
    city: "ملتان، پاکستان",
    city_en: "Multan, Pakistan",
    followers_count: 980,
    poems_count: 18,
    books_count: 1,
  },
  {
    id: "reader-hassan",
    username: "hassan-ahmed",
    full_name: "حسن احمد",
    full_name_en: "Hassan Ahmed",
    role: "reader",
    bio: "اردو ادب اور کتابوں کا شوقین قاری۔",
    bio_en: "Avid reader of Urdu poetry and independent books.",
    city: "لاہور، پاکستان",
    city_en: "Lahore, Pakistan",
    followers_count: 0,
    poems_count: 0,
    books_count: 0,
  },
];

export const BOOKS: Book[] = [
  {
    id: "book-dil-ki-masafat",
    slug: "dil-ki-masafat",
    seller_id: "poet-qais",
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
    status: "approved",
    is_featured: true,
    is_owner_book: true,
    edition: "پہلا ایڈیشن",
    rating: 4.8,
    reviews_count: 32,
    delivery_note: "پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن",
    created_at: "2026-11-10",
  },
  {
    id: "book-harf-e-wafa",
    slug: "harf-e-wafa",
    seller_id: "poet-qais",
    title: "حرفِ وفا",
    subtitle: "غزلیات",
    description:
      "وفا، انتظار اور شہرِ دل کے موسموں پر مشتمل سلمان قیس کا پہلا شعری مجموعہ۔",
    price_pkr: 850,
    stock: 25,
    pages: 128,
    binding: "پیپر بیک",
    cover_color: "#343632",
    category_slug: "ghazal",
    status: "approved",
    is_featured: true,
    is_owner_book: true,
    edition: "دوسرا ایڈیشن",
    rating: 4.7,
    reviews_count: 19,
    delivery_note: "پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن",
    created_at: "2026-10-02",
  },
  {
    id: "book-khamoshiyan",
    slug: "khamoshiyan",
    seller_id: "poet-qais",
    title: "خاموشیاں",
    subtitle: "نظمیں اور قطعات",
    description:
      "وہ باتیں جو کہی نہ جا سکیں — رات کے سناٹے اور صبح کی روشنی کے درمیان لکھی گئی نظمیں۔",
    price_pkr: 850,
    stock: 18,
    pages: 112,
    binding: "مجلد",
    cover_color: "#9A8168",
    category_slug: "nazm",
    status: "approved",
    is_featured: true,
    is_owner_book: true,
    edition: "پہلا ایڈیشن",
    rating: 4.9,
    reviews_count: 24,
    delivery_note: "پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن",
    created_at: "2026-09-18",
  },
  {
    id: "book-dareechay",
    slug: "dareechay",
    seller_id: "poet-ali",
    title: "دریچے",
    subtitle: "غزلیات",
    description:
      "علی ساحل کی غزلوں کا تازہ مجموعہ، جس میں کلاسیکی رچاؤ اور جدید لہجہ یکجا ہیں۔",
    price_pkr: 850,
    stock: 30,
    pages: 140,
    binding: "پیپر بیک",
    cover_color: "#343632",
    category_slug: "ghazal",
    status: "approved",
    is_featured: false,
    edition: "پہلا ایڈیشن",
    rating: 4.6,
    reviews_count: 14,
    delivery_note: "پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن",
    created_at: "2026-11-20",
  },
  {
    id: "book-rang-e-safar",
    slug: "rang-e-safar",
    seller_id: "poet-zainab",
    title: "رنگِ سفر",
    subtitle: "نظمیں",
    description:
      "زینب نور کی نظموں میں راستوں، موسموں اور یادوں کی مہک۔",
    price_pkr: 850,
    stock: 22,
    pages: 118,
    binding: "پیپر بیک",
    cover_color: "#9A8168",
    category_slug: "nazm",
    status: "approved",
    is_featured: false,
    edition: "پہلا ایڈیشن",
    rating: 4.8,
    reviews_count: 11,
    delivery_note: "پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن",
    created_at: "2026-11-25",
  },
  {
    id: "book-shehr-e-khayal",
    slug: "shehr-e-khayal",
    seller_id: "poet-mehr",
    title: "شہرِ خیال",
    subtitle: "انتخابِ کلام",
    description:
      "مہر فاطمہ کی منتخب نظمیں اور غزلیں — کاغذ اور روشنائی کا ایک خوبصورت سفر۔",
    price_pkr: 850,
    stock: 35,
    pages: 148,
    binding: "مجلد",
    cover_color: "#752E40",
    category_slug: "nazm",
    status: "approved",
    is_featured: false,
    edition: "پہلا ایڈیشن",
    rating: 4.9,
    reviews_count: 27,
    delivery_note: "پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن",
    created_at: "2026-11-28",
  },
];

export const POEMS: Poem[] = [
  {
    id: "poem-dil-ne-phir-yaad-kiya",
    slug: "dil-ne-phir-yaad-kiya",
    author_id: "poet-qais",
    category_id: "cat-ghazal",
    title: "دل نے پھر یاد کیا",
    excerpt:
      "شام کی چپ میں ترا نام لیا ہے میں نے\nاپنے ہر خواب کو اک خط سا لکھا ہے میں نے",
    body: `شام کی چپ میں ترا نام لیا ہے میں نے
اپنے ہر خواب کو اک خط سا لکھا ہے میں نے

راستے چپ تھے مگر دل نے صدا دی مجھ کو
تیری یادوں سے نیا راستہ پایا میں نے

ایک دیا رات کی دہلیز پہ روشن رکھا
تیری آمد کا یقیں دل میں بسایا میں نے`,
    tags: ["غزل", "شام", "یاد"],
    reading_minutes: 4,
    likes_count: 128,
    status: "published",
    is_featured: true,
    is_daily: true,
    book_id: "book-dil-ki-masafat",
    created_at: "2026-12-02",
  },
  {
    id: "poem-dhoop-ki-dahleez",
    slug: "dhoop-ki-dahleez",
    author_id: "poet-qais",
    category_id: "cat-ghazal",
    title: "دھوپ کی دہلیز",
    excerpt:
      "تیری یادوں سے روشنی سی رہی\nدل کے آنگن میں چاندنی سی رہی",
    body: `تیری یادوں سے روشنی سی رہی
دل کے آنگن میں چاندنی سی رہی

ہم نے خاموشیوں کو لفظ دیے
ہر غزل میں تری کمی سی رہی

وقت گزرا مگر ٹھہر سا گیا
آنکھ کے پاس اک نمی سی رہی`,
    tags: ["غزل", "روشنی", "محبت"],
    reading_minutes: 3,
    likes_count: 128,
    status: "published",
    is_featured: true,
    book_id: "book-dil-ki-masafat",
    created_at: "2026-11-29",
  },
  {
    id: "poem-raat-ka-diya",
    slug: "raat-ka-diya",
    author_id: "poet-qais",
    category_id: "cat-ghazal",
    title: "رات کا دیا",
    excerpt:
      "رات کے دامن میں اک خواب سجا رکھا ہے\nہم نے خاموشی میں بھی تم کو صدا رکھا ہے",
    body: `رات کے دامن میں اک خواب سجا رکھا ہے
ہم نے خاموشی میں بھی تم کو صدا رکھا ہے

کون سمجھے گا مرے دل کے بکھرنے کا سبب
آئینے سامنے تصویرِ وفا رکھا ہے`,
    tags: ["غزل", "رات", "وفا"],
    reading_minutes: 2,
    likes_count: 94,
    status: "published",
    is_featured: false,
    book_id: "book-harf-e-wafa",
    created_at: "2026-11-24",
  },
  {
    id: "poem-shaam-ka-ek-khat",
    slug: "shaam-ka-ek-khat",
    author_id: "poet-mehr",
    category_id: "cat-ghazal",
    title: "شام کا ایک خط",
    excerpt:
      "شام ڈھلتی ہے تو یاد آتا ہے\nکوئی خاموش سا مسکراتا ہے",
    body: `شام ڈھلتی ہے تو یاد آتا ہے
کوئی خاموش سا مسکراتا ہے

دل کے آنگن میں روشنی سی رہی
کوئی جگنو دیا جلاتا ہے`,
    tags: ["یاد", "شام", "محبت"],
    reading_minutes: 3,
    likes_count: 156,
    status: "published",
    is_featured: false,
    book_id: "book-shehr-e-khayal",
    created_at: "2026-11-21",
  },
  {
    id: "poem-safar-e-khamoshi",
    slug: "safar-e-khamoshi",
    author_id: "poet-ali",
    category_id: "cat-nazm",
    title: "سفرِ خاموشی",
    excerpt:
      "سڑک کے موڑ پر ٹھہری ہوئی شام\nکسی بھولے ہوئے وعدے کا پیغام",
    body: `سڑک کے موڑ پر ٹھہری ہوئی شام
کسی بھولے ہوئے وعدے کا پیغام

پرندے لوٹ آئے گھونسلوں میں
مرے اندر ابھی جاری ہے کہرام`,
    tags: ["نظم", "شام", "سفر"],
    reading_minutes: 3,
    likes_count: 72,
    status: "published",
    is_featured: false,
    book_id: "book-dareechay",
    created_at: "2026-11-18",
  },
  {
    id: "poem-rubai-e-waqt",
    slug: "rubai-e-waqt",
    author_id: "poet-zainab",
    category_id: "cat-rubai",
    title: "رباعیِ وقت",
    excerpt:
      "گزرے لمحوں کا حساب کون رکھے\nبھولے خوابوں کی کتاب کون رکھے",
    body: `گزرے لمحوں کا حساب کون رکھے
بھولے خوابوں کی کتاب کون رکھے

دل کی بستی میں چراغاں کر لو
کل کے موسم کا عذاب کون رکھے`,
    tags: ["رباعی", "وقت"],
    reading_minutes: 1,
    likes_count: 61,
    status: "published",
    is_featured: false,
    book_id: "book-rang-e-safar",
    created_at: "2026-11-15",
  },
  {
    id: "poem-pending-review-1",
    slug: "yaad-ka-mausam",
    author_id: "poet-mehr",
    category_id: "cat-nazm",
    title: "یاد کا موسم",
    excerpt:
      "ہوا چلی تو دریچے کھلے رہے شب بھر\nکوئی چراغ جلایا نہ بجھ سکا شب بھر",
    body: `ہوا چلی تو دریچے کھلے رہے شب بھر
کوئی چراغ جلایا نہ بجھ سکا شب بھر`,
    tags: ["نظم", "یاد"],
    reading_minutes: 2,
    likes_count: 0,
    status: "submitted",
    is_featured: false,
    created_at: "2026-12-01",
  },
];

export const POEM_COMMENTS: PoemComment[] = [
  {
    id: "c-1",
    poem_id: "poem-dil-ne-phir-yaad-kiya",
    author_name: "مہر فاطمہ",
    body: "بہت خوب! لفظوں میں ایک عجب سکون ہے۔",
    created_at: "2026-12-02",
  },
  {
    id: "c-2",
    poem_id: "poem-dil-ne-phir-yaad-kiya",
    author_name: "علی ساحل",
    body: "آخری شعر نے دل چھو لیا۔",
    created_at: "2026-12-02",
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: "ord-1",
    order_number: "QS-2026-0142",
    buyer_id: "poet-mehr",
    buyer_name: "مہر فاطمہ",
    buyer_email: "mehr@example.com",
    buyer_phone: "03001234567",
    shipping_address: "گھر ۲۲، گلی ۵، گلبرگ",
    city: "لاہور",
    postal_code: "54660",
    payment_method: "cod",
    subtotal_pkr: 1200,
    shipping_pkr: 200,
    total_pkr: 1400,
    status: "confirmed",
    created_at: "2026-12-01",
  },
];

export const MOCK_PAYOUTS: Payout[] = [
  {
    id: "pay-1",
    poet_id: "poet-mehr",
    amount_pkr: 2500,
    account_details: "JazzCash - 0300-1234567",
    status: "paid",
    created_at: "2026-11-20",
  },
];

export const MOCK_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: "log-1",
    actor_name: "سلمان قیس (منتظم)",
    action: "کمیشن کی شرح ۱۰٪ مقرر کی",
    target: "پلیٹ فارم ترتیبات",
    created_at: "2026-12-02",
  },
  {
    id: "log-2",
    actor_name: "سلمان قیس (منتظم)",
    action: "کتاب منظور کی",
    target: "شہرِ خیال — مہر فاطمہ",
    created_at: "2026-11-28",
  },
];

export function getProfileById(id: string): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
