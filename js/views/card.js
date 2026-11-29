import { pageHeader, escapeHtml } from "../core.js";
import { storage } from "../storage.js";

const KEY = "supportCard";

function readCard() {
  const saved = storage.get(KEY, null);
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    return {
      helps: String(saved.helps || ""),
      asks: String(saved.asks || ""),
      avoid: String(saved.avoid || "")
    };
  }
  const plan = storage
    .get("plan", [])
    .filter((x) => typeof x === "string" && x.trim())
    .slice(0, 4);
  return { helps: plan.join("\n"), asks: "", avoid: "" };
}

export function cardView(root) {
  const data = readCard();
  root.innerHTML = `
    ${pageHeader(
      "Для близкого",
      "Короткая карточка: что помогает, о чём попросить и чего лучше не делать. Это ваши слова, не медицинская инструкция."
    )}
    <div class="grid g2 support-layout">
      <div class="card support-form">
        <div class="field col">
          <label for="cardHelps">Что мне помогает</label>
          <textarea id="cardHelps" rows="4" maxlength="600" placeholder="наушники, пауза, выйти на улицу">${escapeHtml(data.helps)}</textarea>
        </div>
        <div class="field col">
          <label for="cardAsks">О чём я прошу</label>
          <textarea id="cardAsks" rows="3" maxlength="400" placeholder="говорите коротко, дайте паузу">${escapeHtml(data.asks)}</textarea>
        </div>
        <div class="field col">
          <label for="cardAvoid">Чего лучше не делать</label>
          <textarea id="cardAvoid" rows="3" maxlength="400" placeholder="не трогать без предупреждения, не торопить">${escapeHtml(data.avoid)}</textarea>
        </div>
        <div class="row tight">
          <button class="btn primary" id="cardSave" type="button">Сохранить</button>
          <button class="btn" id="cardCopy" type="button">Скопировать текст</button>
          <button class="btn ghost" id="cardPrint" type="button">Печать</button>
        </div>
        <p class="note" id="cardState">Хранится только на этом устройстве.</p>
      </div>
      <div class="card support-preview" id="cardPreview">
        <p class="support-kicker">Если мне трудно</p>
        <p class="note">Пожалуйста, отнеситесь к этому как к моей просьбе, а не как к медицинской инструкции.</p>
        <div class="support-sec"><h3>Что помогает</h3><p id="pvHelps"></p></div>
        <div class="support-sec"><h3>О чём прошу</h3><p id="pvAsks"></p></div>
        <div class="support-sec"><h3>Чего лучше не делать</h3><p id="pvAvoid"></p></div>
        <p class="note" id="pvEmpty">Заполните поля слева — карточка обновится.</p>
      </div>
    </div>`;

  const fields = {
    helps: root.querySelector("#cardHelps"),
    asks: root.querySelector("#cardAsks"),
    avoid: root.querySelector("#cardAvoid")
  };
  const state = root.querySelector("#cardState");
  const empty = root.querySelector("#pvEmpty");
  const preview = {
    helps: root.querySelector("#pvHelps"),
    asks: root.querySelector("#pvAsks"),
    avoid: root.querySelector("#pvAvoid")
  };

  const values = () => ({
    helps: fields.helps.value.trim(),
    asks: fields.asks.value.trim(),
    avoid: fields.avoid.value.trim()
  });

  const drawPreview = () => {
    const v = values();
    Object.keys(preview).forEach((key) => {
      preview[key].textContent = v[key] || "—";
      preview[key].classList.toggle("is-empty", !v[key]);
    });
    empty.hidden = Boolean(v.helps || v.asks || v.avoid);
  };

  const buildText = () => {
    const v = values();
    const lines = ["Если мне трудно:"];
    if (v.helps) lines.push("Что помогает: " + v.helps);
    if (v.asks) lines.push("О чём прошу: " + v.asks);
    if (v.avoid) lines.push("Чего лучше не делать: " + v.avoid);
    return lines.join("\n\n");
  };

  Object.values(fields).forEach((field) => {
    field.addEventListener("input", () => {
      drawPreview();
      state.textContent = "Есть несохранённые изменения.";
    });
  });

  root.querySelector("#cardSave").onclick = () => {
    storage.set(KEY, values());
    state.textContent = "Сохранено на этом устройстве.";
  };

  root.querySelector("#cardCopy").onclick = async () => {
    const v = values();
    if (!v.helps && !v.asks && !v.avoid) {
      state.textContent = "Сначала заполните хотя бы одно поле.";
      return;
    }
    const text = buildText();
    try {
      await navigator.clipboard.writeText(text);
      state.textContent = "Скопировано. Вставьте в сообщение близкому.";
      return;
    } catch {
      /* нужен запасной путь для браузеров без Clipboard API */
    }
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    try {
      document.execCommand("copy");
      state.textContent = "Скопировано. Вставьте в сообщение близкому.";
    } catch {
      state.textContent = "Не удалось скопировать — выделите текст карточки вручную.";
    }
    area.remove();
  };

  root.querySelector("#cardPrint").onclick = () => {
    const v = values();
    if (!v.helps && !v.asks && !v.avoid) {
      state.textContent = "Сначала заполните хотя бы одно поле.";
      return;
    }
    window.print();
  };

  drawPreview();
}
