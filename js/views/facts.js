import { pageHeader, escapeHtml } from "../core.js";
import { facts } from "../content/facts.js";

export function factsView(root) {
  root.innerHTML = `
    ${pageHeader("Факты", "Каждый факт со ссылкой или пометкой «проверить». Источники проверяются перед публикацией репозитория.")}
    <div class="grid g2">
      ${facts
        .map(
          (f) => `
        <div class="card">
          <h2>${escapeHtml(f.t)}</h2>
          <p>${escapeHtml(f.d)}</p>
          ${f.src ? `<div class="caveat"><b>Источник:</b> ${escapeHtml(f.src)}</div>` : ""}
        </div>`
        )
        .join("")}
    </div>`;
}
