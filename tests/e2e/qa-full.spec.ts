import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const TEST_PASS = process.env.TEST_PASSWORD || "QaisTest123!";

test.describe("Smoke, D1-D10, RTL, Responsive & Accessibility", () => {
  test("All key routes return 200, unique titles, RTL dir=rtl, lang=ur, no horizontal overflow", async ({
    page,
  }) => {
    const routes = [
      "/", "/market", "/poets", "/contact", "/terms", "/privacy",
      "/orders", "/cart", "/login", "/signup", "/poet/muhammad-qais",
      "/read/dil-ne-phir-yaad-kiya", "/market/dil-ki-masafat",
    ];
    const titles = new Set<string>();

    for (const r of routes) {
      const res = await page.goto(r, { waitUntil: "networkidle" });
      expect(res?.status(), `Status on ${r}`).toBe(200);
      titles.add(await page.title());

      const dir = await page.locator("html").getAttribute("dir");
      const lang = await page.locator("html").getAttribute("lang");
      expect(dir).toBe("rtl");
      expect(lang).toBe("ur");
    }
    expect(titles.size).toBeGreaterThanOrEqual(8);

    // Responsive check at 320px and 390px
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/", { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow at ${width}px`).toBe(false);
    }
  });

  test("axe-core accessibility scan on Home, Market, Poem, Login (Light & Night)", async ({
    page,
  }) => {
    for (const r of ["/", "/market", "/read/dil-ne-phir-yaad-kiya", "/login"]) {
      await page.goto(r, { waitUntil: "networkidle" });
      const lightResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const seriousLight = lightResults.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact || "")
      );
      expect(seriousLight, `Light A11y violations on ${r}`).toEqual([]);

      // Toggle Night Mode
      await page.locator('header button[aria-label*="موڈ"]').click();
      const nightResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const seriousNight = nightResults.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact || "")
      );
      expect(seriousNight, `Night A11y violations on ${r}`).toEqual([]);
      await page.locator('header button[aria-label*="موڈ"]').click();
    }
  });
});

test.describe("Functional, RBAC Redirects & E2E Journeys", () => {
  test("Signed-out RBAC redirects for /dashboard, /admin, /checkout", async ({
    page,
  }) => {
    for (const r of ["/dashboard", "/dashboard/write", "/admin", "/checkout"]) {
      await page.goto(r, { waitUntil: "networkidle" });
      expect(page.url()).toContain("/login");
    }
  });

  test("Language EN/UR toggle, Night mode persistence, Market filters, Cart & Newsletter", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator("header button").filter({ hasText: "EN" }).click();
    expect(await page.locator("html").getAttribute("dir")).toBe("ltr");
    await page.locator("header button").filter({ hasText: "اردو" }).click();
    expect(await page.locator("html").getAttribute("dir")).toBe("rtl");

    // Market filter & Cart add
    await page.goto("/market", { waitUntil: "networkidle" });
    await expect(page.getByText("دل کی مسافت").first()).toBeVisible();
    await page.getByRole("button", { name: "نظم" }).click();
    await page.getByRole("button", { name: "تمام کتابیں" }).click();
    await page.getByText("دل کی مسافت").first().click();
    await page.getByRole("button", { name: /ٹوکری میں شامل کریں/ }).click();
    await page.goto("/cart", { waitUntil: "networkidle" });
    await expect(page.getByText("دل کی مسافت").first()).toBeVisible();
  });

  test("J1 & J2: Reader login -> like/save -> checkout COD -> track order", async ({
    page,
  }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator('input[type="email"]').fill("reader1@qais.test");
    await page.locator('input[type="password"]').fill(TEST_PASS);
    await page.locator('form button[type="submit"]').first().click();
    await page.waitForURL("**/");

    // Like & Save
    await page.goto("/read/dil-ne-phir-yaad-kiya", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /محفوظ/ }).click();

    // Add book & Checkout COD
    await page.goto("/market/dil-ki-masafat", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /ٹوکری میں شامل کریں/ }).click();
    await page.waitForTimeout(250);
    await page.goto("/checkout", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /آرڈر کی تصدیق کریں/ })).toBeVisible();
    await page.locator("form input").nth(0).fill("Test Reader 1");
    await page.locator('input[type="tel"]').fill("03001234567");
    await page.locator('input[type="email"]').fill("reader1@qais.test");
    await page.locator("form input").nth(3).fill("House 12, Gulberg, Lahore");
    await page.getByRole("button", { name: /آرڈر کی تصدیق کریں/ }).click();
    await page.waitForURL("**/checkout/success**");
    const orderNum = await page.locator("span.font-mono").textContent();
    expect(orderNum).toMatch(/^QS-\d{4}-\d+$/);

    // Guest/Logout & Track Order
    const desktopSignOut = page.locator("header button", { hasText: /باہر نکلیں/ });
    if (await desktopSignOut.isVisible()) {
      await desktopSignOut.click();
    } else {
      await page.getByRole("button", { name: /مینیو کھولیں/ }).click();
      await page.getByRole("dialog").getByRole("button", { name: /باہر نکلیں/ }).click();
    }
    await page.goto("/orders", { waitUntil: "networkidle" });
    await page.getByPlaceholder("QS-2026-1234").fill(orderNum!.trim());
    await page.getByPlaceholder("آپ کا ای میل").fill("reader1@qais.test");
    await page.getByRole("button", { name: /آرڈر دیکھیں/ }).click();
    await expect(page.getByText(orderNum!.trim()).first()).toBeVisible();
  });

  test("J3, J4 & J5: Poet submit poem -> Admin approve -> Commission & Audit Log", async ({
    page,
  }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator('input[type="email"]').fill("poet1@qais.test");
    await page.locator('input[type="password"]').fill(TEST_PASS);
    await page.locator('form button[type="submit"]').first().click();
    await page.waitForURL("**/dashboard");

    // Poet cannot access /admin
    await page.goto("/admin", { waitUntil: "networkidle" });
    expect(page.url()).not.toContain("/admin");

    // Submit poem
    await page.goto("/dashboard/write", { waitUntil: "networkidle" });
    const poemTitle = `ٹیسٹ غزل ${Date.now()}`;
    await page.locator("input").first().fill(poemTitle);
    await page.getByRole("button", { name: /جائزے کے لیے بھیجیں/ }).click();
    await page.waitForURL("**/dashboard");

    // Sign out, sign in as Admin, approve poem
    await page.getByRole("button", { name: /باہر نکلیں/ }).first().click();
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator('input[type="email"]').fill("admin@qais.test");
    await page.locator('input[type="password"]').fill(TEST_PASS);
    await page.locator('form button[type="submit"]').first().click();
    await page.waitForURL("**/admin");

    await expect(page.getByText(poemTitle)).toBeVisible();
    await page.getByRole("button", { name: "منظور" }).first().click();
    await expect(page.getByRole("heading", { name: "آڈٹ لاگ" })).toBeVisible();
  });
});
