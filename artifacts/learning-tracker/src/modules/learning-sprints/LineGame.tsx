import { useState } from "react";
import { challenge, advance, schedule } from "./line-game";

const key = "dojo.linear.v1";
// Stored locally for this browser.
function read() {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      Number.isInteger(value?.level) &&
      value.level >= 0 &&
      value.level <= 5 &&
      Number.isFinite(value.due) &&
      Number.isInteger(value.seed) &&
      value.seed >= 0 &&
      value.seed < 504
    )
      return value as { level: number; due: number; seed: number };
  } catch {
    /* storage unavailable */
  }
  return null;
}

export function LineGame({ preview, expanded=false }: { preview: boolean; expanded?:boolean }) {
  const [record, setRecord] = useState(() => (preview ? null : read()));
  const [seed, setSeed] = useState(() =>
    record ? advance(record.seed) : Math.floor(Math.random() * 504),
  );
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<"correct" | "miss" | "help" | null>(
    null,
  );
  const [repair, setRepair] = useState(false);
  const [failed, setFailed] = useState(false);
  const steps = challenge(seed);
  const { w, b, x, actual, prediction, question, solution } = steps[index]!;
  const done = !repair && result === "correct" && index === 3;
  const showLine = index >= 3 || (index === 2 && !!result);
  const due = record && record.due <= Date.now();
  function check() {
    const outcome =
      Number(answer) !== steps[index]!.answer
        ? "miss"
        : hint
          ? "help"
          : "correct";
    setResult(outcome);
    if (repair || preview || (outcome === "correct" && index !== 3)) return;
    const next = schedule(record, seed, outcome === "correct", Date.now());
    if (next === record) return;
    setRecord(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  function next() {
    if (repair) {
      setSeed(advance(seed));
      if (result === "correct") {
        setRepair(false);
        setIndex(0);
      }
    } else if (result === "correct" && !done) setIndex(index + 1);
    else if (!done) {
      setRepair(true);
      setSeed(advance(seed));
    } else {
      setSeed(advance(seed));
      setIndex(0);
    }
    setAnswer("");
    setHint(false);
    setResult(null);
  }
  const X = (n: number) => 70 + 40 * n;
  const Y = (n: number) => 106 - 6 * n;
  return (
    <details className="line-game" open={expanded||undefined}>
      <summary>
        {expanded?"Линейная регрессия":"Тренажёр · Прогноз по двум точкам"} {due && "· пора повторить"}
      </summary>
      <p>Прямая проходит через A и B. Найди наклон и смещение, затем рассчитай прогноз для x на пунктирной линии. На последнем шаге сравни его с наблюдением.</p>
      <div className="line-grid">
        <div>
          <svg
            viewBox="0 0 270 212"
            role="img"
            aria-label="Две точки и линия прогноза. Координаты приведены под графиком."
          >
            <path d="M10 106H260 M70 8V202" stroke="#71839a" />
            <text x="252" y="100" fill="currentColor">
              x
            </text>
            <text x="78" y="18" fill="currentColor">
              y
            </text>
            <path
              d={`M${X(x)} 12V200`}
              stroke="#ffc268"
              strokeDasharray="3 5"
            />
            {showLine && (
              <line
                x1={X(-1)}
                y1={Y(b - w)}
                x2={X(x)}
                y2={Y(prediction)}
                stroke="#8be1d4"
                strokeWidth="2"
              />
            )}
            {[-1, 1].map((n) => (
              <g key={n}>
                <circle cx={X(n)} cy={Y(b + n * w)} r="4" fill="#8be1d4" />
                <text x={X(n) - 5} y={Y(b + n * w) - 10} fill="currentColor">
                  {n === 1 ? "B" : "A"}
                </text>
              </g>
            ))}
            {showLine && (
              <circle cx={X(x)} cy={Y(prediction)} r="4" fill="#8be1d4" />
            )}
            {index === 3 && (
              <g stroke="#ffc268">
                <line
                  x1={X(x)}
                  x2={X(x)}
                  y1={Y(actual)}
                  y2={Y(prediction)}
                  strokeWidth="2"
                />
                <circle cx={X(x)} cy={Y(actual)} r="3" fill="#ffc268" />
              </g>
            )}
          </svg>
          <p>
            A (−1, {b - w}) · B (1, {b + w}) · цель x = {x}
          </p>
        </div>
        <div>
          <strong>
            {repair ? "Разбор · закрепи шаг " : "Шаг "}
            {index + 1} из 4 · ŷ = wx + b
          </strong>
          {steps.slice(0, index).map((step) => (
            <p key={step.question}>{step.solution}</p>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (result) next();
              else if (answer.trim()) check();
            }}
          >
            <label>
              {question}
              <input
                placeholder="Введи число"
                type="number"
                step="any"
                required
                readOnly={!!result}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </label>
            <div role="status">
              {hint && <p>{steps[index]!.hint}</p>}
              {result && (
                <p>
                  {result === "miss"
                    ? "Ошибка. " + steps[index]!.hint
                    : result === "help"
                      ? "Верно с подсказкой."
                      : "Верно."}{" "}
                  {solution}
                </p>
              )}
              {result && result !== "correct" && (
                <p>
                  Закрепи этот шаг на новых числах. Затем реши все четыре шага
                  без помощи.
                </p>
              )}
              {done && <strong>Все четыре шага решены самостоятельно.</strong>}
            </div>
            {repair && result === "correct" && (
              <p>Шаг закреплён. Теперь попробуй целиком.</p>
            )}
            <button type="submit">
              {!result
                ? "Проверить"
                : result !== "correct"
                  ? "Закрепить шаг"
                  : !repair && !done
                    ? "Дальше"
                    : "Новый вариант"}
            </button>
            {!result && !hint && (
              <button type="button" onClick={() => setHint(true)}>
                Подсказка
              </button>
            )}
          </form>
          <p>
            {preview || failed
              ? "Результат только до закрытия тренажёра."
              : "Прогресс в этом браузере."}{" "}
            {record &&
              record.level > 0 &&
              "Повторение " +
                new Date(record.due).toLocaleDateString("ru-RU") +
                ". "}
            Зачёт занятия не меняется.
          </p>
        </div>
      </div>
    </details>
  );
}
