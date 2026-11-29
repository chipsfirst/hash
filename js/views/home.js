import { pageHeader } from "../core.js";

export function homeView(root) {
  root.innerHTML = `
    ${pageHeader("Тихо", "Одно действие за раз. Выйти можно в любой момент.")}
    <button class="hero" type="button" data-open-overload>
      <span><b>Сейчас перегруз</b><span>Одно действие за раз. Остальное подождёт.</span></span>
      <span class="hero-go">Открыть →</span>
    </button>

    <h2 class="sec-h" style="margin-top:22px">Быстрый доступ</h2>
    <div class="grid g3">
      <a class="tile" href="#/scenarios"><b>Сценарии</b><span>Что будет происходить — заранее</span></a>
      <a class="tile" href="#/tips"><b>Советы</b><span>Короткие, с оговоркой «когда не подходит»</span></a>
      <a class="tile" href="#/phrases"><b>Фразы</b><span>Готовые слова на ситуацию</span></a>
      <a class="tile" href="#/anxiety"><b>Тревожность</b><span>Приёмы на момент, когда тревога уже здесь</span></a>
      <a class="tile" href="#/adhd"><b>СДВГ</b><span>Запуск задачи и удержание внимания</span></a>
      <a class="tile" href="#/focus"><b>Таймеры</b><span>Обратный отсчёт без серий и очков</span></a>
      <a class="tile" href="#/practices"><b>Практики</b><span>Спокойные занятия на минуту</span></a>
      <a class="tile" href="#/journal"><b>Записи</b><span>Свободным текстом, только у вас</span></a>
      <a class="tile" href="#/state"><b>Состояние</b><span>Короткая отметка, как сейчас</span></a>
      <a class="tile" href="#/library"><b>Библиотека</b><span>Статьи и блоги со ссылками</span></a>
      <a class="tile" href="#/help"><b>Помощь и границы</b><span>Что приложение не делает</span></a>
    </div>`;

  root.querySelector("[data-open-overload]").onclick = () => window.__tiho.openOverload();
}
