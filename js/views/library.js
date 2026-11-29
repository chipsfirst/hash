import { pageHeader, escapeHtml } from "../core.js";
import { library } from "../content/library.js";

export function libraryView(root) {
  root.innerHTML = `
    ${pageHeader(
      "Библиотека",
      "Статьи, гайды и сообщества. Ссылки ведут на сторонние сайты и открываются в новой вкладке. Внешние сайты не принадлежат приложению и не проверяются автоматически — читайте с критикой."
    )}
    ${library
      .map(
        (sec) => `
      <h2 class="sec-h">${escapeHtml(sec.sec)}</h2>
      <div class="card">
        ${sec.items
          .map(
            (i) => `
          <div class="link-item">
            <span class="t">${escapeHtml(i.t)}</span>
            <span class="kind">→</span>
            <span class="d">${escapeHtml(i.d)}<br><a href="${escapeHtml(i.u)}" target="_blank" rel="noopener noreferrer">${escapeHtml(i.u)}</a></span>
          </div>`
          )
          .join("")}
      </div>`
      )
      .join("")}
    <p class="note" style="margin-top:16px">Если ссылка не открывается — это не ошибка пользователя. Адреса перепроверяются перед каждым релизом; дата последней проверки: 29.11.2026.</p>`;
}
