import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { sources } from "./ml-services";
const groups = [
  [
    "Основы",
    "request-lifecycle latency-throughput napkin-math",
    "От клиента до ответа|Время ответа и нагрузка|Расчёт ресурсов",
  ],
  [
    "Масштабирование",
    "vertical-horizontal load-balancing stateless caching cdn",
    "Как наращивать мощность|Распределение запросов|Где хранить состояние|Кэш|Сеть доставки контента",
  ],
  [
    "Хранение",
    "sql-nosql indexes storage-engines replication sharding consistent-hashing unique-ids cap consensus transactions files",
    "Выбор базы|Индексы|Устройство хранилища|Копии данных|Разбиение данных|Распределение ключей|Генерация ID|Теорема CAP|Выбор лидера|Изоляция транзакций|Хранение медиа",
  ],
  [
    "Связь сервисов",
    "apis queues pubsub realtime",
    "Контракты API|Очереди|Подписка на события|Поток обновлений",
  ],
  [
    "Надёжность",
    "redundancy rate-limiting timeouts-retries observability",
    "Переключение при сбое|Лимиты запросов|Стратегия повторов|Наблюдаемость",
  ],
  [
    "Архитектура",
    "microservices service-discovery sagas batch-stream",
    "Границы сервисов|Поиск сервисов|Распределённые операции|Потоки и пакеты",
  ],
  [
    "Безопасность",
    "authentication authorization encryption",
    "Подтверждение личности|Права доступа|Защита данных",
  ],
  ["Выпуск", "testing cicd", "Проверки|Автоматизация поставки"],
  [
    "Проектирование",
    "hld-lld design-url-shortener design-news-feed design-chat",
    "От схемы к деталям|Короткие ссылки|Лента публикаций|Мессенджер",
  ],
].map(([title, slugs, names]) => ({
  title,
  lessons: slugs.split(" ").map((id, i) => ({ id, name: names.split("|")[i] })),
}));
const all = groups.flatMap((g) => g.lessons);
const lessonUrl = (id: string) => sources.systemDesign + "#/" + id + "/1";
function readDesign(key: string) {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return new Set(
      all
        .filter((l) => Array.isArray(ids) && ids.includes(l.id))
        .map((l) => l.id),
    );
  } catch {
    return new Set<string>();
  }
}

export function designSteps(preview: boolean) {
  const done = readDesign("dojo.design.v1" + (preview ? ".preview" : ""));
  return all.map((l) => ({
    title: l.name,
    done: done.has(l.id),
    href: "/learn/system-design",
  }));
}
export default function SystemDesign({ preview }: { preview: boolean }) {
  const key = "dojo.design.v1" + (preview ? ".preview" : "");
  const [saved, setSaved] = useState(true);
  const [done, setDone] = useState(() => readDesign(key));
  const next = all.find((l) => !done.has(l.id));
  const [active, setActive] = useState(() =>
    groups.findIndex((g) => g.lessons.some((l) => l.id === next?.id)),
  );
  function toggle(id: string) {
    const copy = new Set(done);
    if (copy.has(id)) copy.delete(id);
    else copy.add(id);
    setDone(copy);
    try {
      localStorage.setItem(key, JSON.stringify([...copy]));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }
  return (
    <section className="course-list">
      <h2>
        Designed to Scale · {done.size} / {all.length}
      </h2>
      <p>
        Открывай интерактивные схемы в новой вкладке. Отмечай пройденные уроки
        здесь. Отметки хранятся в этом браузере.
      </p>
      {!saved && (
        <p role="alert">
          Не удалось сохранить отметку. Она останется до ухода со страницы.
        </p>
      )}
      <div className="study-links">
        <a
          href={next ? lessonUrl(next.id) : sources.systemDesign}
          target="_blank"
          rel="noopener noreferrer"
        >
          {next ? "Продолжить · " + next.name : "Открыть курс"}{" "}
          <ArrowUpRight size={16} />
        </a>
      </div>
      {groups.map(({ title, lessons }, i) => (
        <div key={title}>
          <button
            type="button"
            className="study-row"
            aria-expanded={active === i}
            onClick={() => setActive(active === i ? -1 : i)}
          >
            <strong>
              {i + 1}. {title}
            </strong>
            <span>
              {lessons.filter((l) => done.has(l.id)).length} / {lessons.length}
              　{active === i ? "−" : "+"}
            </span>
          </button>
          {active === i &&
            lessons.map((l) => (
              <div className="topic-line" key={l.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={done.has(l.id)}
                    aria-label={"Пройдено · " + l.name}
                    onChange={() => toggle(l.id)}
                  />
                </label>
                <a
                  href={lessonUrl(l.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {l.name} <ArrowUpRight size={15} />
                </a>
              </div>
            ))}
        </div>
      ))}
    </section>
  );
}
