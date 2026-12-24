import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "msedge",
});
const out = process.env.SCREENSHOT_DIR || "node_modules/.ui-proof/";
fs.mkdirSync(out, { recursive: true });
const errors = [];
try {
  for (const user of ["COOP_01", "SOCHE_A", "REG_01"]) {
    const p = await browser.newPage({
      baseURL: process.env.WEB_ORIGIN || "http://localhost:3001",
      viewport: { width: 1440, height: 980 },
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const snap = (name) =>
      p.screenshot({
        path: out + user + "-" + name + ".png",
        animations: "disabled",
      });
    await p.goto("/login");
    await click(user);
    const api = p.waitForResponse(
      (r) => r.url().endsWith("/api/batches") && r.request().method() === "GET",
    );
    await click("Đăng nhập");
    await p.waitForURL("**/batches/overview");
    const data = await (await api).json();
    const kpi = p.locator('section[aria-label="Chỉ số"] a');
    await kpi.first().waitFor();
    assert.equal(await kpi.count(), 4);
    const pipeline = p
      .locator('main a[href*="?status="]')
      .filter({ has: p.locator("b,[data-slot=badge]") });
    assert.equal(await pipeline.count(), 8);
    const expected = (href) => {
      const q = new URL(href, p.url()).searchParams,
        s = q.get("status");
      return data.filter((b) => {
        if (s)
          return (
            b.status === s &&
            (user !== "SOCHE_A" ||
              (s === "PENDING_HANDOVER"
                ? b.targetUnitId === user
                : !["RECEIVED", "GRADED"].includes(s) ||
                  b.currentOwnerUnitId === user))
          );
        if (q.has("flag")) return b.overrideFlagged;
        if (q.has("uncertified"))
          return !b.certificates.length && b.status !== "RECALLED";
        if (q.has("group"))
          return (
            q.get("group") === "issues"
              ? ["REJECTED", "RECALLED"]
              : ["PACKED", "ON_SALE"]
          ).includes(b.status);
        return true;
      });
    };
    const links = await p
      .locator('[data-sidebar=content] a[href^="/batches"]')
      .evaluateAll((els) =>
        els.map((e) => [
          e.getAttribute("href"),
          e.parentElement.querySelector("[data-sidebar=menu-badge]")
            ?.textContent,
        ]),
      );
    for (const [href, badge] of links) {
      if (href.includes("create") || href.endsWith("overview")) continue;
      const n = expected(href).length;
      assert.equal(
        badge,
        n || href === "/batches" ? String(n) : undefined,
        href,
      );
    }
    for (const el of await pipeline.all())
      assert.equal(
        Number(await el.locator("b,[data-slot=badge]").innerText()),
        expected(await el.getAttribute("href")).length,
      );
    await p.locator(".recharts-pie-sector").first().waitFor();
    await p.locator(".recharts-bar-rectangle").first().waitFor();
    await p.evaluate(() => document.fonts.ready);
    await snap("overview");
    console.log(user, data.length, await kpi.allInnerTexts(), links);
    await click("Loại rau củ");
    await p.getByText("Ớt chuông", { exact: false }).first().waitFor();
    await click("Kết quả AI");
    const toggle = p.locator("[data-sidebar=trigger]");
    await toggle.click();
    await p.locator("[data-collapsible=icon]").waitFor();
    assert.equal(await p.locator("[data-sidebar=footer] b").isVisible(), false);
    await snap("collapsed");
    await toggle.click();
    const fit = async (width) => {
      await p.setViewportSize({ width, height: 980 });
      // Wait for sidebar transitions and chart resize before measuring.
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(
          document
            .getAnimations()
            .filter((a) => a instanceof CSSTransition)
            .map((a) => a.finished),
        );
      });
      await p.waitForFunction(
        () => document.documentElement.scrollWidth <= innerWidth,
        undefined,
        { timeout: 3000 },
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${user} ${p.url()} ${width}`,
      );
    };
    for (const w of [850, 1024, 1440]) await fit(w);
    async function follow(el) {
      const href = await el.getAttribute("href");
      await el.click();
      await p.waitForURL("**" + href);
      await p.getByLabel("Tìm mã lô").waitFor();
      if (href.includes("?"))
        await p.getByText("Đang xem:", { exact: false }).waitFor();
      assert.deepEqual(
        (await p.locator("table a").allTextContents()).sort(),
        expected(href)
          .map((b) => b.batchId)
          .sort(),
        href,
      );
    }
    await follow(kpi.nth(2));
    await p
      .locator('[data-sidebar=content] a[href="/batches/overview"]')
      .click();
    await follow(pipeline.nth(1));
    for (const [href] of links.slice(2)) {
      await follow(p.locator(`[data-sidebar=content] a[href="${href}"]`));
      if (href.includes("create")) await p.locator("[name=batchId]").waitFor();
    }
    await follow(p.locator('[data-sidebar=content] a[href="/batches"]'));
    await snap("list");
    await fit(850);
    const id = "RC-COOP01-20261115-01";
    const header = p.locator("th").filter({ hasText: "Thao tác" });
    const action = p.getByRole("button", {
      name: `Thao tác cho ${id}`,
      exact: true,
    });
    const grid = p.getByRole("region", { name: "Danh sách lô rau" });
    for (const width of [390, 850]) {
      await fit(width);
      await grid.evaluate((e) => (e.scrollLeft = 0));
      const before = await header.boundingBox();
      await grid.evaluate((e) => (e.scrollLeft = e.scrollWidth));
      const after = await header.boundingBox();
      assert(before.x > after.x && after.x + after.width <= width);
      assert.equal(await grid.locator("[data-pinned]").count(), 0);
    }
    await action.click();
    assert.equal(
      await p
        .getByRole("menuitem", { name: "Tra cứu công khai" })
        .getAttribute("href"),
      "/trace/" + id,
    );
    assert.equal(
      await p.getByRole("menuitem", { name: "Xem tem QR" }).count(),
      user === "SOCHE_A" ? 1 : 0,
    );
    await snap("actions");
    await p.getByRole("menuitem", { name: "Xem chi tiết" }).click();
    await p.locator("h1").waitFor();
    assert(
      (await p.locator("nav[aria-label=breadcrumb]").innerText()).includes(id),
    );
    for (const w of [850, 1024]) await fit(w);
    await snap("detail");
    if (user === "REG_01")
      assert.deepEqual(
        await p
          .locator("[name=certType]")
          .evaluate((e) => [
            getComputedStyle(e).appearance,
            getComputedStyle(e).backgroundImage,
            e.parentElement.querySelectorAll("svg").length,
          ]),
        ["none", "none", 1],
      );
    const sameUser = () =>
      p.evaluate(
        () => JSON.parse(sessionStorage.getItem("session"))?.user?.unitId,
      );
    assert.equal(await sameUser(), user);
    await p.getByRole("link", { name: "Tra cứu công khai (QR)" }).click();
    const back = p.getByRole("link", { name: "Về bảng điều khiển" });
    await back.waitFor();
    assert.equal(await sameUser(), user);
    await p.getByLabel("Mã lô").fill(id);
    await click("Tra cứu");
    await p.waitForURL("**/trace/" + id);
    await p
      .getByText("Thông tin đã xác thực · Chưa bị chỉnh sửa", { exact: false })
      .first()
      .waitFor();
    assert.equal(await sameUser(), user);
    await back.click();
    await p.waitForURL("**/batches/overview");
    await kpi.first().waitFor();
    assert.equal(await sameUser(), user);
    await click("Đăng xuất");
    await p.waitForURL("**/login");
    await p.goto("/trace");
    await p.getByRole("link", { name: "Đăng nhập tổ chức" }).waitFor();
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("PASS overview, lists, QR lookup, responsive checks");
} finally {
  console.log("errors", errors);
  await browser.close();
}
