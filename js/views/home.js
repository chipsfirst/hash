import { pageHeader, escapeHtml } from "../core.js";
import { storage } from "../storage.js";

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
      <p class="note"><a href="#/settings">Изменить план</a></p>
    </details>`
    : "";

  root.innerHTML = `
    ${pageHeader("Тихо", "Одно действие за раз. Выйти можно в любой момент.")}
    <button class="hero" type="button" data-open-overload>
      <span><b>Сейчас перегруз</b><span>Одно действие за раз. Остальное подождёт.</span></span>
      <span class="hero-go">Открыть →</span>
    </button>
    <p class="home-crisis"><a href="#/crisis">Если сейчас небезопасно — срочная помощь</a></p>

    <h2 class="sec-h" style="margin-top:22px">Основное</h2>
    <div class="grid home-primary">
      <a class="tile" href="#/scenarios"><b>Сценарии</b><span>Что будет происходить — заранее</span></a>
      <a class="tile" href="#/phrases"><b>Фразы</b><span>Готовые слова на ситуацию</span></a>
      <a class="tile" href="#/tips"><b>Советы</b><span>Короткие, с оговоркой «когда не подходит»</span></a>
      <a class="tile" href="#/practices"><b>Практики</b><span>Спокойные занятия на минуту</span></a>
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
        <a href="#/help">Помощь и границы</a>
        <a href="#/settings">Настройки</a>
      </div>
    </details>`;

  root.querySelector("[data-open-overload]").onclick = () => window.__tiho.openOverload();
}
