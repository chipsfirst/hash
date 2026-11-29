import { pageHeader, escapeHtml, crisis, settings, notice } from "../core.js";
import { storage } from "../storage.js";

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

export function settingsView(root) {
  const d = settings.data;
  const c = crisis.get();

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
      <div class="row tight">
        <button class="btn ghost" type="button" id="exportData">Скачать копию (JSON)</button>
        <button class="btn ghost" type="button" id="importBtn">Загрузить копию</button>
        <button class="btn ghost" type="button" id="wipeData">Удалить все данные</button>
      </div>
      <input type="file" id="importFile" accept="application/json,.json" hidden>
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
      planState.textContent = "Сохранено. План появится последним шагом в режиме перегруза.";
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

  root.querySelector("#exportData").onclick = () => {
    const blob = new Blob([JSON.stringify(collectData(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tiho-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    URL.revokeObjectURL(a.href);
    dataState.textContent = "Файл копии скачан.";
  };

  const file = root.querySelector("#importFile");
  root.querySelector("#importBtn").onclick = () => file.click();

  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const data = JSON.parse(text);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("формат");
      const keys = Object.keys(data).filter((k) => k.startsWith(PREFIX));
      if (!keys.length) throw new Error("нет данных Тихо");
      const ok = confirm(`Найдено записей: ${keys.length}. Заменить текущие данные этими?`);
      if (!ok) {
        file.value = "";
        return;
      }
      keys.forEach((k) => localStorage.setItem(k, JSON.stringify(data[k])));
      dataState.textContent = "Данные загружены. Перезагружаю…";
      setTimeout(() => location.reload(), 700);
    } catch (err) {
      dataState.textContent = "Не удалось прочитать файл: это не резервная копия Тихо.";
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
