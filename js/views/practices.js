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

      <div class="card">
        <h2>Найди пару</h2>
        <p>Четыре пары. Без таймера и счёта; пары можно не собирать до конца.</p>
        <div class="memory" id="memoryGrid" role="group" aria-label="Игра «Найди пару»"></div>
        <div class="row tight">
          <button class="btn ghost" id="memoryNew" type="button">Новый набор</button>
        </div>
        <p class="caveat">Если становится нудно или неприятно — закройте. Это не тест памяти.</p>
      </div>

      <div class="card">
        <h2>Мозаика</h2>
        <p>Свободная сетка. Без цели и проверки: щёлкайте, чтобы менять оттенок.</p>
        <div class="mosaic" id="mosaicGrid" role="group" aria-label="Мозаика"></div>
        <div class="row tight">
          <button class="btn ghost" id="mosaicClear" type="button">Очистить</button>
        </div>
        <p class="caveat">Остановиться можно в любой момент; «правильной» картинки нет.</p>
      </div>

      <div class="card">
        <h2>Пять звуков</h2>
        <p>Не обязательно слышать все. Если звуков нет — пропустите или посмотрите, что двигается.</p>
        <p class="note" id="soundInfo" style="font-size:calc(15px * var(--text-scale));color:var(--ink);min-height:44px"></p>
        <div class="row tight">
          <button class="btn" id="soundNext" type="button">Следующий звук</button>
          <button class="btn ghost" id="soundReset" type="button">С начала</button>
        </div>
        <p class="caveat">Если звуки раздражают или вы не слышите — не заставляйте себя.</p>
      </div>

      <div class="card">
        <h2>Квадрат</h2>
        <p>Вдох — пауза — выдох — пауза. Четыре стороны, четыре такта. Паузы можно пропустить.</p>
        <div class="square" id="squareBox" aria-live="polite">
          <span class="sq-side sq-top"></span>
          <span class="sq-side sq-right"></span>
          <span class="sq-side sq-bottom"></span>
          <span class="sq-side sq-left"></span>
          <span class="square-label" id="squareLabel">Готово</span>
        </div>
        <div class="row" style="justify-content:center">
          <button class="btn primary" id="sqStart" type="button">Начать</button>
          <button class="btn" id="sqStop" type="button" disabled>Остановить</button>
        </div>
        <p class="caveat">Если паузы неприятны, вызывают страх или головокружение — дышите без задержек или остановитесь. Темп можно уменьшить; не через силу.</p>
      </div>

      <div class="card">
        <h2>Заземление 3-3-3</h2>
        <p>Три предмета, три звука, три запаха — по одному шагу, без спешки.</p>
        <p class="note" id="groundInfo" style="font-size:calc(15px * var(--text-scale));color:var(--ink);min-height:44px"></p>
        <div class="row tight">
          <button class="btn" id="groundNext" type="button">Следующий шаг</button>
          <button class="btn ghost" id="groundReset" type="button">С начала</button>
        </div>
        <p class="caveat">Если запахи недоступны или неприятны — пропустите. Если становится хуже или вы отключаетесь — остановитесь.</p>
      </div>

      <div class="card">
        <h2>Упереться в стену</h2>
        <p>Давление помогает телу вернуться в «здесь». Без усилия через боль.</p>
        <ul class="ul">
          <li><span class="num">1</span><span>Встаньте рядом со стеной, ноги на ширине плеч.</span></li>
          <li><span class="num">2</span><span>Положите ладони на стену и медленно надавите, будто хотите сдвинуть её.</span></li>
          <li><span class="num">3</span><span>Держите пять–десять секунд, выдохните и отпустите. Повторите два-три раза.</span></li>
        </ul>
        <p class="caveat">Если болит плечо, запястье или становится дурно — остановитесь. Сила давления должна быть комфортной.</p>
      </div>

      <div class="card">
        <h2>Прохладная вода</h2>
        <p>Смена температуры — сильный сигнал, который может прервать поток мыслей.</p>
        <ul class="ul">
          <li><span class="num">1</span><span>Включите воду комфортной прохлады, не ледяную.</span></li>
          <li><span class="num">2</span><span>Подержите запястья под водой двадцать–тридцать секунд.</span></li>
          <li><span class="num">3</span><span>Если нормально — умойте лицо или приложите мокрое полотенце к щекам.</span></li>
        </ul>
        <p class="caveat">Не используйте лёд и не погружайте лицо в воду. Остановитесь при онемении, боли, сердечных симптомах или холодовой аллергии.</p>
      </div>

      <div class="card">
        <h2>Потянуться</h2>
        <p>Медленное движение без цели «размяться как следует».</p>
        <ul class="ul">
          <li><span class="num">1</span><span>Поднимите плечи к ушам, задержите на вдохе и отпустите с выдохом.</span></li>
          <li><span class="num">2</span><span>Сцепите руки перед собой, округлите спину и потянитесь вперёд.</span></li>
          <li><span class="num">3</span><span>Наклоните голову в сторону, к плечу, без давления рукой. Поменяйте сторону.</span></li>
          <li><span class="num">4</span><span>Потянитесь вверх всем телом, затем встряхните кисти.</span></li>
        </ul>
        <p class="caveat">Не тяните до боли и не делайте резких движений. При травме или головокружении выберите другую практику.</p>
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

  /* ---------- найди пару ---------- */
  const MEMORY = [
    { sym: "●", name: "круг" },
    { sym: "▲", name: "треугольник" },
    { sym: "■", name: "квадрат" },
    { sym: "◆", name: "ромб" }
  ];
  const memoryGrid = root.querySelector("#memoryGrid");
  let memoryDeck = [];
  let memoryOpen = [];
  let memoryLock = false;
  let memoryTimer = null;

  function drawMemory() {
    memoryGrid.innerHTML = memoryDeck
      .map((c, i) => {
        const shown = c.open || c.done;
        return `<button class="mem-card${shown ? " open" : ""}${c.done ? " done" : ""}" type="button" data-mi="${i}" aria-label="${
          shown ? c.name : "закрытая карточка"
        }" aria-pressed="${shown}">${shown ? c.sym : ""}</button>`;
      })
      .join("");
  }

  function newMemory() {
    memoryDeck = shuffle([...MEMORY, ...MEMORY]).map((c) => ({ ...c, open: false, done: false }));
    memoryOpen = [];
    memoryLock = false;
    clearTimeout(memoryTimer);
    drawMemory();
  }

  memoryGrid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mi]");
    if (!b || memoryLock) return;
    const i = Number(b.dataset.mi);
    const c = memoryDeck[i];
    if (!c || c.open || c.done) return;
    c.open = true;
    memoryOpen.push(i);
    drawMemory();
    if (memoryOpen.length < 2) return;
    const [a, d] = memoryOpen;
    if (memoryDeck[a].sym === memoryDeck[d].sym) {
      memoryDeck[a].done = true;
      memoryDeck[d].done = true;
      memoryOpen = [];
      drawMemory();
      return;
    }
    memoryLock = true;
    memoryTimer = setTimeout(() => {
      memoryDeck[a].open = false;
      memoryDeck[d].open = false;
      memoryOpen = [];
      memoryLock = false;
      drawMemory();
    }, 700);
  });

  root.querySelector("#memoryNew").onclick = newMemory;

  /* ---------- мозаика ---------- */
  const MOSAIC = ["#E8DCC8", "#DCC9AC", "#C9B08A", "#9E8155"];
  const mosaicGrid = root.querySelector("#mosaicGrid");
  let mosaic = Array(25).fill(0);

  function drawMosaic() {
    mosaicGrid.innerHTML = mosaic
      .map(
        (c, i) =>
          `<button class="mos-cell" type="button" data-mo="${i}" style="background:${MOSAIC[c]}" aria-label="клетка ${
            i + 1
          }, оттенок ${c + 1}"></button>`
      )
      .join("");
  }

  mosaicGrid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mo]");
    if (!b) return;
    const i = Number(b.dataset.mo);
    mosaic[i] = (mosaic[i] + 1) % MOSAIC.length;
    drawMosaic();
  });

  root.querySelector("#mosaicClear").onclick = () => {
    mosaic = Array(25).fill(0);
    drawMosaic();
  };

  /* ---------- пять звуков ---------- */
  const SOUNDS = [
    "Самый дальний звук — тот, что на границе слышимости.",
    "Самый близкий звук — возможно, ваше дыхание или одежда.",
    "Звук справа от вас.",
    "Звук слева от вас.",
    "Звук, который повторяется: тиканье, шаги, шум техники."
  ];
  let soundIdx = 0;
  const soundInfo = root.querySelector("#soundInfo");
  const drawSound = () => {
    soundInfo.textContent = `Звук ${soundIdx + 1} из ${SOUNDS.length}: ${SOUNDS[soundIdx]}`;
  };

  root.querySelector("#soundNext").onclick = () => {
    soundIdx = (soundIdx + 1) % SOUNDS.length;
    drawSound();
  };
  root.querySelector("#soundReset").onclick = () => {
    soundIdx = 0;
    drawSound();
  };

  /* ---------- квадрат ---------- */
  const SQ = [
    { label: "Вдох", side: "sq-left", ms: 4000 },
    { label: "Пауза", side: "sq-top", ms: 4000 },
    { label: "Выдох", side: "sq-right", ms: 4000 },
    { label: "Пауза", side: "sq-bottom", ms: 4000 }
  ];
  const squareBox = root.querySelector("#squareBox");
  const squareLabel = root.querySelector("#squareLabel");
  const sqStart = root.querySelector("#sqStart");
  const sqStop = root.querySelector("#sqStop");
  let sqTimer = null;
  let sqIdx = 0;

  const drawSquare = () => {
    const p = SQ[sqIdx];
    squareLabel.textContent = p.label;
    squareBox.querySelectorAll(".sq-side").forEach((el) => el.classList.toggle("active", el.classList.contains(p.side)));
  };

  const squareCycle = () => {
    drawSquare();
    sqTimer = setTimeout(() => {
      sqIdx = (sqIdx + 1) % SQ.length;
      squareCycle();
    }, SQ[sqIdx].ms);
  };

  const stopSquare = () => {
    clearTimeout(sqTimer);
    sqTimer = null;
    sqIdx = 0;
    squareBox.querySelectorAll(".sq-side").forEach((el) => el.classList.remove("active"));
    squareLabel.textContent = "Готово";
    sqStart.disabled = false;
    sqStart.textContent = "Начать";
    sqStop.disabled = true;
  };

  sqStart.addEventListener("click", () => {
    sqStart.disabled = true;
    sqStart.textContent = "Идёт…";
    sqStop.disabled = false;
    sqIdx = 0;
    squareCycle();
  });
  sqStop.addEventListener("click", stopSquare);

  /* ---------- заземление 3-3-3 ---------- */
  const GROUND = [
    "Три предмета: назовите три вещи, которые видите. Можно мысленно.",
    "Три звука: назовите три звука — близких или дальних.",
    "Три запаха: если можете и это безопасно, назовите три запаха. Если нет — пропустите."
  ];
  let groundIdx = 0;
  const groundInfo = root.querySelector("#groundInfo");
  const drawGround = () => {
    groundInfo.textContent = `Шаг ${groundIdx + 1} из ${GROUND.length}: ${GROUND[groundIdx]}`;
  };
  root.querySelector("#groundNext").onclick = () => {
    groundIdx = (groundIdx + 1) % GROUND.length;
    drawGround();
  };
  root.querySelector("#groundReset").onclick = () => {
    groundIdx = 0;
    drawGround();
  };
  drawGround();

  newMemory();
  drawMosaic();
  drawSound();

  return () => {
    stopBreath();
    clearTimeout(memoryTimer);
  };
}
