import { pageHeader, fmtClock } from "../core.js";

export function practicesView(root) {
  root.innerHTML = `
    ${pageHeader("Практики", "Здесь ничего не нужно доводить до конца. Это не лечение — способ вернуть себе опору на минуту.")}

    <div class="grid g2">
      <div class="card">
        <h2>Медленный выдох</h2>
        <p>Круговой ритм с видимой шкалой. Остановиться можно на любом вдохе.</p>
        <div class="breath-wrap">
          <div class="breath" id="breath">Дыхание</div>
        </div>
        <div class="timer-cap mono" id="breathTime">00:00</div>
        <div class="row" style="justify-content:center">
          <button class="btn primary" id="bStart" type="button">Начать</button>
          <button class="btn" id="bStop" type="button" disabled>Остановить</button>
        </div>
        <p class="caveat">Если кружится голова, становится хуже, появляется страх или чувство, что вы отключаетесь, — остановитесь. Темп 4/6 — ориентир, а не обязанность: дышите так, как удобно, без задержек. Это не лечение.</p>
      </div>

      <div class="card">
        <h2>Разложить по оттенку</h2>
        <p>Без таймера и без очков. Порядок не проверяется.</p>
        <div class="sortgame" id="sortGrid"></div>
        <div class="row tight">
          <button class="btn ghost" id="sortUndo" type="button">Отменить ход</button>
          <button class="btn ghost" id="sortNew" type="button">Новый набор</button>
        </div>
      </div>

      <div class="card">
        <h2>Пять вещей вокруг</h2>
        <p>Посмотрите вокруг и отметьте про себя то, что видите. Не обязательно все пять.</p>
        <p class="note">Если смотреть вокруг тяжело, возьмите звук или прикосновение: назовите три звука или две текстуры. Если становится хуже — остановитесь.</p>
        <p class="note" id="fiveInfo" style="font-size:15px;color:var(--ink);min-height:44px"></p>
        <div class="row tight">
          <button class="btn" id="fiveNext" type="button">Следующая подсказка</button>
          <button class="btn ghost" id="fiveReset" type="button">С начала</button>
        </div>
      </div>
    </div>

    <div class="exitbox" style="margin-top:16px"><b>Останавливаться в любой момент нормально.</b> Это завершённая практика, а не провал.</div>`;

  /* ---------- дыхание ---------- */
  const bEl = root.querySelector("#breath");
  const bTime = root.querySelector("#breathTime");
  const bStart = root.querySelector("#bStart");
  const bStop = root.querySelector("#bStop");
  let phaseTimer = null;
  let clockTimer = null;
  let phase = 0;
  let elapsed = 0;

  const PHASES = [
    { label: "Вдох", cls: "in", ms: 4000 },
    { label: "Выдох", cls: "", ms: 6000 }
  ];

  function cycle() {
    const p = PHASES[phase % 2];
    bEl.textContent = p.label;
    bEl.classList.toggle("in", p.cls === "in");
    phase++;
    phaseTimer = setTimeout(cycle, p.ms);
  }

  function stopBreath() {
    clearTimeout(phaseTimer);
    clearInterval(clockTimer);
    phaseTimer = clockTimer = null;
    bEl.classList.remove("in");
    bEl.textContent = "Дыхание";
    bStart.disabled = false;
    bStart.textContent = "Начать";
    bStop.disabled = true;
  }

  bStart.addEventListener("click", () => {
    bStart.disabled = true;
    bStart.textContent = "Идёт…";
    bStop.disabled = false;
    phase = 0;
    elapsed = 0;
    bEl.textContent = "Выдох";
    cycle();
    clockTimer = setInterval(() => {
      elapsed++;
      bTime.textContent = fmtClock(elapsed);
    }, 1000);
  });

  bStop.addEventListener("click", stopBreath);

  /* ---------- сортировка ---------- */
  const SHADES = ["#E8DCC8", "#DCC9AC", "#C9B08A", "#B79A6E", "#9E8155", "#866A45", "#6E5537", "#57422A", "#40301E", "#2B2014"];
  let grid = [];
  let sel = -1;
  let history = [];
  const gEl = root.querySelector("#sortGrid");

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function drawSort() {
    gEl.innerHTML = grid
      .map(
        (c, i) =>
          `<button class="swatch${i === sel ? " sel" : ""}" type="button" data-i="${i}" style="background:${c}" aria-label="плитка ${
            i + 1
          }${i === sel ? ", выбрана" : ""}"></button>`
      )
      .join("");
  }
  gEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    const i = Number(b.dataset.i);
    if (sel === -1) sel = i;
    else if (sel === i) sel = -1;
    else {
      history.push([...grid]);
      [grid[sel], grid[i]] = [grid[i], grid[sel]];
      sel = -1;
    }
    drawSort();
  });
  root.querySelector("#sortUndo").onclick = () => {
    if (!history.length) return;
    grid = history.pop();
    sel = -1;
    drawSort();
  };
  root.querySelector("#sortNew").onclick = () => {
    grid = shuffle([...SHADES]);
    sel = -1;
    history = [];
    drawSort();
  };
  grid = shuffle([...SHADES]);
  drawSort();

  /* ---------- пять вещей ---------- */
  const FIVE = [
    "Что-то крупное и далёкое — стена, окно, шкаф.",
    "Что-то тёплого цвета.",
    "Что-то рядом с рукой.",
    "Что-то с прямыми линиями.",
    "Что-то, чего не замечали раньше."
  ];
  let fiveIdx = 0;
  const fiveInfo = root.querySelector("#fiveInfo");
  const drawFive = () => (fiveInfo.textContent = `Подсказка ${fiveIdx + 1} из ${FIVE.length}: ${FIVE[fiveIdx]}`);
  root.querySelector("#fiveNext").onclick = () => {
    fiveIdx = (fiveIdx + 1) % FIVE.length;
    drawFive();
  };
  root.querySelector("#fiveReset").onclick = () => {
    fiveIdx = 0;
    drawFive();
  };
  drawFive();

  return () => stopBreath();
}
