import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const trace = async (n: number) => {
  const response = await fetch(
    "http://127.0.0.1:4000/api/public/trace/RC-COOP01-20261115-0" + n,
  );
  assert.equal(response.status, 200);
  return (await response.json()) as any;
};
function cli(script: string, ...args: string[]) {
  execFileSync(process.execPath, ["dist/scripts/" + script + ".js", ...args], {
    stdio: "inherit",
  });
}
test("demo seed: five valid batches, stable histories", async () => {
  const states = [
    "ON_SALE",
    "PENDING_HANDOVER",
    "REJECTED",
    "GRADED",
    "RECALLED",
  ];
  const histories = [];
  for (let i = 1; i <= 5; i++) {
    const a = await trace(i);
    assert.equal(a.status, states[i - 1]);
    assert.equal(a.integrityStatus, "VALID");
    histories.push(a.history);
  }
  cli("seed-demo");
  for (let i = 1; i <= 5; i++)
    assert.deepEqual((await trace(i)).history, histories[i - 1]);
});
test("demo tamper and restore", async () => {
  const a = await trace(1);
  assert.equal(a.integrityStatus, "VALID");
  try {
    cli("tamper", "tamper");
    assert.equal((await trace(1)).integrityStatus, "TAMPERED");
  } finally {
    cli("tamper", "restore");
  }
  const b = await trace(1);
  assert.equal(b.integrityStatus, "VALID");
  assert.deepEqual(b.history, a.history);
});
