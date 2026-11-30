import { pageHeader, escapeHtml } from "../core.js";
import { articles, topics } from "../content/articles.js";

function card(a) {
  return `
        <article class="card">
          <h2>${escapeHtml(a.title)}</h2>
          <p>${escapeHtml(a.intro)}</p>
          <div class="row tight"><a class="btn ghost" href="#/articles/${a.id}">Читать</a></div>
        </article>
    </div>`;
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
  root.innerHTML = `
    <div class="article-page">
    ${pageHeader(a.title, escapeHtml(a.intro), "articles")}
    <article class="card article-body">
      <p class="note article-topic">${escapeHtml(a.topic)}</p>
      ${a.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      <p class="note article-boundary">Это образовательный текст, не диагностика и не замена специалисту.</p>
      ${
        a.sources && a.sources.length
          ? `<div class="article-src"><b>Источники</b><ul>${a.sources
              .map(
                (s) =>
                  `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a></li>`
              )
              .join("")}</ul></div>`
          : ""
      }
    </article>
    </div>`;
}
