import type { Problem } from "./catalog.ts";
import {
  isDue,
  type PracticeRecord,
} from "../../../../../modules/algorithm-trainer/model.ts";
import bank from "../../../../../modules/learning-sprints/ds-bank.json" with { type: "json" };
export const portableBank = bank;
export const references = bank.sources;
type Exercise = Problem & {
  requires: string[];
  concept: string;
  revision: number;
  sourceId: string | null;
  kind: string;
};
function parseTask(t: (typeof bank.tasks)[number]): Exercise {
  const packages = Array.from<string>(t.packages).filter(
    (p): p is "numpy" | "pandas" => p === "numpy" || p === "pandas",
  );
  if (packages.length !== t.packages.length || t.track !== "data")
    throw Error("Unsupported DS task " + t.id);
  return { ...t, track: "data", packages };
}
export const dsTasks = bank.tasks.map(parseTask);

export function planSession(records: PracticeRecord[], today?: string) {
  const saved = new Map(records.map((r) => [r.problemId, r.state]));
  const items = dsTasks.map((task) => {
    const state = saved.get(task.id);
    const attempts = [...(state?.attempts ?? [])].sort((a, b) =>
      b.recordedAt.localeCompare(a.recordedAt),
    );
    const independent = attempts[0]?.outcome === "independent";
    const due = isDue(state, today);
    const needsHelp =
      attempts.length >= 2 &&
      attempts.slice(0, 2).every((a) => a.outcome !== "independent");
    return {
      task,
      due,
      independent,
      needsHelp,
      attempted: attempts.length > 0,
      review: state?.nextReview ?? "",
    };
  });
  const byId = new Map(items.map((item) => [item.task.id, item]));
  const picks: { task: Exercise; reason: string }[] = [];
  function add(task: Exercise, reason: string) {
    if (picks.length < 3 && !picks.some((p) => p.task.id === task.id))
      picks.push({ task, reason });
  }
  for (const item of items.filter((i) => i.needsHelp)) {
    const gap = item.task.requires
      .map((id) => byId.get(id))
      .find((r) => r && !r.independent);
    if (gap) {
      add(gap.task, "Разобрать основу для «" + item.task.title + "»");
      break;
    }
  }
  const due = items
    .filter((i) => i.due)
    .sort((a, b) => a.review.localeCompare(b.review));
  for (const item of due.slice(0, 2)) add(item.task, "Повторение");
  const pending = items.filter((i) => !i.independent && !i.attempted);
  for (const item of pending.filter((i) =>
    i.task.requires.every((id) => byId.get(id)?.independent),
  ))
    add(item.task, "Новый навык");
  for (const item of pending.filter((i) =>
    i.task.requires.every(
      (id) => byId.get(id)?.independent || picks.some((p) => p.task.id === id),
    ),
  ))
    add(item.task, "Закрепление");
  for (const item of due) add(item.task, "Повторение");
  return { items, picks, done: items.filter((i) => i.independent).length };
}
