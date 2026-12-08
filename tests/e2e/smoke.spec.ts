import { test, expect } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/market",
  "/poets",
  "/contact",
  "/terms",
  "/privacy",
  "/orders",
  "/cart",
  "/login",
  "/signup",
  "/poet/muhammad-qais",
  "/read/dil-ne-phir-yaad-kiya",
  "/market/dil-ki-masafat",
];

test.describe("Phase 2: Smoke & Known Defects D1-D10", () => {
  test("All public routes load with 200, unique titles, and zero console errors", async ({
    page,
  }) => {
    const titles = new Set<string>();

    for (const route of PUBLIC_ROUTES) {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      const res = await page.goto(route, { waitUntil: "networkidle" });
      expect(res?.status(), `Route ${route} status`).toBe(200);

      const title = await page.title();
      expect(title.length, `Route ${route} title`).toBeGreaterThan(2);
      titles.add(title);

      expect(consoleErrors, `Console errors on ${route}`).toEqual([]);
    }

    // D6: Multiple unique titles across routes
    expect(titles.size).toBeGreaterThanOrEqual(8);
  });

  test("D1 & D5: Header and Footer links point to real pages", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator('header a[href="/poets"]')).toBeAttached();
    await expect(page.locator('footer a[href="/terms"]')).toBeVisible();
    await expect(page.locator('footer a[href="/privacy"]')).toBeVisible();
    await expect(page.locator('footer a[href="/contact"]')).toBeVisible();

    // D9: Single EN toggle in header DOM
    const enCount = await page
      .locator("header button")
      .filter({ hasText: /^EN$|^اردو$/ })
      .count();
    expect(enCount).toBe(1);
  });

  test("D2, D3, D4: Homepage, Market, and Poet Profile show real data", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByText("تازہ کلام")).toBeVisible();
    await expect(page.getByText("دل نے پھر یاد کیا").first()).toBeVisible();

    await page.goto("/market", { waitUntil: "networkidle" });
    await expect(page.getByText("دل کی مسافت").first()).toBeVisible();

    await page.goto("/poet/muhammad-qais", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "محمد قیس" })).toBeVisible();
  });

  test("D7 & D8: Login has Forgot Password and Signup has Terms checkbox", async ({
    page,
  }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await expect(page.getByText("پاس ورڈ بھول گئے؟")).toBeVisible();

    await page.goto("/signup", { waitUntil: "networkidle" });
    await expect(page.locator('input[type="checkbox"]')).toBeVisible();
  });

  test("D10 & 404: Custom Urdu 404, robots.txt, sitemap.xml, and OG image", async ({
    page,
    request,
  }) => {
    const res404 = await page.goto("/non-existent-qais-page-xyz");
    expect(res404?.status()).toBe(404);
    await expect(page.getByText("صفحہ نہیں ملا")).toBeVisible();

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);

    const og = await request.get("/opengraph-image");
    expect(og.status()).toBe(200);
  });
});
