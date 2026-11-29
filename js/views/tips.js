import { pageHeader, escapeHtml, canSpeak, speak, stopSpeaking } from "../core.js";
import { tips } from "../content/tips.js";

const CAT_LABELS = {
  "сенсорика": "Восприятие",
  "общение": "Общение",
  "энергия": "Силы",
  "организация": "Организация",
  "тревога": "Тревога",
  "сдвг": "СДВГ"
};

export function tipsView(root) {
  const cats = ["все", ...new Set(tips.map((t) => t.cat))];
  root.innerHTML = `
    ${pageHeader("Советы", "Каждый совет — необязательное предложение. Если не подходит — это нормально.")}
    <div class="chiprow" role="group" aria-label="Фильтр по теме">
      ${cats
        .map(
          (c) =>
            `<button class="chip" type="button" data-cat="${escapeHtml(c)}" aria-pressed="${c === "все"}">${
              c === "все" ? "Все" : escapeHtml(CAT_LABELS[c] || c)
            }</button>`
        )
        .join("")}
    </div>
    <div class="grid g2" id="tipList" style="margin-top:16px"></div>
    <p class="note" style="margin-top:14px">Незнакомое слово — в <a href="#/glossary">словаре</a>.</p>
    <div class="exitbox"><b>Ничего здесь не обязательно.</b> Если совет не подошёл — это завершённая попытка, а не провал.</div>`;

  const list = root.querySelector("#tipList");
  let cat = "все";
  let current = [];

  function draw() {
    const items = cat === "все" ? tips : tips.filter((t) => t.cat === cat);
    current = items;
    list.innerHTML = items
      .map(
        (t, i) => `
      <div class="card">
        <div class="card-head">
          <h2>${escapeHtml(t.q)}</h2>
          ${canSpeak() ? `<button class="speak-btn" type="button" data-speak="${i}">Слушать</button>` : ""}
        </div>
        <p>${escapeHtml(t.a)}</p>
        <div class="caveat"><b>Когда не подходит:</b> ${escapeHtml(t.c)}</div>
      </div>`
      )
      .join("");
  }

  root.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      stopSpeaking();
      cat = b.dataset.cat;
      root.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    })
  );

  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-speak]");
    if (!b) return;
    const t = current[Number(b.dataset.speak)];
    if (!t) return;
    speak(`${t.q}. ${t.a}. Когда не подходит: ${t.c}`, b);
  });

  draw();

  return () => stopSpeaking();
}
