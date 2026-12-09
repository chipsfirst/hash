import { pageHeader, escapeHtml, crisis, settings, notice, safeLink, fmtDate } from "../core.js";
import { storage } from "../storage.js";
import { ui } from "../strings.js";
import { homeTools, pickHomeTiles } from "../content/home.js";

const PREFIX = "tiho:";

function collectData() {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith(PREFIX)) continue;
    try {
      dump[k] = JSON.parse(localStorage.getItem(k));
    } catch {
      dump[k] = localStorage.getItem(k);
    }
  }
  return dump;
}

function validateBackup(data) {
  const keys = Object.keys(data).filter((k) => k.startsWith(PREFIX));
  if (!keys.length) throw new Error("нет данных Тихо");
  for (const k of keys) {
    const v = data[k];
    if (k === "tiho:journal") {
      if (!Array.isArray(v) || v.some((n) => !n || typeof n !== "object" || typeof n.t !== "string")) {
        throw new Error("журнал");
      }
    } else if (k === "tiho:stateLog") {
      if (
        !Array.isArray(v) ||
        v.some(
          (n) =>
            !n ||
            typeof n !== "object" ||
            (n.factors != null && (!Array.isArray(n.factors) || n.factors.some((f) => typeof f !== "string"))) ||
            (n.note != null && typeof n.note !== "string")
        )
      ) {
        throw new Error("состояние");
      }
    } else if (k === "tiho:plan") {
      if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) throw new Error("план");
    } else if (k === "tiho:settings") {
      if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("настройки");
      if (v.fs != null && (typeof v.fs !== "number" || v.fs < 12 || v.fs > 24)) throw new Error("размер текста");
      if (v.theme != null && !["light", "calm", "dark"].includes(v.theme)) throw new Error("тема");
      if (v.contrast != null && !["normal", "high"].includes(v.contrast)) throw new Error("контраст");
      if (v.simple != null && typeof v.simple !== "boolean") throw new Error("простой режим");
      if (v.homeTiles != null && (!Array.isArray(v.homeTiles) || v.homeTiles.length > 4 || v.homeTiles.some((x) => typeof x !== "string"))) {
        throw new Error("плитки главной");
      }
      if (v.effects != null && !["full", "reduced"].includes(v.effects)) throw new Error("эффекты");
      if (v.font != null && !["standard", "plain"].includes(v.font)) throw new Error("шрифт");
      if (v.leading != null && !["normal", "loose"].includes(v.leading)) throw new Error("интервал");
      if (v.reading != null && !["wide", "narrow"].includes(v.reading)) throw new Error("ширина текста");
      if (v.hiddenSections != null) {
        if (!Array.isArray(v.hiddenSections) || v.hiddenSections.some((x) => typeof x !== "string")) {
          throw new Error("скрытые разделы");
        }
      }
    } else if (k === "tiho:crisis") {
      if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("номер помощи");
      if (v.n != null && typeof v.n !== "string") throw new Error("номер помощи");
      if (v.l != null && typeof v.l !== "string") throw new Error("ссылка");
    } else if (k === "tiho:planPromptSeen") {
      if (typeof v !== "boolean") throw new Error("флаг");
    } else if (k.startsWith("tiho:scNote:")) {
      if (typeof v !== "string") throw new Error("заметка");
    }
  }
  return keys;
}

export function settingsView(root) {
  const d = settings.data;
  const c = crisis.get();
  const homeTiles = pickHomeTiles(d.homeTiles);
  const hidden = new Set(Array.isArray(d.hiddenSections) ? d.hiddenSections : []);
  const hideItems = ui.nav.filter((i) => !["home", "settings"].includes(i.path));

  root.innerHTML = `
    ${pageHeader("Настройки", "Сохраняются только в этом браузере.")}
    <div class="card">
      <div class="field">
        <label>Размер текста</label>
        <div class="seg" role="group" aria-label="Размер текста">
          ${[
            [14.5, "Мелкий"],
            [16.5, "Обычный"],
            [18, "Крупный"],
            [20, "Крупнее"]
          ]
            .map(([v, l]) => `<button type="button" data-fs="${v}" aria-pressed="${d.fs === v}">${l}</button>`)
            .join("")}
        </div>
      </div>
      <div class="field">
        <label>Тема</label>
        <div class="seg" role="group" aria-label="Тема">
          ${[
            ["light", "Светлая"],
            ["calm", "Тёплая"],
            ["dark", "Тёмная"]
          ]
            .map(([v, l]) => `<button type="button" data-theme="${v}" aria-pressed="${d.theme === v}">${l}</button>`)
            .join("")}
        </div>
      </div>
      <div class="field">
        <label>Контраст</label>
        <div class="seg" role="group" aria-label="Контраст">
          <button type="button" data-contrast="normal" aria-pressed="${d.contrast === "normal"}">Обычный</button>
          <button type="button" data-contrast="high" aria-pressed="${d.contrast === "high"}">Высокий</button>
        </div>
      </div>
      <div class="field">
        <label>Эффекты</label>
        <div class="seg" role="group" aria-label="Эффекты">
          <button type="button" data-effects="full" aria-pressed="${d.effects !== "reduced"}">Полные</button>
          <button type="button" data-effects="reduced" aria-pressed="${d.effects === "reduced"}">Меньше</button>
        </div>
      </div>
      <div class="field">
        <label>Шрифт</label>
        <div class="seg" role="group" aria-label="Шрифт">
          <button type="button" data-font="standard" aria-pressed="${d.font !== "plain"}">Обычный</button>
          <button type="button" data-font="plain" aria-pressed="${d.font === "plain"}">Простой</button>
        </div>
      </div>
      <div class="field">
        <label>Межстрочный интервал</label>
        <div class="seg" role="group" aria-label="Межстрочный интервал">
          <button type="button" data-leading="normal" aria-pressed="${d.leading !== "loose"}">Обычный</button>
          <button type="button" data-leading="loose" aria-pressed="${d.leading === "loose"}">Свободный</button>
        </div>
      </div>
      <div class="field">
        <label>Ширина текста статьи</label>
        <div class="seg" role="group" aria-label="Ширина текста статьи">
          <button type="button" data-reading="wide" aria-pressed="${d.reading !== "narrow"}">Широкая</button>
          <button type="button" data-reading="narrow" aria-pressed="${d.reading === "narrow"}">Уже</button>
        </div>
      </div>
      <div class="field">
        <label>Простой режим</label>
        <div class="seg" role="group" aria-label="Простой режим">
          <button type="button" data-simple="false" aria-pressed="${!d.simple}">Выкл</button>
          <button type="button" data-simple="true" aria-pressed="${Boolean(d.simple)}">Вкл</button>
        </div>
      </div>
      <p class="note" style="margin:8px 0 0">Скрывает «Тревожность», «СДВГ», «Факты», «Словарь» и «Библиотеку» — остаются основные инструменты. Отдельные разделы можно убрать ниже.</p>
    </div>

    <h2 class="sec-h">Разделы</h2>
    <div class="card">
      <p class="note" style="margin:0 0 10px">Снимите галочку, чтобы убрать раздел из меню. «Домой» и «Настройки» остаются всегда.</p>
      <div class="check-grid">
        ${hideItems
          .map(
            (i) => `
          <label class="check-row">
            <input type="checkbox" data-show-section="${i.path}"${hidden.has(i.path) ? "" : " checked"}>
            <span><b>${escapeHtml(i.label)}</b><small>${escapeHtml(i.group || "")}</small></span>
          </label>`
          )
          .join("")}
      </div>
      <p class="note" id="hideState"></p>
    </div>

    <h2 class="sec-h">Главная</h2>
    <div class="card">
      <p class="note" style="margin:0 0 10px">Две плитки, которые видны сразу. Остальное — в «Все инструменты».</p>
      <div class="home-tile-grid">
        ${[0, 1]
          .map(
            (i) => `
          <label class="field col">
            <span>Плитка ${i + 1}</span>
            <select data-home-slot="${i}">
              ${homeTools
                .map((t) => `<option value="${t.path}"${homeTiles[i] === t.path ? " selected" : ""}>${escapeHtml(t.title)}</option>`)
                .join("")}
            </select>
          </label>`
          )
          .join("")}
      </div>
      <p class="note" id="homeTilesState">Порядок можно менять. Скрытые разделы не появятся на главной.</p>
    </div>

    <h2 class="sec-h">Приложение</h2>
    <div class="card">
      <p class="note" style="margin:0 0 10px">Установите на главный экран: приложение откроется без браузера, а «Сейчас перегруз» будет в одном движении.</p>
      <div class="row tight"><button class="btn" id="installBtn" type="button" hidden>Установить</button></div>
      <p class="note" id="installState" style="margin-top:8px"></p>
    </div>

    <h2 class="sec-h">Номер помощи</h2>
    <div class="card">
      <div class="field col">
        <label for="cNum">Номер психологической помощи</label>
        <input type="tel" id="cNum" inputmode="tel" autocomplete="off" placeholder="+7 …" value="${escapeHtml(c.n)}">
        <p class="hint">Не заполняется автоматически. Берите номер только с официальной страницы службы вашего региона.</p>
      </div>
      <div class="field col">
        <label for="cLink">Ссылка на официальный канал (если есть)</label>
        <input type="text" id="cLink" autocomplete="off" placeholder="https://…" value="${escapeHtml(c.l)}">
      </div>
      <div id="cState"></div>
    </div>

    <h2 class="sec-h">Мой план на перегруз</h2>
    <div class="card">
      <label for="planText" style="display:block;font-weight:650;margin-bottom:6px">Что помогает именно вам</label>
      <p class="hint" style="margin:0 0 8px">По одному пункту на строку, до четырёх. Это ваши слова, а не рекомендации приложения.</p>
      <textarea id="planText" rows="4" maxlength="500" placeholder="наушники в сумке&#10;выйти на улицу на пять минут"></textarea>
      <div class="row tight">
        <button class="btn" id="planSave" type="button">Сохранить план</button>
        <button class="btn ghost" id="planClear" type="button">Убрать</button>
      </div>
      <p class="note" id="planState"></p>
    </div>

    <h2 class="sec-h">Данные</h2>
    <div class="card">
      <p class="note">Записи, заметки к сценариям и настройки хранятся в localStorage этого браузера. Очистка данных сайта удалит и их.</p>
      <p class="note">Копия не шифруется: в ней есть записи и номер. На общем устройстве данные видны тому, кто пользуется браузером.</p>
      <div class="row tight">
        <button class="btn ghost" type="button" id="exportData">Скачать копию (JSON)</button>
        <button class="btn ghost" type="button" id="importBtn">Загрузить копию</button>
        <button class="btn ghost" type="button" id="wipeData">Удалить все данные</button>
      </div>
      <input type="file" id="importFile" accept="application/json,.json" hidden>
      <p class="note" id="backupState"></p>
      <p class="note" id="dataState"></p>
    </div>

    <div class="row">
      <button class="btn" type="button" data-open-overload>Открыть «Сейчас перегруз»</button>
    </div>`;

  const num = root.querySelector("#cNum");
  const link = root.querySelector("#cLink");
  const cState = root.querySelector("#cState");

  const saveCrisis = () => {
    crisis.set(num.value, link.value);
    const v = crisis.get();
    if (link.value.trim() && !v.l) {
      cState.innerHTML = `<div class="notset">Ссылка не сохранена: нужен адрес http:// или https://.</div>`;
      return;
    }
    cState.innerHTML = v.n
      ? `<div class="ok">Сохранено на устройстве: ${escapeHtml(v.n)}</div>`
      : `<div class="notset">Пока пусто — номер не хранится.</div>`;
  };
  num.addEventListener("change", saveCrisis);
  link.addEventListener("change", saveCrisis);
  if (c.n) cState.innerHTML = `<div class="ok">Сохранено на устройстве: ${escapeHtml(c.n)}</div>`;

  const bindSeg = (attr, key, cast = String) => {
    root.querySelectorAll(`[data-${attr}]`).forEach((b) =>
      b.addEventListener("click", () => {
        settings.save({ [key]: cast(b.dataset[attr]) });
        root.querySelectorAll(`[data-${attr}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      })
    );
  };
  bindSeg("fs", "fs", Number);
  bindSeg("theme", "theme");
  bindSeg("contrast", "contrast");
  bindSeg("effects", "effects");
  bindSeg("font", "font");
  bindSeg("leading", "leading");
  bindSeg("reading", "reading");
  bindSeg("simple", "simple", (v) => v === "true");

  const hideState = root.querySelector("#hideState");
  root.querySelectorAll("[data-show-section]").forEach((box) =>
    box.addEventListener("change", () => {
      const next = new Set(
        [...root.querySelectorAll("[data-show-section]")].filter((x) => !x.checked).map((x) => x.dataset.showSection)
      );
      settings.save({ hiddenSections: [...next] });
      window.__tiho.refreshNav?.();
      hideState.textContent = next.size ? "Сохранено. Скрытые разделы убраны из меню." : "Сохранено. Все разделы снова видны.";
    })
  );

  const homeSlots = [...root.querySelectorAll("[data-home-slot]")];
  const homeTilesState = root.querySelector("#homeTilesState");
  homeSlots.forEach((slot) =>
    slot.addEventListener("change", () => {
      const raw = homeSlots.map((s) => s.value);
      const next = pickHomeTiles(raw);
      settings.save({ homeTiles: next });
      homeSlots.forEach((s, i) => (s.value = next[i]));
      homeTilesState.textContent = next.some((p, i) => p !== raw[i])
        ? "Повторяющиеся плитки заменены — сохранены четыре разные."
        : "Сохранено.";
    })
  );

  root.querySelector("[data-open-overload]").onclick = () => window.__tiho.openOverload();

  const installBtn = root.querySelector("#installBtn");
  const installState = root.querySelector("#installState");
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  const revealInstall = () => {
    installBtn.hidden = false;
    installState.textContent = "";
  };

  if (standalone) {
    installState.textContent = "Уже открыто как установленное приложение.";
  } else if (window.__tiho.canInstall()) {
    revealInstall();
  } else {
    installState.textContent = "Если кнопки нет: в Safari — «Поделиться» → «На экран „Домой“»; в Chrome — меню → «Установить приложение».";
  }

  window.addEventListener("installable", revealInstall);
  installBtn.onclick = async () => {
    const ok = await window.__tiho.install();
    if (ok) {
      installBtn.hidden = true;
      installState.textContent = "Готово. Ищите иконку на главном экране.";
    }
  };

  const planText = root.querySelector("#planText");
  const planState = root.querySelector("#planState");
  planText.value = storage.get("plan", []).join("\n");
  planState.textContent = planText.value ? "План сохранён на этом устройстве." : "";

  root.querySelector("#planSave").onclick = () => {
    const lines = planText.value
      .split(/\n+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 4);
    if (lines.length) {
      storage.set("plan", lines);
      planText.value = lines.join("\n");
      planState.textContent = "Сохранено. План появится последним шагом в режиме «Сейчас перегруз».";
    } else {
      storage.remove("plan");
      planState.textContent = "Пусто — план не показывается.";
    }
  };

  root.querySelector("#planClear").onclick = () => {
    storage.remove("plan");
    planText.value = "";
    planState.textContent = "План убран.";
  };

  const dataState = root.querySelector("#dataState");

  const backupState = root.querySelector("#backupState");
  const showBackupState = () => {
    const ts = Number(storage.get("lastBackup", 0)) || 0;
    backupState.textContent = ts
      ? `Последняя копия: ${fmtDate(ts)}.`
      : "Копия ещё не создавалась. Если очистить данные браузера, записи исчезнут.";
  };
  showBackupState();

  root.querySelector("#exportData").onclick = () => {
    const blob = new Blob([JSON.stringify(collectData(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tiho-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    URL.revokeObjectURL(a.href);
    storage.set("lastBackup", Date.now());
    showBackupState();
    dataState.textContent = "Файл резервной копии скачан. В нём есть ваши записи и номер — храните его как личные данные.";
  };

  const file = root.querySelector("#importFile");
  root.querySelector("#importBtn").onclick = () => file.click();

  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      if (f.size > 2 * 1024 * 1024) throw new Error("размер");
      const text = await f.text();
      const data = JSON.parse(text);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("формат");
      const keys = validateBackup(data);
      const ok = confirm(`Найдено записей: ${keys.length}. Загрузить их? Совпадающие данные будут заменены, остальные останутся.`);
      if (!ok) {
        file.value = "";
        return;
      }
      keys.forEach((k) => {
        const value = k === "tiho:crisis" ? { n: String(data[k].n || ""), l: safeLink(data[k].l) } : data[k];
        localStorage.setItem(k, JSON.stringify(value));
      });
      dataState.textContent = "Данные загружены. Перезагружаю…";
      setTimeout(() => location.reload(), 700);
    } catch (err) {
      dataState.textContent = "Не удалось прочитать файл: это не резервная копия Тихо или в ней повреждены данные.";
      notice("Импорт не выполнен: файл не подходит.", "alarm");
    } finally {
      file.value = "";
    }
  });

  root.querySelector("#wipeData").onclick = () => {
    if (!confirm("Удалить все записи, заметки и настройки этого браузера? Вернуть их будет нельзя.")) return;
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    dataState.textContent = "Данные удалены.";
    setTimeout(() => location.reload(), 700);
  };

}
