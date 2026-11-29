import { pageHeader, fmtClock, settings } from "../core.js";

const PRESETS = [5, 10, 15, 25, 45];

export function focusView(root, params) {
  const startMin = Number(params?.[0]);
  const saved = Number(settings.data.lastTimer);
  const initial = Number.isFinite(startMin) && startMin > 0 ? startMin : Number.isFinite(saved) && saved > 0 ? saved : 25;

  let total = initial * 60;
  let left = total;
  let running = false;
  let timer = null;
  let endAt = 0;

  root.innerHTML = `
    ${pageHeader("Таймеры", "Обратный отсчёт для одной задачи. Остановиться можно в любой момент — это не провал.")}

    <div class="timer-shell">
      <div class="timer-card">
        <div class="timer-big mono" id="clock">${fmtClock(left)}</div>
        <div class="timer-cap" id="cap">Готово к запуску</div>
        <div class="ring" id="ring" aria-hidden="true"></div>
        <div class="row" style="justify-content:center">
          <button class="btn primary" id="start" type="button">Запустить</button>
          <button class="btn" id="pause" type="button" disabled>Пауза</button>
          <button class="btn ghost" id="reset" type="button">Сброс</button>
        </div>
        <div class="presets" role="group" aria-label="Длительность">
          ${PRESETS.map((m) => `<button class="chip" type="button" data-min="${m}" aria-pressed="${m === initial}">${m} мин</button>`).join("")}
        </div>
        <p class="note" style="margin-top:14px">Конец таймера — это возможность остановиться, а не требование продолжать. Звук выключен.</p>
      </div>

      <div>
        <div class="card">
          <h3>Как это устроено</h3>
          <p class="note">Таймер не считает «серии» и ничего не начисляет. Он нужен, чтобы у задачи был видимый конец. Отсчёт идёт по часам, поэтому не сбивается в фоновой вкладке.</p>
        </div>
        <div class="card" style="margin-top:12px">
          <h3>Быстрое дыхание</h3>
          <p class="note">Если не хочется начинать сразу — одна минута на выдох.</p>
          <div class="row tight"><a class="btn ghost" href="#/practices">Открыть практику</a></div>
        </div>
      </div>
    </div>`;

  const clock = root.querySelector("#clock");
  const cap = root.querySelector("#cap");
  const ring = root.querySelector("#ring");
  const startBtn = root.querySelector("#start");
  const pauseBtn = root.querySelector("#pause");
  const resetBtn = root.querySelector("#reset");

  function paint() {
    clock.textContent = fmtClock(left);
    const p = total ? ((total - left) / total) * 100 : 0;
    ring.style.setProperty("--p", String(Math.min(100, Math.max(0, p))));
    document.title = (running ? fmtClock(left) + " · " : "") + "Таймер — Тихо";
  }

  function stopLoop() {
    if (timer) clearInterval(timer);
    timer = null;
    running = false;
  }

  function tick() {
    left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    paint();
    if (left <= 0) {
      stopLoop();
      startBtn.disabled = false;
      startBtn.textContent = "Запустить";
      pauseBtn.disabled = true;
      cap.textContent = "Время вышло. Можно остановиться.";
    }
  }

  function start() {
    if (running) return;
    if (left <= 0) left = total;
    running = true;
    endAt = Date.now() + left * 1000;
    cap.textContent = "Идёт. Остановиться можно в любой момент";
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    timer = setInterval(tick, 250);
    tick();
  }

  function pause() {
    if (!running) return;
    stopLoop();
    startBtn.disabled = false;
    startBtn.textContent = "Продолжить";
    pauseBtn.disabled = true;
    cap.textContent = "Пауза — это тоже часть работы";
    paint();
  }

  function reset() {
    stopLoop();
    left = total;
    paint();
    cap.textContent = "Готово к запуску";
    startBtn.disabled = false;
    startBtn.textContent = "Запустить";
    pauseBtn.disabled = true;
  }

  startBtn.onclick = start;
  pauseBtn.onclick = pause;
  resetBtn.onclick = reset;

  root.querySelectorAll("[data-min]").forEach((b) =>
    b.addEventListener("click", () => {
      stopLoop();
      const m = Number(b.dataset.min);
      total = m * 60;
      left = total;
      settings.save({ lastTimer: m });
      root.querySelectorAll("[data-min]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      cap.textContent = "Готово к запуску";
      startBtn.disabled = false;
      startBtn.textContent = "Запустить";
      pauseBtn.disabled = true;
      paint();
    })
  );

  const onVisible = () => {
    if (running && document.visibilityState === "visible") tick();
  };
  document.addEventListener("visibilitychange", onVisible);

  paint();

  return () => {
    stopLoop();
    document.removeEventListener("visibilitychange", onVisible);
    document.title = "Тихо — компаньон";
  };
}
