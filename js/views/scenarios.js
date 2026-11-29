import { pageHeader, escapeHtml, canSpeak, speak, stopSpeaking } from "../core.js";
import { storage } from "../storage.js";
import { scenarios } from "../content/scenarios.js";

export function scenariosView(root) {
  root.innerHTML = `
    ${pageHeader("Сценарии", "Заранее известно, что будет происходить. Порядок можно не соблюдать, любой шаг можно пропустить.")}
    <div class="grid g2">
      ${scenarios
        .map(
          (s) => `
        <div class="card">
          <h2>${escapeHtml(s.title)}</h2>
          <p>${escapeHtml(s.intro)}</p>
          <div class="row tight"><a class="btn" href="#/scenarios/${s.id}">Открыть шаги</a></div>
        </div>`
        )
        .join("")}
    </div>`;
}

export function scenarioView(root, [id]) {
  const s = scenarios.find((x) => x.id === id);
  if (!s) {
    location.replace("#/scenarios");
    return;
  }

  storage.set("lastScenario", { id: s.id, at: Date.now() });

  root.innerHTML = `
    ${pageHeader(s.title, escapeHtml(s.intro), "scenarios")}
    ${canSpeak() ? `<div class="row tight" style="margin-top:-10px"><button class="btn ghost" id="scSpeak" type="button">Прослушать сценарий</button></div>` : ""}
    <div class="prep">
      <div class="prep-h">Подготовка — прочитайте перед началом</div>
      <ul class="ul">${s.prep.map((p) => `<li><span class="num">·</span><span>${escapeHtml(p)}</span></li>`).join("")}</ul>
    </div>
    <ol class="steps">
      ${s.steps.map((st) => `<li><div><p>${escapeHtml(st.t)}</p>${st.n ? `<div class="note">${escapeHtml(st.n)}</div>` : ""}</div></li>`).join("")}
    </ol>
    <div class="exitbox"><b>Остановиться в любой момент нормально.</b> Это завершённый путь, а не провал: ничего не сломалось, возвращайтесь, когда будете готовы.</div>
    <div class="prep after" style="margin-top:14px">
      <div class="prep-h">После — когда всё закончится</div>
      <ul class="ul">${s.after.map((p) => `<li><span class="num">·</span><span>${escapeHtml(p)}</span></li>`).join("")}</ul>
    </div>
    <div class="card" style="margin-top:14px">
      <h3>Личная строка к этому сценарию</h3>
      <p class="note">Что помогло или что сработало иначе. Хранится только на этом устройстве — или не сохраняйте вовсе.</p>
      <label for="scNote" class="sr-only">Заметка к сценарию</label>
      <textarea id="scNote" rows="2" maxlength="600" placeholder="необязательно"></textarea>
      <div class="row tight">
        <button class="btn" id="scSave" type="button">Сохранить</button>
        <button class="btn ghost" id="scClear" type="button">Убрать</button>
      </div>
      <p class="note" id="scState"></p>
    </div>`;

  const key = "scNote:" + s.id;
  const ta = root.querySelector("#scNote");
  const stateEl = root.querySelector("#scState");
  ta.value = storage.get(key, "");
  const say = (msg) => (stateEl.textContent = msg);
  if (ta.value) say("Заметка загружена с этого устройства.");

  root.querySelector("#scSave").onclick = () => {
    const v = ta.value.trim();
    if (v) {
      storage.set(key, v);
      say("Сохранено на этом устройстве.");
    } else {
      storage.remove(key);
      say("Пусто — ничего не хранится.");
    }
  };
  root.querySelector("#scClear").onclick = () => {
    storage.remove(key);
    ta.value = "";
    say("Заметка удалена.");
  };

  const speakBtn = root.querySelector("#scSpeak");
  if (speakBtn) {
    speakBtn.onclick = () => {
      const text = [
        s.title + ".",
        s.intro,
        "Подготовка.",
        ...s.prep,
        "Шаги.",
        ...s.steps.map((st, i) => `${i + 1}. ${st.t}${st.n ? " " + st.n : ""}`),
        "После.",
        ...s.after
      ].join(" ");
      speak(text, speakBtn);
    };
  }

  return () => stopSpeaking();
}
