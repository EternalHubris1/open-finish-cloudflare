const intervals = [1, 3, 7, 14, 30];
export type Review = { level: number; due: number; seed: number };
export function schedule(
  previous: Review | null,
  seed: number,
  clean: boolean,
  now: number,
): Review {
  if (!clean) return { level: 0, seed, due: now };
  if (previous && previous.level > 0 && previous.due > now) return previous;
  const level = Math.min((previous?.level ?? 0) + 1, intervals.length);
  return { level, seed, due: now + intervals[level - 1]! * 86400000 };
}

export function challenge(seed: number) {
  const w = [-2, -1, 1, 2][seed % 4]!;
  const b = (Math.floor(seed / 4) % 7) - 3;
  const x = 2 + (Math.floor(seed / 28) % 3);
  const delta = [-3, -2, -1, 1, 2, 3][Math.floor(seed / 84) % 6]!;
  const prediction = w * x + b;
  const actual = prediction + delta;
  return [
    {
      question: "Каков наклон w прямой через A и B?",
      answer: w,
      hint: "Раздели изменение y на изменение x.",
      solution: "w = (" + (b + w) + " − (" + (b - w) + ")) / (1 − (−1)) = " + w,
    },
    {
      question: "Где прямая пересечёт ось y? Найди b.",
      answer: b,
      hint: "Подставь координаты B в b = y − wx.",
      solution: "b = " + (b + w) + " − (" + w + ") × 1 = " + b,
    },
    {
      question: "Куда попадёт прогноз при x = " + x + "?",
      answer: prediction,
      hint: "Умножь наклон на x и прибавь b.",
      solution: "ŷ = (" + w + ") × " + x + " + (" + b + ") = " + prediction,
    },
    {
      question:
        "Наблюдение y = " + actual + ". Чему равен квадрат ошибки прогноза?",
      answer: delta ** 2,
      hint: "Вычти прогноз из наблюдения и возведи разность в квадрат.",
      solution:
        "(y − ŷ)² = (" + actual + " − (" + prediction + "))² = " + delta ** 2,
    },
  ].map((step) => ({ ...step, w, b, x, actual, prediction }));
}

export function advance(seed: number) {
  // Change slope and intercept on every replay.
  return (seed + 89) % 504;
}
