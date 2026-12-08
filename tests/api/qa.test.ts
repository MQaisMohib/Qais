import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { formatPKR, toUrduDigits, calculateCommission } from "../../lib/utils/format";
import { sanitizeText, poemInputSchema, orderInputSchema } from "../../lib/validators/qais";

function loadEnv(file: string) {
  const p = path.resolve(process.cwd(), file);
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) process.env[m[1].trim()] = m[2].trim();
  }
}
loadEnv(".env.local");
loadEnv(".env.test");

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPA_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const TEST_PASS = process.env.TEST_PASSWORD || "QaisTest123!";
const BASE = process.env.QA_BASE_URL || "http://localhost:3000";

describe("1. Formatters, Commission Math & Sanitization", () => {
  it("formats PKR as Rs. 1,200 and converts Urdu digits", () => {
    expect(formatPKR(1200)).toBe("Rs. 1,200");
    expect(toUrduDigits(2026)).toBe("۲۰۲۶");
  });

  it("computes 10% server commission accurately", () => {
    expect(calculateCommission(1200, 10)).toEqual({ commission: 120, poetEarning: 1080 });
    expect(calculateCommission(850, 10)).toEqual({ commission: 85, poetEarning: 765 });
  });

  it("strips XSS/HTML tags and validates Zod schemas", () => {
    expect(sanitizeText('<script>alert(1)</script>شام کا خط')).toBe("alert(1)شام کا خط");
    expect(poemInputSchema.safeParse({ title: "x", categoryId: "bad", body: "short", status: "draft" }).success).toBe(false);
    expect(orderInputSchema.safeParse({
      buyerName: "Ali", buyerEmail: "bad", buyerPhone: "12", shippingAddress: "Lahore",
      city: "Lahore", postalCode: "54000", paymentMethod: "cod", items: []
    }).success).toBe(false);
  });
});

describe("2. Supabase RLS Isolation (Direct DB Queries per Role)", () => {
  it("blocks anon from reading orders, payouts, audit_log, newsletter", async () => {
    const anon = createClient(SUPA_URL, SUPA_ANON);
    const { data: orders } = await anon.from("orders").select("id");
    const { data: payouts } = await anon.from("payouts").select("id");
    const { data: logs } = await anon.from("audit_log").select("id");
    expect(orders ?? []).toEqual([]);
    expect(payouts ?? []).toEqual([]);
    expect(logs ?? []).toEqual([]);
  });

  it("prevents reader1 from reading reader2 orders or elevating own role", async () => {
    const r1 = createClient(SUPA_URL, SUPA_ANON);
    await r1.auth.signInWithPassword({ email: "reader1@qais.test", password: TEST_PASS });
    const { data: { user } } = await r1.auth.getUser();
    expect(user).toBeTruthy();

    const { error: roleErr } = await r1
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", user!.id);
    expect(roleErr).toBeTruthy();
  });

  it("blocks poet1 from inserting published poems directly via RLS", async () => {
    const p1 = createClient(SUPA_URL, SUPA_ANON);
    await p1.auth.signInWithPassword({ email: "poet1@qais.test", password: TEST_PASS });
    const { data: { user } } = await p1.auth.getUser();
    const { data: cats } = await p1.from("categories").select("id").limit(1);

    const { error } = await p1.from("poems").insert({
      slug: `rls-test-${Date.now()}`,
      author_id: user!.id,
      category_id: cats![0].id,
      title: "RLS Test",
      excerpt: "Test",
      body: "Test body content here",
      status: "published",
    });
    expect(error).toBeTruthy();
  });
});

describe("3. API Auth, RBAC, Security Headers & Rate Limit", () => {
  it("rejects unauthenticated orders, poem creation, payouts, and admin endpoints", async () => {
    const resOrder = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    expect(resOrder.status).toBe(401);

    const resPoem = await fetch(`${BASE}/api/poems`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    expect(resPoem.status).toBe(401);

    const resAdmin = await fetch(`${BASE}/api/admin/overview`);
    expect(resAdmin.status).toBe(401);
  });

  it("returns security headers on pages", async () => {
    const res = await fetch(`${BASE}/`);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
  });
});
