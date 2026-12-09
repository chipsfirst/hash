import { pageHeader, escapeHtml, settings } from "../core.js";
import { storage } from "../storage.js";
import { scenarios } from "../content/scenarios.js";
import { homeTools, pickHomeTiles } from "../content/home.js";

export function homeView(root) {
  const plan = storage
    .get("plan", [])
    .filter((x) => typeof x === "string" && x.trim())
    .slice(0, 4);
  const planBlock = plan.length
    ? `
    <details class="home-plan">
      <summary>Мой план на перегруз</summary>
      <ul class="ov-plan">${plan.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
      <p class="note"><a href="#/settings">Изменить план</a> · <a href="#/card">Для близкого</a></p>
    </details>`
    : "";

  const journal = storage.get("journal", []);
  const stateLog = storage.get("stateLog", []);
  let hasNotes = false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("tiho:scNote:")) {
        hasNotes = true;
        break;
      }
    }
  } catch {
    hasNotes = false;
  }
  const hasData =
    (Array.isArray(journal) && journal.length > 0) ||
    (Array.isArray(stateLog) && stateLog.length > 0) ||
    hasNotes;
  const day = 24 * 60 * 60 * 1000;
  const lastBackup = Number(storage.get("lastBackup", 0)) || 0;
  const backupSnoozed = Number(storage.get("backupSnoozed", 0)) || 0;
  const showBackup =
    hasData &&
    (!lastBackup || Date.now() - lastBackup > 90 * day) &&
    (!backupSnoozed || Date.now() - backupSnoozed > 30 * day);
  const backupBlock = showBackup
    ? `<div class="backup-note" id="backupNote">
        <span>Записи хранятся только в этом браузере. Скачайте копию, чтобы не потерять их при очистке данных.</span>
        <span class="backup-actions"><a class="btn ghost" href="#/settings">Резервная копия</a><button class="link-btn" type="button" id="backupLater">Позже</button></span>
      </div>`
    : "";

  const last = storage.get("lastScenario", null);
  const lastScenario = last && scenarios.find((s) => s.id === last.id);
  const lastBlock = lastScenario
    ? `<a class="home-last" href="#/scenarios/${lastScenario.id}">
        <span class="home-last-k">Продолжить</span>
        <span class="home-last-t">${escapeHtml(lastScenario.title)}</span>
        <span class="home-last-go">Открыть →</span>
      </a>`
    : "";

  const hidden = Array.isArray(settings.data.hiddenSections) ? settings.data.hiddenSections : [];
  const preferred = pickHomeTiles(settings.data.homeTiles).filter((path) => !hidden.includes(path));
  const fallback = homeTools.map((t) => t.path).filter((path) => !hidden.includes(path));
  const tilePaths = [...preferred, ...fallback].filter((path, i, all) => all.indexOf(path) === i).slice(0, 2);
  const primaryTiles = tilePaths.map((path) => homeTools.find((t) => t.path === path)).filter(Boolean);
  const more = [
    ["focus", "Таймеры"],
    ["journal", "Записи"],
    ["state", "Состояние"],
    ["anxiety", "Тревожность"],
    ["adhd", "СДВГ"],
    ["facts", "Факты"],
    ["glossary", "Словарь"],
    ["library", "Библиотека"],
    ["card", "Для близкого"],
    ["articles", "Статьи"],
    ["help", "Помощь и границы"]
  ].filter(([path]) => !hidden.includes(path));

  root.innerHTML = `
    ${pageHeader("Тихо", "Одно действие за раз. Выйти можно в любой момент.")}
    <button class="hero" type="button" data-open-overload>
      <span><b>Сейчас перегруз</b><span>Одно действие за раз. Остальное подождёт.</span></span>
      <span class="hero-go">Открыть →</span>
    </button>
    <p class="home-crisis"><a href="#/crisis">Если сейчас небезопасно — срочная помощь</a></p>
    ${lastBlock}

    <h2 class="sec-h" style="margin-top:22px">Основное</h2>
    <div class="grid home-primary">
      ${primaryTiles
        .map((t) => `<a class="tile" href="#/${t.path}"><b>${escapeHtml(t.title)}</b><span>${escapeHtml(t.desc)}</span></a>`)
        .join("")}
    </div>
    <p class="note home-tune"><a href="#/settings">Настроить главную</a></p>
    ${planBlock}
    ${backupBlock}
    <details class="home-more">
      <summary>Все инструменты</summary>
      <div class="more-links">
        ${more.map(([path, label]) => `<a href="#/${path}"${["anxiety", "adhd", "facts", "glossary", "library"].includes(path) ? " data-simple-hide" : ""}>${escapeHtml(label)}</a>`).join("")}
        <a href="#/settings">Настройки</a>
      </div>
    </details>`;

  root.querySelector("[data-open-overload]").onclick = () => window.__tiho.openOverload();
  root.querySelector("#backupLater")?.addEventListener("click", () => {
    storage.set("backupSnoozed", Date.now());
    root.querySelector("#backupNote")?.remove();
  });
}
