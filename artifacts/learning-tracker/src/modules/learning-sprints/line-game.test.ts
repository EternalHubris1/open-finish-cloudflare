import test from "node:test";
import assert from "node:assert/strict";
import { advance, challenge, schedule, type Review } from "./line-game.ts";

test("all line challenges have distinct inputs and independently recoverable solutions", () => {
  const seen = new Set<string>();
  let seed = 0;
  for (let i = 0; i < 504; i++) {
    const [s, t, p, e] = challenge(seed);
    const a = s!.b - s!.w,
      b = s!.b + s!.w;
    const prediction = ((b - a) / 2) * p!.x + (a + b) / 2;
    seen.add([a, b, p!.x, e!.actual].join());
    assert.equal(s!.answer, (b - a) / 2);
    assert.equal(t!.answer, (a + b) / 2);
    assert.equal(p!.answer, prediction);
    assert.equal(e!.answer, (e!.actual - prediction) ** 2);
    seed = advance(seed);
    assert.notEqual(challenge(seed)[0]!.w, s!.w);
  }
  assert.equal(seen.size, 504);
});

test("reviews require independent work, ignore early repeats and cap intervals", () => {
  let review: Review | null = null;
  for (const days of [1, 3, 7, 14, 30, 30]) {
    const now: number = review?.due ?? 0;
    review = schedule(review, 1, true, now);
    assert.equal(review.due, now + days * 86400000);
    assert.equal(schedule(review, 2, true, now + 1), review);
  }
  const retry = schedule(review, 3, false, 100);
  assert.equal(retry.level, 0);
  assert.equal(schedule(retry, 4, true, 101).level, 1);
});
