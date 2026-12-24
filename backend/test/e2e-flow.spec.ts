import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "../src/app";
import { INestApplication } from "@nestjs/common";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
let app: INestApplication, url: string;
const tokens: Record<string, string> = {};
const C = "coop_01",
  A = "soche_a",
  B = "soche_b",
  R = "reg_01";
before(async () => {
  app = await NestFactory.create(AppModule, { logger: ["error"] });
  await app.listen(0, "127.0.0.1");
  url = await app.getUrl();
});
after(async () => {
  await app.close();
});
async function api(
  user: string,
  path: string,
  data?: unknown,
  status = data ? 201 : 200,
) {
  const multi = data instanceof FormData;
  const res = await fetch(url + "/api/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      ...(user ? { authorization: "Bearer " + tokens[user] } : {}),
      ...(!multi && data ? { "content-type": "application/json" } : {}),
    },
    body: multi ? data : JSON.stringify(data),
  });
  const json: any = await res.json();
  assert.equal(
    res.status,
    status,
    path + " " + JSON.stringify(json).slice(0, 300),
  );
  return json;
}
test("JWT accounts and protected recipient directory", async () => {
  await api("", "auth/login", { username: C, password: "wrong" }, 401);
  for (const username of [C, A, B, R]) {
    const { accessToken, user } = await api("", "auth/login", {
      username,
      password: "Demo@123",
    });
    assert.equal(user.unitId, username.toUpperCase());
    assert(!user.passwordHash);
    tokens[username] = accessToken;
  }
  await api("", "auth/units", undefined, 401);
  assert.deepEqual(
    (await api(C, "auth/units")).map((u: any) => u.unitId),
    ["SOCHE_A", "SOCHE_B"],
  );
});
const id = "E2E-" + randomUUID(),
  path = "batches/" + id + "/";
test("TC-01 wrong MSP", async () => {
  for (const [u, p] of [
    [C, path + "pack"],
    [C, path + "recall"],
    [A, "batches"],
    [A, path + "certificates"],
    [R, path + "handover/confirm"],
  ])
    await api(u, p, {}, 403);
});
const bytes = (name: string) => readFileSync("../specs/demo-images/" + name);
function form(name: string, fields: Record<string, string>) {
  const data = new FormData();
  data.set(
    "file",
    new Blob([new Uint8Array(bytes(name))], {
      type: name.endsWith("pdf") ? "application/pdf" : "image/jpeg",
    }),
    name,
  );
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}
const garden = (batchId: string, vegetableType = "tomato") =>
  form("vuon-rau-mau.jpg", {
    batchId,
    vegetableType,
    originLocation: "Đông Anh",
    sowingDate: "2026-09-01",
    fertilizerLog: "Hữu cơ",
    pesticideWaitDays: "14",
  });
const harvest = {
  harvestDate: "2026-11-15",
  harvestWeightKg: 200,
  targetUnitId: "SOCHE_A",
};
test("TC-03 recipient lock and visibility", async () => {
  assert.equal((await api(C, "batches", garden(id))).status, "CULTIVATING");
  await api(C, "batches", garden(id), 409);
  await api(C, path + "harvest", { ...harvest, harvestWeightKg: 0 }, 400);
  assert.equal(
    (await api(C, path + "harvest", harvest)).status,
    "PENDING_HANDOVER",
  );
  assert.deepEqual(await api(B, "batches?search=" + id), []);
  await api(B, path + "handover/confirm", { accepted: true }, 403);
  assert.equal(
    (await api(A, path + "handover/confirm", { accepted: true })).status,
    "RECEIVED",
  );
});
const preview = (file: string, vegetableType = "tomato") =>
  form(file, { vegetableType });
let cam: Buffer;
test("TC-07 reject blur/invalid and bind AI result", async () => {
  for (const file of ["anh-mo-khong-dat.jpg", "vietgap-mau.pdf"])
    assert((await api(A, path + "ai-preview", preview(file), 422)).message);
  await api(B, path + "ai-preview", preview("rau-tuoi-loai1.jpg"), 403);
  await api(
    A,
    path + "grade",
    { previewToken: randomUUID(), finalGrade: "LOAI_1" },
    400,
  );
});
test("TC-02 fresh tomato classification", async () => {
  const p = await api(A, path + "ai-preview", preview("rau-tuoi-loai1.jpg"));
  assert.equal(p.aiGrade, "LOAI_1");
  cam = Buffer.from(p.gradcamPngBase64, "base64");
  assert(cam.length > 2000);
  const data = {
    previewToken: p.previewToken,
    finalGrade: p.aiGrade,
    aiGrade: "LOAI_BO",
  };
  await api(B, path + "grade", data, 400);
  const a = await api(A, path + "grade", data);
  assert.equal(a.status, "GRADED");
  assert.equal(a.qualityGrade.aiGrade, p.aiGrade);
  await api(A, path + "grade", data, 400);
});
const pack = { packageCount: 400, weightPerPackageKg: 0.5 };
test("TC-06 weight constraint enforced by Fabric", async () => {
  const error = await api(
    A,
    path + "pack",
    { ...pack, packageCount: 450 },
    409,
  );
  assert.match(error.message, /exceeds harvest/);
});
const shipping = {
  temperatureC: 6,
  durationHours: 2,
  retailLocation: "Hà Nội",
};
const cert = () =>
  form("vietgap-mau.pdf", {
    certType: "VietGAP",
    certNumber: "VG-001",
    validUntil: "2027-12-01",
    notes: "Đạt",
  });
const trace = () => api("", "public/trace/" + id);
test("TC-02 pack, ship, certify and public trace", async () => {
  assert.equal((await api(A, path + "pack", pack)).status, "PACKED");
  assert.equal(
    (await api(A, path + "ship-retail", shipping)).status,
    "ON_SALE",
  );
  await api(R, path + "certificates", cert());
  const a = await trace();
  assert.equal(a.integrityStatus, "VALID");
  assert.equal(a.history.length, 7);
  assert.equal(a.certificates.length, 1);
  assert.equal(a.eventDetails.length, 2);
  assert.equal(a.inspection.aiGrade, "LOAI_1");
  assert.equal((await api(C, "batches/" + id)).status, "ON_SALE");
  await api(B, "batches/" + id, undefined, 403);
});
test("TC-11 IPFS gateway returns byte-identical image, CAM and PDF", async () => {
  const a = await trace();
  for (const [cid, expected] of [
    [a.qualityGrade.imageCid, bytes("rau-tuoi-loai1.jpg")],
    [a.qualityGrade.gradcamCid, cam],
    [a.certificates[0].pdfCid, bytes("vietgap-mau.pdf")],
  ]) {
    assert(
      (await gateway("http://localhost:8080/ipfs/" + cid)).equals(expected),
    );
    console.log("IPFS matched", cid, expected.length);
  }
});
import { Db } from "../src/auth";
test("TC-08 direct SQL tamper and restore", async () => {
  const db = app.get(Db);
  try {
    await db.$executeRaw`UPDATE "BatchDetail" SET notes='tamper' WHERE "batchId"=${id}`;
    const a = await trace();
    assert.equal(a.integrityStatus, "TAMPERED");
    assert(a.tamperedFields.includes("cultivationHash"));
  } finally {
    await db.$executeRaw`UPDATE "BatchDetail" SET notes='' WHERE "batchId"=${id}`;
  }
  assert.equal((await trace()).integrityStatus, "VALID");
});
test("TC-09 recall takes priority; failed updates roll back", async () => {
  await api(
    R,
    path + "recall",
    form("bien-ban-thu-hoi-mau.pdf", { reason: "Kiểm nghiệm không đạt" }),
  );
  await api(C, path + "harvest", harvest, 409);
  await api(A, path + "ship-retail", shipping, 409);
  await api(
    R,
    path + "certificates",
    form("vietgap-mau.pdf", {
      certType: "VietGAP",
      certNumber: "VG-002",
      validUntil: "2027-12-01",
    }),
    409,
  );
  const a = await trace();
  assert.equal(a.status, "RECALLED");
  assert(a.recall.reportCid);
  assert.equal(a.integrityStatus, "VALID");
  assert.equal(a.history.length, 8);
});
async function gradeDamaged(veg: string, file: string, upgrade: boolean) {
  const batchId = "E2E-" + randomUUID(),
    p = "batches/" + batchId + "/";
  await api(C, "batches", garden(batchId, veg));
  await api(C, p + "harvest", harvest);
  await api(A, p + "handover/confirm", { accepted: true });
  const a = await api(A, p + "ai-preview", preview(file, veg));
  assert.equal(a.aiGrade, "LOAI_BO");
  assert(a.gradcamPngBase64.length > 5000);
  const data = {
    previewToken: a.previewToken,
    finalGrade: upgrade ? "LOAI_1" : "LOAI_BO",
  };
  if (upgrade) await api(A, p + "grade", data, 400);
  const result = await api(A, p + "grade", {
    ...data,
    overrideReason: "Kiểm tra thủ công",
  });
  assert.equal(
    (await api("", "public/trace/" + batchId)).integrityStatus,
    "VALID",
  );
  return result;
}
test("TC-04 reject spoiled potato and prohibit packaging", async () => {
  const a = await gradeDamaged("potato", "rau-hong-loaibo.jpg", false);
  assert.equal(a.status, "REJECTED");
  await api(A, "batches/" + a.batchId + "/pack", pack, 409);
});
test("TC-05 override requires reason and raises visible flag", async () => {
  const a = await gradeDamaged("tomato", "ca-chua-hong.jpg", true);
  assert.equal(a.status, "GRADED");
  assert(a.overrideFlagged);
  const list = await api(
    R,
    "batches?overrideFlagged=true&aiGrade=LOAI_BO&status=GRADED&search=" +
      a.batchId,
  );
  assert.equal(list[0].batchId, a.batchId);
});
import { get } from "node:http";
// Resolve Kubo's *.ipfs.localhost redirects on loopback even without wildcard DNS.
function gateway(url: string, depth = 0): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    assert(
      depth <= 2 &&
        u.port === "8080" &&
        (u.hostname === "localhost" || u.hostname.endsWith(".ipfs.localhost")),
    );
    get(
      {
        hostname: process.env.IPFS_HOST || "127.0.0.1",
        port: 8080,
        path: u.pathname,
        headers: { Host: u.host },
      },
      (res) => {
        if (res.headers.location) {
          res.resume();
          return resolve(
            gateway(new URL(res.headers.location, u).href, depth + 1),
          );
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error("Gateway " + res.statusCode));
        }
        const chunks: Buffer[] = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve(Buffer.concat(chunks)));
        res.on("error", reject);
      },
    ).on("error", reject);
  });
}
