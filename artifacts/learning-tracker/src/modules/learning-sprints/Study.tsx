import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Download,
  BrainCircuit,
  Braces,
  Table2,
  Sigma,
  CalendarRange,
  ChevronRight,
  BookOpen,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { LinearModelsSprintCard } from "./LinearModelsSprint";
import { MlServicesSprintCard } from "./MlServicesSprint";
import {
  planSession,
  references,
  portableBank,
} from "../algorithm-trainer/ds-practice";
import { practiceOptions } from "../algorithm-trainer/practice-query";
import SystemDesign from "./SystemDesign";
import { LineGame } from "./LineGame";
import { sources } from "./ml-services";

import { Now, ProbabilityCard, ProbabilitySprint } from "./LearningPath";
import "./study.css";
import "./lab.css";

const resources = [
  [
    "Нарешка · математика ML",
    "Задачи на скалярное произведение и косинусную близость",
    "https://nareshka.ru/learning?tab=practice&search=косинус",
  ],
  [
    "Нарешка · теория ML",
    "Модели, метрики, валидация",
    "https://nareshka.ru/fire/hub/ml-theory",
  ],
  [
    "Нарешка · курсы",
    "Каталог курсов для выбора направления DS и ML",
    "https://nareshka.ru/hub",
  ],
  [
    "Designed to Scale",
    "Архитектура сервисов в пошаговых схемах",
    "https://designed-to-scale.vercel.app/",
  ],
  ["GameHub", "Интерактивная практика по выбору", "https://agx.cool/#/gamehub"],
  [
    "Game-Anything",
    "Исходный код и инструменты для учебных игр",
    "https://github.com/HKUDS/Game-Anything",
  ],
  ["Juice-1", "Галерея и генератор интерфейсов", "https://tryjuice.ai/"],
  [
    "Anthropic · Unhobbling agent harnesses",
    "Как оценивать инструкции и инструменты агентов",
    "https://claude.dev/blog/unhobbling-agent-harnesses/",
  ],
];
export default function Study() {
  const [path] = useLocation();
  const preview =
    import.meta.env.DEV && new URLSearchParams(useSearch()).has("preview");
  const browse = path === "/learn/resources",
    ds = path === "/learn/ds";
  const course = path === "/learn/system-design";
  const game = path === "/learn/predict";
  const sprints =
    path === "/learn/sprints" || path === "/reflections" || path === "/learn";
  const home = !game && !browse && !ds && !sprints;
  const records = useQuery({
    ...practiceOptions(preview),
    enabled: ds,
  });
  const { items, picks, done } = planSession(records.data ?? []);
  const url = (route: string) =>
    route + (preview ? (route.includes("?") ? "&preview" : "?preview") : "");
  const go = (id: string) => url("/algorithms/data?task=" + id);
  if (path === "/learn/probability")
    return <ProbabilitySprint preview={preview} />;
  const pipeline = items.filter(({ task }) =>
    task.id.startsWith("dojo-ds-pipe-"),
  );
  const groups = [
    ["Векторы и поиск", ["dot", "cos", "rank", "hit"]],
    ["Регрессия и обучение", ["predict", "mse", "fit", "step", "validate"]],
    ["Классификация", ["metric", "threshold", "abstain"]],
    ["Анализ сегментов", ["segments", "slice"]],
  ] as const;
  const row = (
    { task, due, independent, attempted, review }: (typeof items)[number],
    index: number,
  ) => {
    const source = references.find((r) => r.id === task.sourceId);
    const base = items
      .filter((i) => task.requires.includes(i.task.id))
      .map((i) => i.task.title);
    return (
      <Link key={task.id} className="skill-task" href={go(task.id)}>
        <span className="skill-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span>
          {task.title}
          <small>
            {[
              task.concept,
              source && "Адаптация · " + source.title,
              base.length ? "После «" + base.join("», «") + "»" : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        </span>
        <span className="skill-state">
          {records.isSuccess &&
            (due ? (
              "Повторить"
            ) : independent ? (
              <CheckCircle2 aria-label="Решено" size={16} />
            ) : attempted ? (
              "В работе"
            ) : null)}
          {review && <time dateTime={review}>{review}</time>}
        </span>
        <ChevronRight size={16} />
      </Link>
    );
  };
  return (
    <div
      className={
        "learning-sprint-room study" +
        (home ? " practice-home" : ds ? " ds-room" : "")
      }
    >
      <header className="lab-head">
        {!home && (
          <Link className="lab-back" href={url("/algorithms")}>
            ← Практика
          </Link>
        )}
        <h1>
          {game
            ? "Прогноз по двум точкам"
            : ds
              ? "DS и ML"
              : browse
                ? "Материалы"
                : sprints
                  ? "Учебные спринты"
                  : "Практика"}
        </h1>
        {home && (
          <Link
            className="lab-back review-action"
            href={url("/algorithms/due")}
          >
            <RotateCcw size={16} />
            Повторение
          </Link>
        )}
      </header>
      {(home || sprints) && <Now preview={preview} compact={home && !course} />}
      {home ? (
        <div className="practice-list">
          <section className="lab-subjects" aria-label="Направления">
            {(
              [
                [
                  "/learn/ds",
                  "DS и ML",
                  "Пайплайны, модели и метрики",
                  Download,
                  BrainCircuit,
                ],
                ["/algorithms/path", "Алгоритмы", "Задачи на Python", Braces],
                [
                  "/algorithms/data",
                  "Анализ данных",
                  "pandas, NumPy и Colab",
                  Table2,
                ],
                [
                  "/algorithms/math",
                  "Математика",
                  "Вычисления и самопроверка",
                  Sigma,
                ],
                [
                  "/learn/sprints",
                  "Спринты",
                  "Вероятность, модели и ML-сервисы",
                  CalendarRange,
                ],
              ] as const
            ).map(([route, label, detail, Icon]) => (
              <Link key={route} href={url(route)} className="lab-subject">
                <Icon aria-hidden="true" size={21} />
                <span>
                  <strong>{label}</strong>
                  <small>{detail}</small>
                </span>
                <ChevronRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </section>
          <section className="lab-exercises" aria-label="Тренажёры">
            <Link className="lab-exercise" href={url("/learn/predict")}>
              <span className="exercise-meta">Регрессия · 4 шага</span>
              <strong>Прогноз по двум точкам</strong>
              <span>
                Найди уравнение прямой, предскажи значение и вычисли квадрат
                ошибки.
              </span>
              <span className="exercise-action">
                Решить пример <ArrowRight size={16} />
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 106 86"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  d="M8 5V78H100 M8 54H99 M8 30H99 M38 6V78 M68 6V78 M98 6V78"
                  opacity=".22"
                />
                <path d="M8 73 70 30" />
                <path d="M70 30 98 11V78" strokeDasharray="4 4" />
                <circle cx="25" cy="61" r="4" fill="currentColor" />
                <circle cx="67" cy="32" r="4" fill="currentColor" />
                <circle cx="98" cy="11" r="5" />
              </svg>
            </Link>
            <Link
              className="lab-exercise"
              href={url(
                "/reflections/sprints/ml-services?step=network&trace=1",
              )}
            >
              <span className="exercise-meta">ML-сервисы · 3 сбоя</span>
              <strong>Почему API не отвечает?</strong>
              <span>
                Пройди путь запроса и определи, где ошибка — в имени сервиса,
                порте или данных.
              </span>
              <span className="exercise-action">
                Найти сбой <ArrowRight size={16} />
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 106 86"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  d="M12 43H35Q43 43 43 35V23Q43 15 51 15H94 M35 43Q43 43 43 51V63Q43 71 51 71H94"
                  opacity=".6"
                  strokeDasharray="4 3"
                />
                <rect
                  x="3"
                  y="34"
                  width="18"
                  height="18"
                  rx="5"
                  fill="#28232a"
                />
                <circle cx="43" cy="43" r="4" fill="currentColor" />
                <circle cx="91" cy="15" r="11" fill="#28232a" />
                <path d="M86 10l10 10M96 10 86 20" />
                <rect
                  x="80"
                  y="62"
                  width="22"
                  height="18"
                  rx="4"
                  fill="#28232a"
                />
                <path d="M85 71h12" />
              </svg>
            </Link>
          </section>
          <details open={course || undefined}>
            <summary>
              <BookOpen size={17} aria-hidden="true" />
              Курсы и ссылки
              <ChevronRight size={16} aria-hidden="true" />
            </summary>
            <a
              className="study-row"
              href={sources.systemDesign}
              target="_blank"
              rel="noopener noreferrer"
            >
              System Design · Designed to Scale <ArrowUpRight size={16} />
            </a>
            <details open={course || undefined}>
              <summary>Мои отметки по System Design</summary>
              <SystemDesign preview={preview} />
            </details>
            <a
              className="study-row"
              href="https://nareshka.ru/roadmaps/ml"
              target="_blank"
              rel="noopener noreferrer"
            >
              Нарешка · карта ML <ArrowUpRight size={16} />
            </a>
            <a
              className="study-row"
              href="https://nareshka.ru/math-roadmap"
              target="_blank"
              rel="noopener noreferrer"
            >
              Нарешка · математика ML <ArrowUpRight size={16} />
            </a>
            <Link className="study-row" href={url("/learn/resources")}>
              Другие материалы <ArrowRight size={16} />
            </Link>
          </details>
        </div>
      ) : game ? (
        <div className="math-sprint">
          <LineGame preview={preview} expanded />
        </div>
      ) : sprints ? (
        <div id="learning-sprints" className="space-y-4">
          <ProbabilityCard preview={preview} />
          <LinearModelsSprintCard />
          <MlServicesSprintCard preview={preview} />
        </div>
      ) : browse ? (
        <section>
          {resources.map(([label, detail, url]) => (
            <a
              className="study-row"
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                {label}
                <small>{detail}</small>
              </span>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </section>
      ) : (
        <>
          <section className="ds-route">
            <div className="ds-title">
              <h2>Пайплайн прогноза доставки</h2>
              {records.isSuccess && (
                <span>
                  {pipeline.filter((i) => i.independent).length} из{" "}
                  {pipeline.length}
                </span>
              )}
            </div>
            <p>
              От сырых заказов до выкладки модели. Шесть задач на Python с
              автопроверкой.
            </p>
            <div className="pipeline-steps">{pipeline.map(row)}</div>
          </section>
          <section className="ds-library">
            <div className="ds-title">
              <h2>Карта навыков</h2>
              <Link className="lab-back" href={url("/algorithms/due")}>
                <RotateCcw size={15} />
                Повторение
              </Link>
            </div>
            {records.isPending ? (
              <p role="status">Загружаем попытки…</p>
            ) : records.isError ? (
              <p role="alert">
                История недоступна.{" "}
                <button onClick={() => records.refetch()}>
                  Повторить запрос
                </button>
              </p>
            ) : (
              <div className="study-status">
                <progress
                  aria-label="Решено самостоятельно"
                  value={done}
                  max={items.length}
                />
                Самостоятельно · {done} из {items.length} с учётом пайплайна
              </div>
            )}
            {records.isSuccess && picks.length > 0 && (
              <details>
                <summary>Подборка на сегодня</summary>
                {picks.map(({ task, reason }) => (
                  <Link className="study-row" key={task.id} href={go(task.id)}>
                    {task.title}
                    <span>{reason}</span>
                  </Link>
                ))}
                <p>
                  После двух попыток с ошибкой или подсказкой в подборке
                  появится базовая задача, если она ещё не решена
                  самостоятельно.
                </p>
              </details>
            )}
            {groups.map(([name, ids]) => {
              const tasks = items.filter((i) =>
                ids.some((id) => i.task.id === "dojo-ds-" + id),
              );
              return (
                <details key={name}>
                  <summary>
                    {name}
                    <span>
                      {records.isSuccess
                        ? tasks.filter((i) => i.independent).length + " / "
                        : ""}
                      {tasks.length}
                    </span>
                  </summary>
                  {tasks.map(row)}
                </details>
              );
            })}
            <div className="study-links">
              <Link href={url("/algorithms/data")}>
                Все задачи по данным <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = URL.createObjectURL(
                    new Blob([JSON.stringify(portableBank, null, 2)], {
                      type: "application/json",
                    }),
                  );
                  link.download = "eternal-dojo-ds-v1.json";
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                }}
              >
                <Download size={15} /> Скачать задачи и тесты · JSON
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
