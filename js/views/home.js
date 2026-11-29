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

  const last = storage.get("lastScenario", null);
  const lastScenario = last && scenarios.find((s) => s.id === last.id);
  const lastBlock = lastScenario
    ? `<a class="home-last" href="#/scenarios/${lastScenario.id}">
        <span class="home-last-k">Продолжить</span>
        <span class="home-last-t">${escapeHtml(lastScenario.title)}</span>
        <span class="home-last-go">Открыть →</span>
      </a>`
    : "";

  const primaryTiles = pickHomeTiles(settings.data.homeTiles)
    .map((path) => homeTools.find((t) => t.path === path));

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
    ${planBlock}
    <details class="home-more">
      <summary>Все инструменты</summary>
      <div class="more-links">
        <a href="#/focus">Таймеры</a>
        <a href="#/journal">Записи</a>
        <a href="#/state">Состояние</a>
        <a href="#/anxiety" data-simple-hide>Тревожность</a>
        <a href="#/adhd" data-simple-hide>СДВГ</a>
        <a href="#/facts" data-simple-hide>Факты</a>
        <a href="#/glossary" data-simple-hide>Словарь</a>
        <a href="#/library" data-simple-hide>Библиотека</a>
        <a href="#/card">Для близкого</a>
        <a href="#/articles">Статьи</a>
        <a href="#/help">Помощь и границы</a>
        <a href="#/settings">Настройки</a>
      </div>
    </details>`;

  root.querySelector("[data-open-overload]").onclick = () => window.__tiho.openOverload();
}
