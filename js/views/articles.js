import { pageHeader, escapeHtml, canSpeak, speak, stopSpeaking } from "../core.js";
import { articles, topics } from "../content/articles.js";
import { articleSummaries } from "../content/article-summaries.js";

const RELATED = {
  "Понимание себя": [
    ["state", "Отметить состояние"],
    ["practices", "Практики на минуту"],
    ["phrases", "Фразы на случай"]
  ],
  "Энергия и перегрузка": [
    ["practices", "Практики на минуту"],
    ["focus", "Таймеры"],
    ["crisis", "Срочная помощь"]
  ],
  "Маскинг и узнавание": [
    ["phrases", "Фразы на случай"],
    ["state", "Отметить состояние"],
    ["articles", "Другие статьи"]
  ],
  "Тело и здоровье": [
    ["scenarios/doctor", "Приём у врача"],
    ["state", "Отметить состояние"],
    ["journal", "Записи"]
  ],
  "Общение и близкие": [
    ["scenarios/meeting", "Рабочая встреча"],
    ["phrases", "Фразы на случай"],
    ["card", "Для близкого"]
  ],
  "Функции и время": [
    ["focus", "Таймеры"],
    ["journal", "Записи"],
    ["scenarios/queue", "Ожидание в очереди"]
  ]
};

function shortOf(a) {
  const own = Array.isArray(a.summary) ? a.summary.filter((x) => typeof x === "string" && x.trim()) : [];
  const shared = Array.isArray(articleSummaries[a.id]) ? articleSummaries[a.id] : [];
  return (own.length ? own : shared).slice(0, 3);
}

function readingMinutes(a) {
  const words = [a.title, a.intro, ...a.body].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 170));
}

function card(a) {
  return `
        <article class="card">
          <h2>${escapeHtml(a.title)}</h2>
          <p>${escapeHtml(a.intro)}</p>
          <div class="row tight"><a class="btn ghost" href="#/articles/${a.id}">Читать</a></div>
        </article>`;
}

export function articlesView(root) {
  const groups = topics
    .map((topic) => [topic, articles.filter((a) => a.topic === topic)])
    .filter(([, list]) => list.length);

  root.innerHTML = `
    ${pageHeader("Статьи", "Короткие тексты о сенсорике, маскинге, шатдауне и общении. Это не диагностика и не замена специалисту.")}
    ${groups
      .map(
        ([topic, list]) => `
      <h2 class="sec-h">${escapeHtml(topic)}</h2>
      <div class="grid g2">${list.map(card).join("")}
      </div>`
      )
      .join("")}`;
}

export function articleView(root, [id]) {
  const a = articles.find((x) => x.id === id);
  if (!a) {
    location.replace("#/articles");
    return;
  }

  const short = shortOf(a);
  const related = RELATED[a.topic] || [];
  const canListen = canSpeak();

  root.innerHTML = `
    <div class="article-page">
    ${pageHeader(a.title, escapeHtml(a.intro), "articles")}
    <div class="article-tools">
      ${canListen ? '<button class="btn" id="artSpeak" type="button">Слушать статью</button>' : ""}
      <span class="note">≈ ${readingMinutes(a)} мин чтения</span>
    </div>
    ${
      short.length
        ? `<div class="article-short">
            <h2 class="article-short-h"><span>Коротко</span><span class="note">без подробностей</span></h2>
            <ul>${short.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
          </div>`
        : ""
    }
    <article class="card article-body">
      <p class="note article-topic">${escapeHtml(a.topic)}</p>
      ${a.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      <p class="note article-boundary">Это образовательный текст, не диагностика и не замена специалисту.</p>
      ${
        a.sources && a.sources.length
          ? `<div class="article-src"><b>Источники</b>
              <p class="note">Ссылки ведут на первоисточники. Текст — пересказ, а не медицинская рекомендация.</p>
              <ul>${a.sources
                .map(
                  (s) =>
                    `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a></li>`
                )
                .join("")}</ul></div>`
          : ""
      }
      ${
        related.length
          ? `<div class="article-related"><b>Может пригодиться</b>
              <div class="row tight">${related
                .map(([path, label]) => `<a class="btn" href="#/${path}">${escapeHtml(label)}</a>`)
                .join("")}</div>
            </div>`
          : ""
      }
    </article>
    </div>`;

  const speakBtn = root.querySelector("#artSpeak");
  if (speakBtn) {
    speakBtn.onclick = () => {
      const text = [
        a.title + ".",
        a.intro,
        short.length ? "Коротко." : "",
        ...short,
        "Подробнее.",
        ...a.body,
        "Это образовательный текст, не диагностика и не замена специалисту."
      ]
        .filter(Boolean)
        .join(" ");
      speak(text, speakBtn);
    };
  }

  return () => stopSpeaking();
}
