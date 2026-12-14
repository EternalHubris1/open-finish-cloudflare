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
import { Network, Gamepad2, ChartSpline, Blocks } from "lucide-react";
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
  const home = !course && !game && !browse && !ds && !sprints;
  const records = useQuery({
    ...practiceOptions(preview),
    enabled: home || ds,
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
          {course
            ? "System Design"
            : game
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
          <nav aria-label="Учебные страницы">
            {[
              ["/learn/sprints", "Спринты"],
              ["/learn/ds", "DS и ML"],
              ["/algorithms/due", "Повторение"],
              ["/learn/resources", "Материалы"],
            ].map(([route, label]) => (
              <Link key={route} href={url(route)}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      {home && (
        <>
          <div className="lab-launch">
            <div>
              <Network />
              <div>
                <Link href={url("/learn/system-design")}>System Design</Link>
                <small>Designed to Scale · 40 уроков</small>
              </div>
              <a
                href={sources.systemDesign}
                target="_blank"
                rel="noopener noreferrer"
              >
                Курс <ArrowUpRight size={15} />
              </a>
            </div>
            <div>
              <ChartSpline />
              <div>
                <Link href={url("/learn/predict")}>Попади в прогноз</Link>
                <small>График · 4 шага без подсказок</small>
              </div>
            </div>
            <div>
              <Blocks />
              <div>
                <Link
                  href={url(
                    "/reflections/sprints/ml-services?step=network&trace=1",
                  )}
                >
                  Проследи запрос
                </Link>
                <small>Симулятор · найди сбой в сети</small>
              </div>
            </div>
            <div>
              <Gamepad2 />
              <div>
                <a
                  href="https://agx.cool/#/gamehub"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GameHub <ArrowUpRight size={15} />
                </a>
                <small>Игры · Big-O Warehouse и другие</small>
              </div>
            </div>
          </div>
          <nav className="lab-topics" aria-label="Задачи по темам">
            {[
              ["path", "Алгоритмы"],
              ["data", "Python и данные"],
              ["math", "Математика"],
            ].map(([id, label]) => (
              <Link key={id} href={url("/algorithms/" + id)}>
                {label} <ArrowRight size={14} />
              </Link>
            ))}
          </nav>
        </>
      )}
      {course ? (
        <SystemDesign preview={preview} />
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
