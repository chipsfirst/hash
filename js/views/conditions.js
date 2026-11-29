import { pageHeader, escapeHtml } from "../core.js";
import { tips } from "../content/tips.js";

function group(groupName, intro, extra) {
  const items = tips.filter((t) => t.group === groupName);
  return `
    ${pageHeader(groupName, intro)}
    ${extra}
    <div class="grid g2">
      ${items
        .map(
          (t) => `
        <div class="card">
          <h2>${escapeHtml(t.q)}</h2>
          <p>${escapeHtml(t.a)}</p>
          <div class="caveat"><b>Когда не подходит:</b> ${escapeHtml(t.c)}</div>
        </div>`
        )
        .join("")}
    </div>
    <p class="note" style="margin-top:16px">Это не медицинские рекомендации и не замена консультации специалиста. Если состояние длится неделями или мешает жить — это повод обратиться к врачу, а не тренировать себя.</p>`;
}

const anxietyExtra = `
  <div class="card">
    <h3>Инструмент на этот случай</h3>
    <p>Если сейчас остро — откройте «Сейчас перегруз»: один шаг, тихий экран. Это не лечение паники, а способ пережить минуту.</p>
    <div class="row tight">
      <button class="btn" type="button" data-open-overload>Сейчас перегруз</button>
      <a class="btn ghost" href="#/library">Материалы о тревоге</a>
    </div>
  </div>
  <div class="card">
    <h3>Когда выход помогает, а когда — нет</h3>
    <p>Выйти из шумного места — способ снизить сенсорную нагрузку. Но если из-за тревоги вы избегаете всё большего числа мест и разговоров, это может закреплять страх; тогда стоит обсудить это со специалистом.</p>
  </div>`;

const adhdExtra = `
  <div class="card">
    <h3>Таймер на одну задачу</h3>
    <p>Если не получается начать — поставьте 10 минут и разрешите себе остановиться в конце. Остановка после таймера входит в замысел, а не считается провалом.</p>
    <div class="row tight">
      <a class="btn" href="#/focus/10">Таймер на 10 минут</a>
      <a class="btn ghost" href="#/library">Материалы о СДВГ</a>
    </div>
  </div>`;

export function anxietyView(root) {
  root.innerHTML = group(
    "Тревожность",
    "Приёмы на момент, когда тревога уже здесь. Не лечение — снижение нагрузки сейчас.",
    anxietyExtra
  );
  root.querySelector("[data-open-overload]")?.addEventListener("click", () => window.__tiho.openOverload());
}

export function adhdView(root) {
  root.innerHTML = group(
    "СДВГ",
    "Приёмы на запуск и удержание задачи. Они не заменяют диагноз и поддержку специалиста.",
    adhdExtra
  );
}
