import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import jsQR from "jsqr";
import { PNG } from "pngjs";
const browser = await chromium.launch({
    channel: process.env.CHANNEL || "msedge",
  }),
  base = process.env.WEB_ORIGIN || "http://localhost:3001",
  p = await browser.newPage({
    viewport: { width: 1440, height: 980 },
    baseURL: base,
  }),
  errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
p.setDefaultTimeout(60000);
p.setDefaultNavigationTimeout(60000);
let previewCam;
const out = process.env.SCREENSHOT_DIR || "../specs/artifacts/screenshots/",
  seed = "RC-COOP01-20261115-0",
  images = "../specs/demo-images/";
fs.mkdirSync(out, { recursive: true });
const click = (name) => p.getByRole("button", { name, exact: true }).click(),
  see = (text) => p.getByText(text, { exact: false }).first().waitFor(),
  loc = (name) => p.locator(`[name="${name}"]`),
  fill = async (fields) => {
    for (const [name, value] of Object.entries(fields)) {
      let el = loc(name);
      if ((await el.evaluate((e) => e.tagName)) === "SELECT")
        await el.selectOption(value);
      else await el.fill(value);
    }
  },
  shot = async (name) => {
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    await p.screenshot({
      path: out + name + ".png",
      animations: "disabled",
      fullPage: true,
    });
  },
  go = async (url) => {
    let r = await p.goto(url);
    assert.equal(r.status(), 200, url);
  },
  login = async (user) => {
    await go("/login");
    await click(user);
    await click("Đăng nhập");
    await p.waitForURL("**/batches");
    await see("Quản lý lô rau");
  };
try {
  await go("/login");
  await see("SOCHE_B");
  await p.waitForLoadState("networkidle");
  await shot("01-login");
  await login("COOP_01");
  await see("Tạo lô mới");
  console.log("Login OK");
  await see(seed + "2");
  await shot("02-batches");
  await p.getByRole("link", { name: seed + "2" }).click();
  await see("200 kg");
  await see("SOCHE_A");
  await shot("03-detail");
  const batch = "E2E-UI-" + Date.now(),
    id = batch + "-C",
    bad = batch + "-P",
    upgrade = batch + "-T",
    detail = (id) => go("/batches/" + id),
    trace = (id) => go("/trace/" + id),
    file = async (name, index = 0) => {
      await p
        .locator("input[type=file]")
        .nth(index)
        .setInputFiles(images + name);
      await see(name);
    },
    absent = async (name) =>
      assert.equal(
        await p.getByRole("button", { name, exact: true }).count(),
        0,
        name,
      ),
    send = async (name, status = 201) => {
      const done = p.waitForResponse(
        (r) =>
          r.request().method() === "POST" && r.url().includes(":4000/api/"),
      );
      await click(name);
      const res = await done;
      if (res.status() !== status) assert.fail(await res.text());
      console.log(res.status(), res.url());
      if (res.url().endsWith("ai-preview") && res.ok()) return res.json();
    };
  console.log("BATCH=" + batch);
  await absent("Đóng gói");
  await absent("Kích hoạt thu hồi");
  for (const [batchId, vegetableType] of [
    [id, "cucumber"],
    [bad, "potato"],
    [upgrade, "tomato"],
  ]) {
    await go("/batches");
    await click("Tạo lô mới");
    await fill({
      batchId,
      vegetableType,
      originLocation: "Đông Anh, Hà Nội",
      sowingDate: "2026-09-01",
      fertilizerLog: "Phân hữu cơ ủ hoai",
      pesticideWaitDays: "14",
    });
    await file("vuon-rau-mau.jpg");
    await send("Lưu lô");
    await see("Ghi nhận thu hoạch");
    await fill({
      harvestDate: "2026-11-15",
      harvestWeightKg: "200",
      targetUnitId: "SOCHE_A",
    });
    await send("Đề nghị bàn giao");
    await see("200 kg");
    await see("SOCHE_A");
  }
  await login("SOCHE_B");
  await see("Không có lô phù hợp");
  for (const directId of [seed + "2", id]) {
    await fill({ directId });
    await send("Nhận theo mã", 403);
    await see("403");
  }
  await shot("blocked-handover");
  await login("SOCHE_A");
  await absent("Tạo lô mới");
  await detail(id);
  await send("Xác nhận nhận hàng");
  await see("Phân loại bằng AI");
  await absent("Gắn chứng nhận");
  for (const [batchId, filename, expected] of [
    [id, "dua-tuoi.jpg", "LOAI_1"],
    [bad, "rau-hong-loaibo.jpg", "LOAI_BO"],
    [upgrade, "ca-chua-hong.jpg", "LOAI_BO"],
  ]) {
    if (batchId !== id) {
      await detail(batchId);
      await send("Xác nhận nhận hàng");
    }
    await p.getByRole("link", { name: "Phân loại bằng AI" }).click();
    if (batchId === id) {
      await file("anh-mo-khong-dat.jpg");
      await send("Phân tích ảnh", 422);
      await see("Ảnh không hợp lệ");
      await absent("Chốt hạng");
    }
    await file(filename);
    const preview = await send("Phân tích ảnh");
    assert.equal(preview.aiGrade, expected);
    if (batchId === id) previewCam = Buffer.from(preview.gradcamPngBase64, "base64");
    await see("Chốt hạng");
    await shot(
      batchId === id
        ? "04-grade"
        : batchId === bad
          ? "grade-reject"
          : "grade-override",
    );
    if (batchId === upgrade) {
      await fill({ finalGrade: "LOAI_1" });
      await click("Chốt hạng");
      await see("Cần nhập lý do");
      await fill({
        overrideReason: "Kiểm tra bổ sung tại cơ sở – diễn tập hậu kiểm",
      });
    }
    await send("Chốt hạng");
    if (batchId === upgrade) await see("OVERRIDE_FLAGGED");
    await p.waitForURL("**/batches/" + batchId);
    if (batchId === bad) {
      await see("Đã loại bỏ");
      await absent("Đóng gói");
      await absent("Tải mã QR");
      await shot("rejected");
    }
  }
  await detail(id);
  await fill({ packageCount: "450", weightPerPackageKg: "0.5" });
  await send("Đóng gói", 409);
  await see("409");
  await shot("overweight");
  await fill({ packageCount: "400" });
  await send("Đóng gói");
  const label = p.locator("#label svg");
  await label.waitFor();
  await shot("qr-packed");
  const png = PNG.sync.read(await label.screenshot()),
    decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  assert.equal(decoded?.data, base + "/trace/" + id);
  console.log("QR decoded", decoded.data);
  const download = p.waitForEvent("download");
  await click("Tải mã QR");
  assert.match((await download).suggestedFilename(), /svg$/);
  await fill({
    temperatureC: "6",
    durationHours: "2",
    retailLocation: "Cửa hàng rau sạch Hà Nội",
  });
  await send("Cập nhật bày bán");
  await p
    .locator("[data-slot=badge]")
    .getByText("Đang bày bán", { exact: true })
    .or(p.locator("[data-slot=badge]").filter({ hasText: "Đang bày bán" }))
    .first()
    .waitFor();
  await login("REG_01");
  await detail(id);
  await see("Gắn chứng nhận");
  await absent("Xác nhận nhận hàng");
  await fill({
    certType: "VietGAP",
    certNumber: "VG-" + batch,
    validUntil: "2027-11-15",
    notes: "Đạt",
  });
  await file("vietgap-mau.pdf");
  await send("Gắn chứng nhận");
  await see("VG-" + batch);
  await go(decoded.data);
  await see("Hợp lệ");
  await see("VG-" + batch);
  await go("/batches");
  await see(seed + "3");
  await click("Thêm bộ lọc");
  const choose = (text) =>
    p.getByRole("dialog").getByText(text, { exact: true }).last().click();
  await choose("Cảnh báo");
  await choose("là");
  await choose("OVERRIDE_FLAGGED");
  await see("1 lô");
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  await see(seed + "4");
  await shot("flag-filter");
  await p.getByLabel("Tìm mã lô").fill(batch);
  await see(upgrade);
  await detail(upgrade);
  await see("Kiểm tra bổ sung");
  await fill({ reason: "Kết quả kiểm nghiệm không đạt – diễn tập thu hồi" });
  await file("bien-ban-thu-hoi-mau.pdf", 1);
  await send("Kích hoạt thu hồi");
  await see("LÔ HÀNG ĐANG THU HỒI");
  await absent("Gắn chứng nhận");
  await trace(upgrade);
  await see("Kết quả kiểm nghiệm không đạt");
  await login("SOCHE_A");
  await detail(upgrade);
  await see("LÔ HÀNG ĐANG THU HỒI");
  await absent("Đóng gói");
  await click("Đăng xuất");
  await p.waitForURL("**/login");
  await go("/batches");
  await p.waitForURL("**/login");
  await trace(seed + "1");
  await see("Hợp lệ");
  await shot("05-trace-green");
  await trace(seed + "5");
  await see("LÔ HÀNG ĐANG THU HỒI");
  await shot("07-trace-red");
  const demo = (action) =>
    execFileSync("docker", ["compose", "exec", "-T", "backend", "pnpm", "demo:" + action], {
      stdio: "inherit",
    });
  try {
    demo("tamper");
    await trace(seed + "1");
    await see("Lệch mã băm SHA-256");
    await shot("06-trace-orange");
  } finally {
    demo("restore");
  }
  await trace(seed + "1");
  await see("Hợp lệ");
  console.log("TC-08 restored");
  const live = async (id) => {
    const r = await fetch("http://127.0.0.1:4000/api/public/trace/" + id);
    assert.ok(r.ok);
    return r.json();
  };
  assert.equal((await live(seed + "2")).status, "PENDING_HANDOVER");
  const a = await live(id);
  assert.equal(a.status, "ON_SALE");
  assert.equal(a.integrityStatus, "VALID");
  for (const [cid, path] of [
    [a.qualityGrade.imageCid, "dua-tuoi.jpg"],
    [a.qualityGrade.gradcamCid, "Grad-CAM"],
    [a.certificates[0].pdfCid, "vietgap-mau.pdf"],
  ]) {
    const url = "http://localhost:8080/ipfs/" + cid;
    // Resolve Kubo's *.ipfs.localhost redirect in Edge, not Node DNS.
    const bytes = Buffer.from(
      await p.evaluate(async (url) => {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        return Array.from(new Uint8Array(await response.arrayBuffer()));
      }, url),
    );
    assert(bytes.equals(path === "Grad-CAM" ? previewCam : fs.readFileSync(images + path)), path);
    console.log("TC-11", url, bytes.length);
  }
  const peers = ["cooporg", "supplyorg", "regulatororg"].map((org, i) =>
    JSON.parse(
      execFileSync(
        "docker",
        [
          "exec",
          "-e",
          "CORE_PEER_MSPCONFIGPATH=/users/" +
            ["COOP_01", "SOCHE_A", "REG_01"][i],
          "peer0." + org,
          "peer",
          "chaincode",
          "query",
          "-C",
          "greentrace",
          "-n",
          "greentrace",
          "-c",
          JSON.stringify({ Args: ["QueryBatchHistory", id] }),
        ],
        { encoding: "utf8" },
      ),
    ),
  );
  for (const peer of peers) {
    assert.deepEqual(peer, peers[0]);
    assert.equal(peer.status, "ON_SALE");
    assert.deepEqual(peer.events, a.events);
  }
  console.log("TC-10 three identical peer histories", id, a.events.length);
  for (const name of [
    "ai-metrics.json",
    "confusion-matrix.png",
    "fabric-ipfs.json",
    "ai-http.json",
  ])
    assert(fs.statSync("../specs/artifacts/" + name).size > 0);
  for (const name of [
    "01-login",
    "02-batches",
    "03-detail",
    "04-grade",
    "05-trace-green",
    "06-trace-orange",
    "07-trace-red",
  ]) {
    const pic = PNG.sync.read(fs.readFileSync(out + name + ".png"));
    assert.equal(pic.width, 1440);
    console.log("TC-12", name, pic.width, pic.height);
  }
  console.log("PASS", browser.version(), batch);
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(p.url(), (await p.locator("body").innerText()).slice(0, 850));
  throw e;
} finally {
  await browser.close();
}