import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import { idPrefix, original, trace } from "./demo";
const db = new PrismaClient();
async function main() {
  const action = process.argv[2];
  assert(action === "tamper" || action === "restore");
  const batchId = idPrefix + "1",
    edited = "Nhật ký đã bị chỉnh sửa ngoài chuỗi",
    before = await trace(batchId);
  assert(
    before?.detail && [original, edited].includes(before.detail.notes),
    "Unexpected demo data; refusing to overwrite",
  );
  assert.deepEqual(
    before.tamperedFields,
    before.detail.notes === original ? [] : ["cultivationHash"],
  );
  const desired = action === "tamper" ? edited : original;
  if (before.detail.notes !== desired) {
    const changed =
      await db.$executeRaw`UPDATE "BatchDetail" SET notes=${desired} WHERE "batchId"=${batchId} AND notes=${before.detail.notes} AND "cultivationHash"=${before.cultivationHash}`;
    assert.equal(changed, 1);
  }
  const after = await trace(batchId);
  assert.equal(after.detail.notes, desired);
  assert.equal(
    after.integrityStatus,
    action === "tamper" ? "TAMPERED" : "VALID",
  );
  assert.deepEqual(before.history, after.history);
  console.log(batchId, after.integrityStatus, after.tamperedFields);
}
void main().finally(() => db.$disconnect());
