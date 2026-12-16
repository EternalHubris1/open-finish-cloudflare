import test from "node:test";
import assert from "node:assert/strict";
import { lessons, accepts, attempt } from "./probability.ts";
test("probability checks and retries", () => {
  const results = [
    [194 / 200, 0.96],
    [0.58, 0.8],
    [0.06, 0.1],
    [0.8, 0.6],
    [9 / 45, 0.18 / 0.3],
    [1 / 100, 4 / 80],
    [3 * 0.2 * 0.8 ** 2, 6 / 16],
  ];
  for (const [i, row] of lessons.entries()) {
    for (const [j, n] of [row[5], row[8]].entries()) {
      assert.ok(accepts(String(results[i][j]), n));
      assert.ok(accepts((n * 100).toFixed(3).replace(".", ",") + "%", n));
      assert.ok(!accepts("", n));
    }
  }
  const miss = attempt(undefined, false, 1);
  assert.ok(!miss.done && miss.retry && miss.variant === 1);
  const hit = attempt(miss, true, 2);
  assert.equal(hit.due, 86400002);
  assert.equal(attempt(hit, true, hit.due).due, 4 * 86400000 + 2);
});
