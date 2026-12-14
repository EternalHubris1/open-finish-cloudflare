import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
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
  return (
    <div className="learning-sprint-room study">
      <header className="lab-head">
        {!home && (
          <Link className="lab-back" href={url("/algorithms")}>
            ← Practice Lab
          </Link>
        )}
        <h1>
          {game
            ? "Попади в прогноз"
            : ds
              ? "Data Science и ML"
              : browse
                ? "Материалы"
                : sprints
                  ? "Учебные спринты"
                  : "Practice Lab"}
        </h1>
        {home && (
          <Link className="lab-back" href={url("/algorithms/due")}>
            <RotateCcw size={16} />
            Повторение
          </Link>
        )}
      </header>
      {home ? (
        <section className="practice-list">
          {[
            ["/learn/ds", "DS и ML", "Карта навыков и короткая практика"],
            ["/algorithms/path", "Алгоритмы", "Паттерны и задачи на Python"],
            [
              "/algorithms/data",
              "Анализ данных",
              "pandas, NumPy и кейсы Colab",
            ],
            ["/algorithms/math", "Математика", "Задачи из занятий"],
            ["/learn/sprints", "Спринты", "Линейные модели и ML-сервисы"],
          ].map(([route, label, detail]) => (
            <Link className="study-row" key={route} href={url(route)}>
              <strong>{label}</strong>
              <small>{detail}</small>
              <ArrowRight size={16} />
            </Link>
          ))}
          <details>
            <summary>Тренажёры</summary>
            <Link className="study-row" href={url("/learn/predict")}>
              Попади в прогноз <ArrowRight size={16} />
            </Link>
            <Link
              className="study-row"
              href={url(
                "/reflections/sprints/ml-services?step=network&trace=1",
              )}
            >
              Проследи запрос <ArrowRight size={16} />
            </Link>
            <a
              className="study-row"
              href="https://agx.cool/#/gamehub"
              target="_blank"
              rel="noopener noreferrer"
            >
              GameHub · Big-O Warehouse <ArrowUpRight size={16} />
            </a>
          </details>
          <details open={course || undefined}>
            <summary>Курсы и ссылки</summary>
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
        </section>
      ) : game ? (
        <div className="math-sprint">
          <LineGame preview={preview} expanded />
        </div>
      ) : sprints ? (
        <div id="learning-sprints" className="space-y-4">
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
          <section aria-labelledby="study-next">
            <h2 id="study-next">Короткая практика · DS и ML</h2>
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
              <>
                <div className="study-status">
                  <progress
                    aria-label="Самостоятельно по последней попытке"
                    value={done}
                    max={items.length}
                  />
                  <span>
                    Самостоятельно · {done} из {items.length}
                  </span>
                </div>
                {picks.length ? (
                  <div className="study-picks">
                    {picks.map(({ task, reason }, i) => (
                      <Link key={task.id} href={go(task.id)}>
                        <small>
                          0{i + 1}　{reason}
                        </small>
                        <strong>
                          {task.title} <ArrowRight size={16} />
                        </strong>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p>
                    На сегодня повторений нет. Можно выбрать задачу ниже или
                    вернуться к спринту.
                  </p>
                )}
              </>
            )}
            <div className="study-links">
              <Link href={url("/algorithms/due")}>
                <RotateCcw size={15} />
                Все повторения
              </Link>
              {!ds && (
                <Link href={url("/learn/ds")}>
                  Все задачи маршрута <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </section>
          {ds ? (
            <section>
              <h2>Карта навыков</h2>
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
                Скачать задачи и тесты · JSON
              </button>
              <p>
                После двух попыток с помощью или ошибкой в подборке появится
                связанная основа, если она ещё не решена самостоятельно. Отметки
                берём из твоих попыток.
              </p>
              {items.map(({ task, due, independent, attempted, review }) => (
                <Link className="study-row" key={task.id} href={go(task.id)}>
                  <span>
                    {task.title}
                    <small>
                      {task.concept} ·{" "}
                      {task.kind === "adaptation"
                        ? references.find((r) => r.id === task.sourceId)
                            ?.title + " · адаптация"
                        : "EternalDojo"}
                      {task.requires.length
                        ? " · Опора — " +
                          items.find((i) => i.task.id === task.requires[0])
                            ?.task.title
                        : ""}
                    </small>
                  </span>
                  <span>
                    {records.isSuccess &&
                      (due ? (
                        "Повторить"
                      ) : independent ? (
                        <>
                          <CheckCircle2 size={16} />
                          Решено
                        </>
                      ) : attempted ? (
                        "В работе"
                      ) : (
                        "Начать"
                      ))}
                    {review && <small>{review}</small>}
                  </span>
                </Link>
              ))}
              <Link className="study-row" href={url("/algorithms/data")}>
                Открыть все задачи по данным, включая pandas и кейсы Colab{" "}
                <ArrowRight size={18} />
              </Link>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
