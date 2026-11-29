import { pageHeader, escapeHtml, fmtDate } from "../core.js";
import { storage } from "../storage.js";

const LIMIT = 300;

const PROMPTS = [
  "что помогло сегодня",
  "что было слишком громким",
  "что отложить на завтра",
  "одна фраза, которая пригодится"
];

export function journalView(root) {
  root.innerHTML = `
    ${pageHeader("Мои записи", "Свободный текст. Без шкал, счётчиков и напоминаний. Хранится только в этом браузере и удаляется здесь же.")}
    <div class="card">
      <label for="jText" style="display:block;font-weight:650;margin-bottom:8px">Новая запись</label>
      <div class="chiprow" style="margin-bottom:10px">
        ${PROMPTS.map((p) => `<button class="chip" type="button" data-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")}
      </div>
      <textarea id="jText" rows="3" maxlength="4000" placeholder="Что угодно, как есть. Можно три слова."></textarea>
      <div class="row tight">
        <button class="btn primary" id="jAdd" type="button">Добавить</button>
        <button class="btn ghost" id="jClearAll" type="button">Удалить все записи</button>
      </div>
      <p class="note" id="jHint"></p>
      <p class="note crisis-note">Если в записи есть мысли о самоповреждении — это не «перегруз». <a href="#/crisis">Срочная помощь</a>.</p>
    </div>

    <div class="j-tools">
      <label for="jSearch" class="sr-only">Поиск по записям</label>
      <input type="text" id="jSearch" placeholder="Поиск по записям" autocomplete="off">
      <span class="note" id="jCount"></span>
    </div>
    <div id="jList" style="margin-top:12px"></div>`;

  const list = root.querySelector("#jList");
  const hint = root.querySelector("#jHint");
  const count = root.querySelector("#jCount");
  const ta = root.querySelector("#jText");
  const search = root.querySelector("#jSearch");

  function draw() {
    const all = storage.get("journal", []);
    const q = search.value.trim().toLowerCase();
    const items = q ? all.filter((n) => n.t.toLowerCase().includes(q)) : all;

    count.textContent = all.length ? `Записей: ${all.length} из ${LIMIT}` : "";
    if (!items.length) {
      list.innerHTML = q
        ? `<p class="j-empty">По этому запросу ничего нет. Это нормально — записей может и не быть.</p>`
        : `<p class="j-empty">Пока ничего нет — и это нормально: записи не обязательны.</p>`;
      return;
    }
    list.innerHTML = items
      .map(
        (n) => `
      <div class="j-item">
        <div class="j-head">
          <span class="mono">${fmtDate(n.at)}</span>
          <button class="link-btn" type="button" data-del="${n.id}">Удалить</button>
        </div>
        <div class="j-body">${escapeHtml(n.t)}</div>
      </div>`
      )
      .join("");
  }

  root.querySelectorAll("[data-prompt]").forEach((b) =>
    b.addEventListener("click", () => {
      const p = b.dataset.prompt;
      ta.value = ta.value.trim() ? ta.value.trim() + "\n" + p : p;
      ta.focus();
    })
  );

  root.querySelector("#jAdd").onclick = () => {
    const t = ta.value.trim();
    if (!t) {
      hint.textContent = "Пока пусто — ничего не добавлено.";
      return;
    }
    const items = storage.get("journal", []);
    items.unshift({ id: String(Date.now()) + Math.random().toString(36).slice(2, 6), t, at: Date.now() });
    const ok = storage.set("journal", items.slice(0, LIMIT));
    ta.value = "";
    hint.textContent = ok
      ? "Запись сохранена на этом устройстве."
      : "Не удалось сохранить: хранилище браузера заполнено или недоступно.";
    draw();
  };

  root.querySelector("#jClearAll").onclick = () => {
    const items = storage.get("journal", []);
    if (!items.length) {
      hint.textContent = "Записей нет.";
      return;
    }
    if (!confirm("Удалить все записи? Вернуть их будет нельзя.")) return;
    storage.remove("journal");
    hint.textContent = "Все записи удалены.";
    draw();
  };

  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const items = storage.get("journal", []).filter((n) => n.id !== b.dataset.del);
    storage.set("journal", items);
    hint.textContent = "Запись удалена.";
    draw();
  });

  search.addEventListener("input", draw);
  draw();
}
