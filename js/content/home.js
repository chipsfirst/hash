export const homeTools = [
  { path: "scenarios", title: "Сценарии", desc: "Что будет происходить — заранее" },
  { path: "phrases", title: "Фразы", desc: "Готовые слова на ситуацию" },
  { path: "tips", title: "Советы", desc: "Короткие, с оговоркой «когда не подходит»" },
  { path: "practices", title: "Практики", desc: "Спокойные занятия на минуту" },
  { path: "focus", title: "Таймеры", desc: "Обратный отсчёт без серий и очков" },
  { path: "journal", title: "Записи", desc: "Свободным текстом, только у вас" },
  { path: "state", title: "Состояние", desc: "Короткая отметка, как сейчас" },
  { path: "anxiety", title: "Тревожность", desc: "Приёмы, когда тревога уже здесь" },
  { path: "adhd", title: "СДВГ", desc: "Запуск задачи и удержание внимания" },
  { path: "facts", title: "Факты", desc: "Короткие факты со ссылками" },
  { path: "articles", title: "Статьи", desc: "Короткие тексты о сенсорике и маскинге" },
  { path: "glossary", title: "Словарь", desc: "Термины простыми словами" },
  { path: "library", title: "Библиотека", desc: "Статьи и сообщества" },
  { path: "help", title: "Помощь и границы", desc: "Что приложение не делает" },
  { path: "card", title: "Для близкого", desc: "Что мне помогает — коротко" }
];

export const defaultHomeTiles = ["scenarios", "phrases", "tips", "practices"];

export function pickHomeTiles(value) {
  const out = [];
  for (const p of [...(Array.isArray(value) ? value : []), ...defaultHomeTiles]) {
    if (homeTools.some((t) => t.path === p) && !out.includes(p)) out.push(p);
    if (out.length === 4) break;
  }
  return out;
}
