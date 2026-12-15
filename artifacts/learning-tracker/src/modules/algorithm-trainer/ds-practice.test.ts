import test from "node:test";
import assert from "node:assert/strict";
import { dsTasks, planSession, references } from "./ds-practice.ts";
import {
  emptyState,
  type PracticeRecord,
  type Outcome,
} from "../../../../../modules/algorithm-trainer/model.ts";
import { provenance } from "./sources.ts";
function record(
  id: string,
  outcome: Outcome,
  nextReview: string | null = null,
): PracticeRecord {
  return {
    problemId: "dojo-ds-" + id,
    version: 1,
    state: {
      ...emptyState(),
      nextReview,
      attempts: [1, 2].map((n) => ({
        id: String(n),
        recordedAt: "2026-01-0" + n,
        outcome,
        minutes: 3,
        note: "",
      })),
    },
  };
}
test("DS track is acyclic with two attributed adaptations and eighteen original tasks", () => {
  const seen = new Set<string>();
  for (const t of dsTasks) {
    assert.equal(t.track, "data");
    assert.ok(t.tests && t.tests.length >= 3);
    assert.ok(t.requires.every((id) => seen.has(id)));
    assert.equal(provenance(t).sources.length, t.sourceId ? 1 : 0);
    assert.match(t.id, /^dojo-ds-[a-z0-9-]+$/);
    assert.ok(!seen.has(t.id));
    assert.ok(
      t.revision >= 1 &&
        t.hints.length &&
        t.statement &&
        t.starter.includes("def solve("),
    );
    assert.ok(t.kind === "original" || (t.kind === "adaptation" && t.sourceId));
    if (t.sourceId)
      assert.equal(
        references.filter(
          (r) => r.id === t.sourceId && new URL(r.url).protocol === "https:",
        ).length,
        1,
      );
    seen.add(t.id);
  }
  assert.equal(seen.size, 20);
  assert.equal(dsTasks.filter((t) => t.sourceId === "nareshka").length, 2);
});
test("short session limits backlog, respects prerequisites and never upgrades a parent", () => {
  const { picks, done } = planSession(
    [
      record("cos", "assisted"),
      record("rank", "independent"),
      record("metric", "retry", "2025-01-01"),
    ],
    "2026-03-01",
  );
  assert.equal(picks[0]?.task.id, "dojo-ds-dot");
  assert.equal(picks[1]?.task.id, "dojo-ds-metric");
  assert.equal(done, 1);
  const backlog = planSession(
    dsTasks.map((t) => record(t.id.slice(8), "independent", "2026-01-01")),
    "2026-03-01",
  );
  assert.equal(new Set(backlog.picks.map((p) => p.task.id)).size, 3);
  assert.deepEqual(
    planSession(
      dsTasks.map((t) => record(t.id.slice(8), "independent", "2027-01-01")),
      "2026-03-01",
    ).picks,
    [],
  );
});
