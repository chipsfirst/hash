import { pageHeader, escapeHtml } from "../core.js";
import { facts } from "../content/facts.js";

export function factsView(root) {
  root.innerHTML = `
    ${pageHeader("Факты", "Каждый факт со ссылкой на источник. Ссылки проверены 29.11.2026.")}
    <div class="grid g2">
      ${facts
        .map(
          (f) => `
        <div class="card">
          <h2>${escapeHtml(f.t)}</h2>
          <p>${escapeHtml(f.d)}</p>
          ${f.src ? `<div class="caveat"><b>Источник:</b> <a href="${escapeHtml(f.src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.src.label)}</a></div>` : ""}
        </div>`
        )
        .join("")}
    </div>`;
}
