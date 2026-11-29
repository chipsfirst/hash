import { pageHeader, escapeHtml, notice } from "../core.js";
import { phraseGroups } from "../content/phrases.js";

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function phrasesView(root) {
  root.innerHTML = `
    ${pageHeader("Фразы", "Готовые короткие формулировки. Их можно не запоминать: откройте и покажите или скопируйте.")}
    <p class="note" style="margin:-10px 0 18px">Это не сценарий общения и не «правильные» слова — просто варианты, которые снимают необходимость придумывать на месте.</p>
    ${phraseGroups
      .map(
        (g) => `
      <h2 class="sec-h">${escapeHtml(g.cat)}</h2>
      <div class="card phrase-card">
        ${g.items
          .map(
            (p) => `
          <div class="phrase-row">
            <span class="phrase-t">${escapeHtml(p)}</span>
            <button class="btn ghost phrase-copy" type="button" data-copy="${escapeHtml(p)}">Копировать</button>
          </div>`
          )
          .join("")}
      </div>`
      )
      .join("")}
    <p class="note" style="margin-top:16px">Если фраза не подошла к ситуации — это нормально, у всех свои формулировки. Свои можно записать в «Записях».</p>`;

  root.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const ok = await copyText(b.dataset.copy);
    notice(ok ? "Скопировано." : "Не удалось скопировать — выделите текст вручную.", ok ? "ok" : "alarm");
    if (ok) {
      const prev = b.textContent;
      b.textContent = "Скопировано";
      setTimeout(() => (b.textContent = prev), 1600);
    }
  });
}
