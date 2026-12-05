import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { orderInputSchema, sanitizeText } from "@/lib/validators/qais";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please create an account or sign in to place an order" },
      { status: 401 }
    );
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("buyer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`orders:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please create an account or sign in to place an order" },
      { status: 401 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = orderInputSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order details", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  if (
    parsed.data.paymentMethod !== "cod" &&
    !parsed.data.transactionId?.trim()
  ) {
    return NextResponse.json(
      { error: "Transaction ID is required for manual wallet/bank payments" },
      { status: 400 }
    );
  }

  const adminDb = createAdminClient();

  const [{ data: settings }, { data: dbBooks, error: booksErr }] =
    await Promise.all([
      adminDb.from("platform_settings").select("*").eq("id", 1).single(),
      adminDb
        .from("books")
        .select("id, price_pkr, stock, seller_id, status, title")
        .in(
          "id",
          parsed.data.items.map((i) => i.bookId)
        ),
    ]);

  if (booksErr || !dbBooks) {
    return NextResponse.json(
      { error: "Unable to verify books" },
      { status: 500 }
    );
  }

  const commissionPercent = Number(settings?.commission_percent ?? 10);
  const shippingFee = Number(settings?.shipping_fee_pkr ?? 200);

  let subtotalPkr = 0;
  const computedItems: {
    book_id: string;
    seller_id: string;
    quantity: number;
    unit_price_pkr: number;
    commission_rate: number;
    poet_earning_pkr: number;
  }[] = [];

  for (const reqItem of parsed.data.items) {
    const book = dbBooks.find(
      (b) => b.id === reqItem.bookId && b.status === "approved"
    );
    if (!book) {
      return NextResponse.json(
        { error: "One or more books are unavailable" },
        { status: 400 }
      );
    }
    if (book.stock < reqItem.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${book.title}` },
        { status: 400 }
      );
    }

    const lineGross = book.price_pkr * reqItem.quantity;
    const commissionAmt = Math.round((lineGross * commissionPercent) / 100);
    const poetEarning = lineGross - commissionAmt;

    subtotalPkr += lineGross;
    computedItems.push({
      book_id: book.id,
      seller_id: book.seller_id,
      quantity: reqItem.quantity,
      unit_price_pkr: book.price_pkr,
      commission_rate: commissionPercent,
      poet_earning_pkr: poetEarning,
    });
  }

  const totalPkr = subtotalPkr + shippingFee;
  const initialStatus =
    parsed.data.paymentMethod === "cod" ? "pending" : "payment_review";
  const orderNumber = `QS-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const { data: order, error: orderErr } = await adminDb
    .from("orders")
    .insert({
      order_number: orderNumber,
      buyer_id: user.id,
      buyer_name: sanitizeText(parsed.data.buyerName),
      buyer_email: sanitizeText(parsed.data.buyerEmail),
      buyer_phone: sanitizeText(parsed.data.buyerPhone),
      shipping_address: sanitizeText(parsed.data.shippingAddress),
      city: sanitizeText(parsed.data.city),
      postal_code: sanitizeText(parsed.data.postalCode),
      payment_method: parsed.data.paymentMethod,
      transaction_id: parsed.data.transactionId
        ? sanitizeText(parsed.data.transactionId)
        : null,
      proof_path: parsed.data.proofPath ?? null,
      subtotal_pkr: subtotalPkr,
      shipping_pkr: shippingFee,
      total_pkr: totalPkr,
      status: initialStatus,
    })
    .select("*")
    .single();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: orderErr?.message ?? "Failed to create order" },
      { status: 500 }
    );
  }

  const { error: itemsErr } = await adminDb.from("order_items").insert(
    computedItems.map((item) => ({
      ...item,
      order_id: order.id,
    }))
  );

  if (itemsErr) {
    return NextResponse.json({ error: itemsErr.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      orderNumber: order.order_number,
      totalPkr: order.total_pkr,
      status: order.status,
    },
    { status: 201 }
  );
}
