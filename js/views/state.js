import { pageHeader, escapeHtml, fmtDate } from "../core.js";
import { storage } from "../storage.js";
import { states, factors } from "../content/state.js";

const STATE_LIMIT = 200;

function stateById(id) {
  return states.find((s) => s.id === id);
}

export function stateView(root) {
  root.innerHTML = `
    ${pageHeader(
      "Состояние",
      "Отметьте, как сейчас, — если это полезно. Это не диагностика и не шкала: приложение не делает выводов и не оценивает вас."
    )}
    <div class="card">
      <h3>Как сейчас?</h3>
      <div class="state-choices" id="stateChoices" role="group" aria-label="Как сейчас">
        ${states
          .map(
            (s) => `
          <button class="state-choice" type="button" data-state="${s.id}" aria-pressed="false">
            <b>${escapeHtml(s.label)}</b>
            <span>${escapeHtml(s.hint)}</span>
          </button>`
          )
          .join("")}
      </div>

      <p class="note" style="margin:16px 0 6px">Что повлияло — если хочется отметить.</p>
      <div class="chiprow" id="factorChips" role="group" aria-label="Что повлияло">
        ${factors.map((f) => `<button class="chip" type="button" data-factor="${escapeHtml(f)}" aria-pressed="false">${escapeHtml(f)}</button>`).join("")}
      </div>

      <label for="stateNote" class="sr-only">Короткая заметка</label>
      <input type="text" id="stateNote" maxlength="200" placeholder="одна строка, если хочется" style="margin-top:12px">
      <div class="row tight">
        <button class="btn primary" id="stateSave" type="button">Сохранить отметку</button>
      </div>
      <p class="note" id="stateHint">Отметка хранится только на этом устройстве и удаляется здесь же.</p>
      <p class="note crisis-note">Если состояние связано с мыслями о самоповреждении — <a href="#/crisis">срочная помощь</a>.</p>
    </div>

    <h2 class="sec-h" id="stateHistoryHead">Ваши отметки</h2>
    <p class="note" id="stateCount" style="margin-top:-4px"></p>
    <div id="stateList"></div>`;

  let chosenState = "";
  const chosenFactors = new Set();

  root.querySelectorAll("[data-state]").forEach((b) =>
    b.addEventListener("click", () => {
      chosenState = b.dataset.state;
      root.querySelectorAll("[data-state]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    })
  );

  root.querySelectorAll("[data-factor]").forEach((b) =>
    b.addEventListener("click", () => {
      const f = b.dataset.factor;
      if (chosenFactors.has(f)) chosenFactors.delete(f);
      else chosenFactors.add(f);
      b.setAttribute("aria-pressed", String(chosenFactors.has(f)));
    })
  );

  const list = root.querySelector("#stateList");
  const count = root.querySelector("#stateCount");
  const hint = root.querySelector("#stateHint");

  function draw() {
    const items = storage.get("stateLog", []);
    count.textContent = items.length ? `Всего: ${items.length}` : "";
    if (!items.length) {
      list.innerHTML = `<p class="j-empty">Пока нет отметок. Это не обязательно — можно просто закрыть экран.</p>`;
      return;
    }
    list.innerHTML = items
      .map((n) => {
        const s = stateById(n.state);
        return `
      <div class="j-item">
        <div class="j-head">
          <span class="mono">${fmtDate(n.at)}</span>
          <button class="link-btn" type="button" data-del="${n.id}">Удалить</button>
        </div>
        <div class="j-body"><b>${escapeHtml(s ? s.label : "Без названия")}</b>${
          n.factors && n.factors.length ? ` · ${n.factors.map((f) => escapeHtml(f)).join(", ")}` : ""
        }</div>
        ${n.note ? `<div class="note" style="white-space:pre-wrap">${escapeHtml(n.note)}</div>` : ""}
      </div>`;
      })
      .join("");
  }

  root.querySelector("#stateSave").onclick = () => {
    if (!chosenState) {
      hint.textContent = "Сначала выберите, как сейчас, — это одна кнопка.";
      return;
    }
    const note = root.querySelector("#stateNote").value.trim();
    const items = storage.get("stateLog", []);
    items.unshift({
      id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
      at: Date.now(),
      state: chosenState,
      factors: [...chosenFactors],
      note
    });
    const ok = storage.set("stateLog", items.slice(0, STATE_LIMIT));

    chosenState = "";
    chosenFactors.clear();
    root.querySelectorAll("[data-state]").forEach((x) => x.setAttribute("aria-pressed", "false"));
    root.querySelectorAll("[data-factor]").forEach((x) => x.setAttribute("aria-pressed", "false"));
    root.querySelector("#stateNote").value = "";

    hint.textContent = ok
      ? "Отметка сохранена на этом устройстве."
      : "Не удалось сохранить: хранилище браузера заполнено или недоступно.";
    draw();
  };

  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    storage.set(
      "stateLog",
      storage.get("stateLog", []).filter((n) => n.id !== b.dataset.del)
    );
    hint.textContent = "Отметка удалена.";
    draw();
  });

  draw();
}
