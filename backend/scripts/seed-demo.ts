import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { idPrefix, original, api, trace } from "./demo";
const C = "coop_01",
  A = "soche_a",
  R = "reg_01",
  tokens: Record<string, string> = {};
async function post(user: string, path: string, data: unknown) {
  const multipart = data instanceof FormData;
  const response = await fetch(api + path, {
    method: "POST",
    headers: {
      ...(user ? { authorization: "Bearer " + tokens[user] } : {}),
      ...(multipart ? {} : { "Content-Type": "application/json" }),
    },
    body: multipart ? data : JSON.stringify(data),
  });
  const value: any = await response.json();
  if (!response.ok)
    throw Error(path + " " + response.status + " " + JSON.stringify(value));
  return value;
}
function form(name: string, fields: Record<string, string>) {
  const data = new FormData();
  data.append(
    "file",
    new Blob([new Uint8Array(readFileSync("../specs/demo-images/" + name))], {
      type: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
    }),
    name,
  );
  for (const [k, v] of Object.entries(fields)) data.append(k, v);
  return data;
}
async function seed(n: number) {
  const batchId = idPrefix + n,
    path = "batches/" + batchId + "/",
    vegetableType = ["", "tomato", "cucumber", "potato", "tomato", "cucumber"][
      n
    ];
  const expected = [
    "",
    "ON_SALE",
    "PENDING_HANDOVER",
    "REJECTED",
    "GRADED",
    "RECALLED",
  ][n];
  let a = await trace(batchId);
  if (a) {
    assert.equal(
      a.integrityStatus,
      "VALID",
      batchId + " has modified evidence; refusing to seed",
    );
    assert.equal(a.detail.notes, original);
    assert.equal(a.vegetableType, vegetableType);
    if (n === 2 && a.status !== "CULTIVATING" && a.status !== expected) {
      console.log(batchId, "already advanced; preserved", a.status);
      return;
    }
  } else
    a = await post(
      C,
      "batches",
      form("vuon-rau-mau.jpg", {
        batchId,
        vegetableType,
        sowingDate: "2026-09-01",
        originLocation: "Đông Anh, Hà Nội",
        fertilizerLog: "Phân hữu cơ ủ hoai",
        pesticideWaitDays: "14",
        notes: original,
      }),
    );
  if (a.status === "CULTIVATING" && a.events.length === 1)
    a = await post(C, path + "harvest", {
      harvestDate: "2026-11-15",
      harvestWeightKg: 200,
      targetUnitId: "SOCHE_A",
    });
  if (a.status === "PENDING_HANDOVER") {
    assert.equal(a.targetUnitId, "SOCHE_A");
    assert.equal(a.harvestWeightKg, 200);
    if (n !== 2)
      a = await post(A, path + "handover/confirm", { accepted: true });
  }
  if (n !== 2 && a.status === "RECEIVED") {
    const file = [
      "",
      "rau-tuoi-loai1.jpg",
      "",
      "rau-hong-loaibo.jpg",
      "ca-chua-hong.jpg",
      "dua-tuoi.jpg",
    ][n];
    const p = await post(A, path + "ai-preview", form(file, { vegetableType }));
    assert.equal(p.aiGrade, n === 3 || n === 4 ? "LOAI_BO" : "LOAI_1");
    a = await post(A, path + "grade", {
      previewToken: p.previewToken,
      finalGrade: n === 4 ? "LOAI_1" : p.aiGrade,
      overrideReason:
        n === 4
          ? "Nhân viên nâng hạng sau khi kiểm tra lại mẫu, cần hậu kiểm"
          : "Đã kiểm tra lại ngoại quan",
    });
  }
  if (n === 1 || n === 5) {
    if (a.status === "GRADED")
      a = await post(A, path + "pack", {
        packageCount: 400,
        weightPerPackageKg: 0.5,
      });
    if (a.status === "PACKED")
      a = await post(A, path + "ship-retail", {
        temperatureC: 6,
        durationHours: 2,
        retailLocation: "Cửa hàng rau sạch Hà Nội",
      });
  }
  if (n === 1 && a.status === "ON_SALE" && !a.certificates.length)
    await post(
      R,
      path + "certificates",
      form("vietgap-mau.pdf", {
        certType: "VietGAP",
        certNumber: "VG-2026-01",
        validUntil: "2027-11-15",
        notes: "Đạt",
      }),
    );
  if (n === 5 && a.status === "ON_SALE")
    await post(
      R,
      path + "recall",
      form("bien-ban-thu-hoi-mau.pdf", {
        reason: "Dư lượng thuốc bảo vệ thực vật vượt giới hạn cho phép",
      }),
    );
  a = await trace(batchId);
  assert.equal(a.integrityStatus, "VALID");
  assert.equal(a.status, expected);
  if (n === 1) {
    assert.equal(a.qualityGrade.aiGrade, "LOAI_1");
    assert(a.certificates.length);
  }
  if (n === 4) assert(a.overrideFlagged);
  if (n === 5) assert(a.recall.reportCid);
  console.log(
    batchId,
    a.status,
    a.integrityStatus,
    a.qualityGrade?.aiGrade ?? "-",
    a.overrideFlagged,
    a.history.length,
    a.events.at(-1).txId,
  );
}
async function main() {
  for (const username of [C, A, R])
    tokens[username] = (
      await post("", "auth/login", { username, password: "Demo@123" })
    ).accessToken;
  for (let i = 1; i <= 5; i++) await seed(i);
}
void main();
