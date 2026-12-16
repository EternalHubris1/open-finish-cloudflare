import { useState } from "react";
import { Link, useSearch } from "wouter";
import { Dices, ArrowRight } from "lucide-react";
import { SprintCard } from "./SprintPresentation";
import { linearSprintPath, useSprintRecords } from "./LinearModelsSprint";
import { serviceSteps } from "./MlServicesSprint";
import { designSteps } from "./SystemDesign";
import { linearModels } from "../../../../../modules/learning-sprints/linear-models";
import { useQuery } from "@tanstack/react-query";
import { practiceOptions } from "../algorithm-trainer/practice-query";
import { planSession } from "../algorithm-trainer/ds-practice";
import { accepts, attempt, lessons, type Mark } from "./probability";
import links from "./khan-probability.json";
import "./path.css";

type Goal = { target: number; date: string };
type Plan = {
  goal: string;
  tracks: Record<string, Goal>;
  marks: Record<number, Mark>;
};
const path = "/learn/probability";
function url(href: string, preview: boolean) {
  return href + (preview ? (href.includes("?") ? "&" : "?") + "preview" : "");
}
function usePlan(preview: boolean) {
  const key = "dojo.learning.v1" + (preview ? ".preview" : "");
  const [error, warn] = useState(false);
  const [plan, set] = useState<Plan>(() => {
    try {
      const p = JSON.parse(localStorage.getItem(key) ?? "null");
      if (p?.marks && p?.tracks && typeof p.goal === "string") return p;
    } catch {}
    return { goal: "", tracks: {}, marks: {} };
  });
  function save(next: Plan) {
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  return { plan, save, error };
}
function probabilitySteps(plan: Plan) {
  return lessons.map(([title], i) => {
    const mark = plan.marks[i];
    return {
      title,
      done: !!mark?.done,
      review: !!mark && (mark.retry || mark.due <= Date.now()),
      href: path + "?lesson=" + (i + 1),
    };
  });
}
const title = "Вероятность для машинного обучения";
export function ProbabilityCard({ preview }: { preview: boolean }) {
  const { plan } = usePlan(preview);
  const steps = probabilitySteps(plan);
  const next = steps.find((s) => s.review) ?? steps.find((s) => !s.done);
  return (
    <SprintCard
      icon={Dices}
      title={title}
      description="От правил вероятности до оценки классификатора, наивного Байеса и сглаживания. Видео, задачи и повторение."
      meta="Матспринт · слайды 3–53 · 7 занятий"
      completed={steps.filter((s) => s.done).length}
      total={steps.length}
      href={url(next?.href ?? path, preview)}
    />
  );
}
const storageError =
  "Не удалось сохранить изменения. Они доступны только до ухода со страницы.";
type Props = { preview: boolean; compact?: boolean };
type Step = { title: string; done: boolean; href: string; review?: boolean };
export function Now({ preview, compact }: Props) {
  const { plan, save, error } = usePlan(preview);
  const [open, edit] = useState(false);
  const [expanded, expand] = useState(false);
  const [summary, show] = useState(false);
  const enabled = !compact || open || Object.keys(plan.tracks).length > 0;
  const linear = useSprintRecords(enabled && !!plan.tracks.linear);
  const ds = useQuery({
    ...practiceOptions(preview),
    enabled: enabled && !!plan.tracks.ds,
  });
  const tracks: {
    id: string;
    name: string;
    steps: Step[];
    available?: boolean;
  }[] = [
    { id: "prob", name: "Вероятность", steps: probabilitySteps(plan) },
    {
      id: "linear",
      name: "Линейные модели",
      available: linear.isSuccess,
      steps: linearModels.days.map((d) => ({
        title: d.title,
        done: !!linear.data?.some(
          (r) => r.lessonNumber === d.number && r.state.status === "completed",
        ),
        href: linearSprintPath + "?lesson=" + d.number,
      })),
    },
    { id: "services", name: "ML-сервисы", steps: serviceSteps() },
    {
      id: "ds",
      name: "Пайплайн доставки",
      available: ds.isSuccess,
      steps: planSession(ds.data ?? [])
        .items.filter((i) => i.task.id.startsWith("dojo-ds-pipe-"))
        .map((i) => ({
          title: i.task.title,
          done: i.independent,
          review: i.due,
          href: "/algorithms/data?task=" + i.task.id,
        })),
    },
    { id: "design", name: "Системный дизайн", steps: designSteps(preview) },
  ];
  const active = tracks
    .filter((t) => plan.tracks[t.id])
    .map((t) => {
      const g = plan.tracks[t.id],
        n = t.steps.filter((s) => s.done).length;
      const review = t.steps.find((s) => s.review);
      const next = review ?? t.steps.find((s) => !s.done);
      const left = Math.max(0, g.target - n);
      const today = new Date();
      const days = g.date
        ? 1 +
          Math.round(
            (Date.parse(g.date) -
              Date.UTC(
                today.getFullYear(),
                today.getMonth(),
                today.getDate(),
              )) /
              86400000,
          )
        : null;
      const pace = !left
        ? "Цель достигнута"
        : days === null
          ? "Осталось " + left
          : days < 1
            ? "Срок прошёл · осталось " + left
            : days === 1
              ? "Сегодня · " + left
              : "Темп · " +
                Math.ceil((left * Math.min(7, days)) / days) +
                " за " +
                Math.min(7, days) +
                " дн.";
      const action = next
        ? (review ? "Повторить · " : "") + next.title
        : "Все шаги пройдены";
      return { ...t, g, n, pace, action, next, days };
    })
    .sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity));
  function change(id: string, goal?: Goal) {
    const tracks = { ...plan.tracks };
    if (goal) tracks[id] = goal;
    else delete tracks[id];
    save({ ...plan, tracks });
  }
  const report = [
    plan.goal || "Моя учебная цель",
    ...active.map(
      (t) =>
        t.name +
        " · " +
        (t.available === false
          ? "нет данных"
          : t.n +
            " из " +
            t.steps.length +
            ", цель " +
            t.g.target +
            (t.g.date ? " к " + t.g.date : "") +
            ". " +
            t.pace +
            ". " +
            t.action),
    ),
    "Предложи план ближайших занятий, учитывая сроки и повторения.",
  ].join("\n");
  return (
    <div className={"now" + (!active.length && !open ? " idle" : "")}>
      <div className="now-head">
        <h2>Прохожу сейчас</h2>
        <button aria-expanded={open} onClick={() => edit(!open)}>
          {open
            ? "Готово"
            : active.length
              ? "Настроить"
              : "+ Выбрать дисциплины"}
        </button>
      </div>
      {error && <p role="alert">{storageError}</p>}
      {open ? (
        <div className="goals">
          <label>
            Общая цель
            <input
              maxLength={140}
              placeholder="Например, подготовиться к собеседованию по ML"
              value={plan.goal}
              onChange={(e) => save({ ...plan, goal: e.target.value })}
            />
          </label>
          <p>
            Выбери несколько направлений. Укажи, сколько шагов хочешь завершить
            к дате, включая уже пройденные. Снятие отметки сохраняет результаты.
          </p>
          {tracks.map((t) => {
            const g = plan.tracks[t.id];
            return (
              <div key={t.id} className="goal-row">
                <label>
                  <input
                    type="checkbox"
                    checked={!!g}
                    onChange={() =>
                      change(
                        t.id,
                        g ? undefined : { target: t.steps.length, date: "" },
                      )
                    }
                  />
                  {t.name}
                </label>
                {g && (
                  <>
                    <label>
                      Цель
                      <select
                        value={g.target}
                        onChange={(e) =>
                          change(t.id, { ...g, target: Number(e.target.value) })
                        }
                      >
                        {t.steps.map((_, i) => (
                          <option key={i} value={i + 1}>
                            {i + 1} из {t.steps.length}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      К дате
                      <input
                        type="date"
                        value={g.date}
                        onChange={(e) =>
                          change(t.id, { ...g, date: e.target.value })
                        }
                      />
                    </label>
                  </>
                )}
              </div>
            );
          })}
          <p>
            Цели, вероятность, ML-сервисы и системный дизайн хранятся в этом
            браузере. Для линейных моделей и пайплайна используются сохранённые
            результаты занятий.
          </p>
        </div>
      ) : (
        active.length > 0 && (
          <>
            {plan.goal && <p>{plan.goal}</p>}
            {(compact && !expanded ? active.slice(0, 1) : active).map((t) => (
              <div className="track" key={t.id}>
                <strong>{t.name}</strong>
                {t.available === false ? (
                  <span>Нет данных о прогрессе</span>
                ) : (
                  <>
                    <div
                      className="segments"
                      role="img"
                      aria-label={
                        t.name + " · " + t.n + " из " + t.steps.length
                      }
                    >
                      {t.steps.map((s, i) => (
                        <i
                          key={i}
                          title={s.title}
                          className={s.review ? "review" : s.done ? "done" : ""}
                        />
                      ))}
                    </div>
                    <span>
                      {t.n} / {t.steps.length}
                    </span>
                  </>
                )}
                <Link
                  href={url(
                    (t.available === false ? undefined : t.next)?.href ??
                      t.steps[0].href,
                    preview,
                  )}
                >
                  {t.available === false ? "Открыть" : t.action}{" "}
                  <ArrowRight size={14} />
                </Link>
                {t.available !== false && (
                  <small>
                    {t.pace} · цель {t.g.target}
                    {t.g.date
                      ? " к " + t.g.date.split("-").reverse().join(".")
                      : ""}
                  </small>
                )}
              </div>
            ))}
            {compact && active.length > 1 && (
              <button
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                {expanded
                  ? "Свернуть"
                  : "Ещё направлений · " + (active.length - 1)}
              </button>
            )}
            <details onToggle={(e) => show(e.currentTarget.open)}>
              <summary>Сводка для разбора с ИИ</summary>
              {summary && (
                <>
                  <p>
                    Скопируй в чат для планирования. Автоматической отправки
                    нет.
                  </p>
                  <textarea
                    readOnly
                    aria-label="Сводка"
                    onFocus={(e) => e.target.select()}
                    value={report}
                  />
                </>
              )}
            </details>
          </>
        )
      )}
    </div>
  );
}

export function ProbabilitySprint({ preview }: Props) {
  const { plan, save, error } = usePlan(preview);
  const steps = probabilitySteps(plan);
  const requested = Number(new URLSearchParams(useSearch()).get("lesson")) - 1;
  const index = steps[requested] ? requested : 0;
  const done = steps.filter((s) => s.done).length;
  const next =
    steps.find((s, i) => i !== index && s.review) ??
    steps.find((s, i) => i !== index && !s.done);
  return (
    <div className="learning-sprint-room study prob">
      <header className="lab-head">
        <Link className="lab-back" href={url("/learn/sprints", preview)}>
          ← Спринты
        </Link>
        <h1>{title}</h1>
        <span>
          {done} / {steps.length}
        </span>
      </header>
      <details className="prob-guide">
        <summary>Таблица занятий и материалов</summary>
        <p>
          Порядок по слайдам. На каждом шаге есть два варианта задачи. Ссылки на
          отдельные страницы Khan Academy из подборки могут не открыться. Для
          каждой темы есть отдельное видео.
        </p>
        <table>
          <thead>
            <tr>
              <th>Тема</th>
              <th>Слайды</th>
              <th>Материалы на английском</th>
            </tr>
          </thead>
          <tbody>
            {lessons.map(([name, slides, id], i) => (
              <tr key={name}>
                <td>
                  <Link href={url(steps[i].href, preview)}>{name}</Link>
                </td>
                <td>{slides}</td>
                <td>
                  <a
                    href={"https://www.youtube.com/watch?v=" + id}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {i === 4
                      ? "3Blue1Brown"
                      : i === 5
                        ? "StatQuest"
                        : "Видео Khan Academy"}{" "}
                    ↗
                  </a>
                  {links[i].map((href) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {href.includes("/e/")
                        ? "Задачи"
                        : href.includes("/v/")
                          ? "Урок"
                          : "Статья"}{" "}
                      KA ↗
                    </a>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <div className="prob-layout">
        <nav aria-label="Темы спринта">
          {steps.map((s, i) => (
            <Link
              key={s.href}
              href={url(s.href, preview)}
              aria-current={index === i ? "step" : undefined}
            >
              <span>{s.done ? "✓" : i + 1}</span>
              <span>
                {s.title}
                <small>
                  {s.review ? "Повторить" : "Слайды " + lessons[i][1]}
                </small>
              </span>
            </Link>
          ))}
        </nav>
        <article key={index}>
          <Lesson index={index} plan={plan} save={save} />
          {error && <p role="alert">{storageError}</p>}
          <Link
            className="lab-back"
            href={url(next?.href ?? "/learn/sprints", preview)}
          >
            {next ? "Дальше · " + next.title : "К спринтам"} →
          </Link>
        </article>
      </div>
    </div>
  );
}
function Lesson({
  index,
  plan,
  save,
}: {
  index: number;
  plan: Plan;
  save: (p: Plan) => void;
}) {
  const mark = plan.marks[index];
  const row = lessons[index];
  const [value, input] = useState("");
  const [result, set] = useState<{ ok: boolean; why: string } | null>(null);
  const [variant, flip] = useState(mark?.variant === 1);
  const [question, answer, why] = variant
    ? [row[7], row[8], row[9]]
    : [row[4], row[5], row[6]];
  const teacher =
    index === 4 ? "3Blue1Brown" : index === 5 ? "StatQuest" : "Khan Academy";
  const active = plan.tracks.prob;
  return (
    <>
      <div className="now-head">
        <small>Слайды {row[1]}</small>
        <button
          aria-pressed={!!active}
          onClick={() => {
            const tracks = { ...plan.tracks };
            if (active) delete tracks.prob;
            else tracks.prob = { target: lessons.length, date: "" };
            save({ ...plan, tracks });
          }}
        >
          {active ? "✓ Прохожу сейчас" : "+ Прохожу сейчас"}
        </button>
      </div>
      <h2>{row[0]}</h2>
      <p>{row[3]}</p>
      <div className="study-links">
        <a
          href={"https://www.youtube.com/watch?v=" + row[2]}
          target="_blank"
          rel="noopener noreferrer"
        >
          Видео · {teacher} ↗
        </a>
        {index === 5 && (
          <a
            href="https://scikit-learn.org/stable/modules/naive_bayes.html#multinomial-naive-bayes"
            target="_blank"
            rel="noopener noreferrer"
          >
            Формула · scikit-learn ↗
          </a>
        )}
      </div>
      <details>
        <summary>Материалы Khan Academy на английском</summary>
        <p>
          Исходные ссылки из подборки. Доступность отдельных уроков не
          подтверждена.
        </p>
        <div className="study-links">
          {links[index].map((href) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              {href.includes("/e/")
                ? "Упражнение"
                : href.includes("/v/")
                  ? "Видео"
                  : "Статья"}{" "}
              ↗
            </a>
          ))}
        </div>
      </details>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (result) return;
          const ok = accepts(value, answer);
          set({ ok, why });
          if (!ok || !mark?.due || mark.due <= Date.now())
            save({
              ...plan,
              marks: { ...plan.marks, [index]: attempt(mark, ok, Date.now()) },
            });
        }}
      >
        <h3>Самопроверка</h3>
        {!result ? (
          <>
            <label>
              {question}
              <input
                aria-label="Вероятность"
                required
                inputMode="decimal"
                pattern="[0-9]*[.,]?[0-9]+ *%?"
                placeholder="Доля или процент"
                value={value}
                onChange={(e) => input(e.target.value.trim())}
              />
            </label>
            <button>Проверить</button>
          </>
        ) : (
          <>
            <p role="status">
              {result.ok ? "Верно. " : "Пока не получилось. "}
              {result.why}
            </p>
            {!result.ok && (
              <button
                type="button"
                onClick={() => {
                  input("");
                  flip(!variant);
                  set(null);
                }}
              >
                Попробовать ещё раз
              </button>
            )}
          </>
        )}
      </form>
      <small>
        {mark?.done ? "Тема пройдена. " : ""}
        {mark?.retry
          ? "Реши другой вариант."
          : mark?.due
            ? "Повторение · " + new Date(mark.due).toLocaleDateString("ru-RU")
            : "Реши задачу для зачёта."}{" "}
        Прогресс хранится в этом браузере.
      </small>
    </>
  );
}
