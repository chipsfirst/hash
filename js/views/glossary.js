import { pageHeader, escapeHtml } from "../core.js";
import { glossary } from "../content/glossary.js";

export function glossaryView(root) {
  root.innerHTML = `
    ${pageHeader(
      "Словарь",
      "Короткие пояснения к словам, которые встречаются в приложении и в разговорах о РАС и СДВГ. Это не диагностика и не замена консультации специалиста."
    )}
    <div class="chiprow" role="navigation" aria-label="Термины">
      ${glossary
        .map(
          (g, i) =>
            `<button class="chip" type="button" data-term="${i}">${escapeHtml(g.term)}</button>`
        )
        .join("")}
    </div>
    <div class="grid g2" style="margin-top:16px">
      ${glossary
        .map(
          (g, i) => `
        <div class="card" id="term-${i}">
          <h2>${escapeHtml(g.term)}</h2>
          <p class="note" style="margin:-2px 0 8px">${escapeHtml(g.full)}</p>
          <p>${escapeHtml(g.def)}</p>
          <div class="caveat"><b>Почему это важно:</b> ${escapeHtml(g.why)}</div>
        </div>`
        )
        .join("")}
    </div>
    <p class="note" style="margin-top:16px">Если термин здесь описан неточно или звучит обидно — это повод исправить текст, а не привыкать к формулировке.</p>`;

  root.querySelectorAll("[data-term]").forEach((b) =>
    b.addEventListener("click", () => {
      const el = root.querySelector("#term-" + b.dataset.term);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    })
  );
}
