import { router } from "./router.js";
import { settings, crisis, escapeHtml, notice, trapFocus } from "./core.js";
import { storage } from "./storage.js";
import { ui } from "./strings.js";
import { search } from "./search.js";

import { homeView } from "./views/home.js";
import { scenariosView, scenarioView } from "./views/scenarios.js";
import { tipsView } from "./views/tips.js";
import { anxietyView, adhdView } from "./views/conditions.js";
import { phrasesView } from "./views/phrases.js";
import { journalView } from "./views/journal.js";
import { stateView } from "./views/state.js";
import { practicesView } from "./views/practices.js";
import { focusView } from "./views/focus.js";
import { factsView } from "./views/facts.js";
import { articlesView, articleView } from "./views/articles.js";
import { glossaryView } from "./views/glossary.js";
import { libraryView } from "./views/library.js";
import { helpView } from "./views/help.js";
import { crisisView } from "./views/crisis.js";
import { cardView } from "./views/card.js";
import { settingsView } from "./views/settings.js";

/* ---------- установка приложения ---------- */
let deferredPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  window.dispatchEvent(new CustomEvent("installable"));
});
window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
});

async function installApp() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  try {
    await deferredPrompt.userChoice;
  } catch {
    /* пользователь мог закрыть диалог */
  }
  deferredPrompt = null;
  return true;
}

/* ---------- публичный интерфейс для видов ---------- */
window.__tiho = {
  storage,
  settings,
  crisis,
  escapeHtml,
  notice,
  openOverload: () => openOverload(),
  canInstall: () => !!deferredPrompt,
  install: () => installApp(),
  refreshNav: () => renderNav()
};

settings.apply();

/* ---------- навигация из одного словаря ---------- */
const SIMPLE_HIDE = new Set(["anxiety", "adhd", "facts", "glossary", "library"]);
const ALWAYS_VISIBLE = new Set(["home", "settings"]);
const navEl = document.querySelector("#nav");

function visibleNav() {
  const hidden = Array.isArray(settings.data.hiddenSections) ? settings.data.hiddenSections : [];
  return ui.nav.filter((i) => ALWAYS_VISIBLE.has(i.path) || !hidden.includes(i.path));
}

function renderNav() {
  const items = visibleNav();
  const groups = [];
  for (const item of items) {
    const name = item.group || "Разделы";
    if (!groups.length || groups[groups.length - 1].name !== name) {
      groups.push({ name, items: [] });
    }
    groups[groups.length - 1].items.push(item);
  }

  navEl.innerHTML = groups
    .map(
      (g) => `
      <section class="nav-group" data-group="${escapeHtml(g.name)}">
        <button class="nav-g" type="button" aria-expanded="true">${escapeHtml(g.name)}</button>
        <div class="nav-items">
          ${g.items
            .map(
              (i) =>
                `<a class="nav-i" href="#/${i.path}"${SIMPLE_HIDE.has(i.path) ? " data-simple-hide" : ""}><span class="nav-d"></span><span>${escapeHtml(i.label)}</span></a>`
            )
            .join("")}
        </div>
      </section>`
    )
    .join("");

  const collapsed = storage.get("navCollapsed", []);
  navEl.querySelectorAll(".nav-group").forEach((group) => {
    const open = !Array.isArray(collapsed) || !collapsed.includes(group.dataset.group);
    group.classList.toggle("open", open);
    const btn = group.querySelector(".nav-g");
    btn.setAttribute("aria-expanded", String(open));
    btn.addEventListener("click", () => {
      const next = !group.classList.contains("open");
      group.classList.toggle("open", next);
      btn.setAttribute("aria-expanded", String(next));
      const now = Array.isArray(storage.get("navCollapsed", [])) ? storage.get("navCollapsed", []) : [];
      const set = new Set(now);
      if (next) set.delete(group.dataset.group);
      else set.add(group.dataset.group);
      storage.set("navCollapsed", [...set]);
    });
  });
}

renderNav();

/* ---------- маршруты ---------- */
router.register("home", homeView);
router.register("scenarios", scenariosView);
router.register("scenarios-item", (root, params) => scenarioView(root, params));
router.register("tips", tipsView);
router.register("phrases", phrasesView);
router.register("anxiety", anxietyView);
router.register("adhd", adhdView);
router.register("focus", focusView);
router.register("practices", practicesView);
router.register("journal", journalView);
router.register("state", stateView);
router.register("facts", factsView);
router.register("articles", articlesView);
router.register("articles-item", (root, params) => articleView(root, params));
router.register("glossary", glossaryView);
router.register("library", libraryView);
router.register("help", helpView);
router.register("crisis", crisisView);
router.register("card", cardView);
router.register("settings", settingsView);

/* ---------- кнопки «назад» и перегруза ---------- */
document.addEventListener("click", (e) => {
  const back = e.target.closest("[data-back]");
  if (back) router.go(back.dataset.back);
  const ov = e.target.closest("[data-open-overload]");
  if (ov) openOverload();
});

/* ---------- мобильное меню ---------- */
const side = document.querySelector("#side");
const scrim = document.querySelector("#scrim");
const menuBtn = document.querySelector("#menuBtn");

let menuUntrap = null;

function setMenu(open, restoreFocus = false) {
  side.classList.toggle("open", open);
  scrim.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  if (open) {
    menuUntrap = trapFocus(side);
    side.querySelector(".nav-i")?.focus();
  } else {
    if (menuUntrap) {
      menuUntrap();
      menuUntrap = null;
    }
    if (restoreFocus) menuBtn.focus();
  }
}
menuBtn.addEventListener("click", () => setMenu(!side.classList.contains("open")));
scrim.addEventListener("click", () => setMenu(false, true));
const maybeOpenOverload = () => {
  if (location.hash.endsWith("/overload") && document.querySelector("#overload").hidden) openOverload();
};
router.onNavigate = () => {
  setMenu(false);
  maybeOpenOverload();
};

/* ---------- тема ---------- */
document.querySelector("#themeBtn").addEventListener("click", () => {
  const order = ["light", "calm", "dark"];
  const next = order[(order.indexOf(settings.data.theme) + 1) % order.length];
  settings.save({ theme: next });
});

/* ---------- поиск ---------- */
const searchModal = document.querySelector("#search");
const searchInput = document.querySelector("#searchInput");
const searchList = document.querySelector("#searchResults");
const searchBtn = document.querySelector("#searchBtn");
let searchUntrap = null;

function openSearch() {
  searchModal.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  searchInput.value = "";
  drawResults("");
  searchUntrap = trapFocus(searchModal);
  searchInput.focus();
}
function closeSearch() {
  searchModal.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.removeAttribute("aria-activedescendant");
  document.body.style.overflow = "";
  if (searchUntrap) searchUntrap();
  searchUntrap = null;
  searchBtn.focus();
}
function drawResults(q) {
  searchInput.removeAttribute("aria-activedescendant");
  if (q.trim().length < 2) {
    searchList.innerHTML = `<p class="note" style="padding:6px 2px">${escapeHtml(ui.search.hint)}</p>`;
    return;
  }
  const res = search(q);
  if (!res.length) {
    searchList.innerHTML = `<p class="note" style="padding:6px 2px">${escapeHtml(ui.search.empty)}</p>`;
    return;
  }
  searchList.innerHTML = res
    .map(
      (r, i) => `
      <a class="s-item${i === 0 ? " active" : ""}" id="sr-${i}" role="option" aria-selected="${i === 0}" href="${escapeHtml(r.href)}"${
        r.external ? ' target="_blank" rel="noopener noreferrer"' : ""
      }>
        <span class="s-sec">${escapeHtml(ui.search.sections[r.sec] || r.sec)}</span>
        <span class="s-title">${escapeHtml(r.title)}</span>
        <span class="s-text">${escapeHtml(r.text.slice(0, 140))}</span>
      </a>`
    )
    .join("");
  searchInput.setAttribute("aria-activedescendant", "sr-0");
}
searchBtn.addEventListener("click", openSearch);
searchInput.addEventListener("input", () => drawResults(searchInput.value));
searchModal.addEventListener("click", (e) => {
  if (e.target === searchModal) closeSearch();
});
searchList.addEventListener("click", () => closeSearch());

function activeResult() {
  return searchList.querySelector(".s-item.active") || searchList.querySelector(".s-item");
}

function moveActive(delta) {
  const items = [...searchList.querySelectorAll(".s-item")];
  if (!items.length) return;
  let i = items.findIndex((el) => el.classList.contains("active"));
  if (i === -1) i = delta > 0 ? -1 : 0;
  i = (i + delta + items.length) % items.length;
  items.forEach((el, j) => {
    const on = j === i;
    el.classList.toggle("active", on);
    el.setAttribute("aria-selected", String(on));
  });
  searchInput.setAttribute("aria-activedescendant", items[i].id);
  items[i].scrollIntoView({ block: "nearest" });
}

searchList.addEventListener("mouseover", (e) => {
  const a = e.target.closest(".s-item");
  if (!a) return;
  searchList.querySelectorAll(".s-item").forEach((el) => el.classList.toggle("active", el === a));
});

document.addEventListener("keydown", (e) => {
  const isSearchKey = (e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey);
  if (isSearchKey) {
    e.preventDefault();
    searchModal.hidden ? openSearch() : closeSearch();
    return;
  }
  if (searchModal.hidden) return;
  if (e.key === "Escape") closeSearch();
  if (e.key === "ArrowDown") {
    e.preventDefault();
    moveActive(1);
  }
  if (e.key === "ArrowUp") {
    e.preventDefault();
    moveActive(-1);
  }
  if (e.key === "Enter") {
    const target = activeResult();
    if (target) {
      closeSearch();
      if (target.target === "_blank") window.open(target.href, "_blank", "noopener");
      else location.hash = target.getAttribute("href");
    }
  }
});

/* ---------- перегруз ---------- */
const ov = document.querySelector("#overload");
const ovAction = document.querySelector("#ovAction");
const ovStepNum = document.querySelector("#ovStepNum");
const ovLead = document.querySelector("#ovLead");
const ovDone = document.querySelector("#ovDone");
const ovSkip = document.querySelector("#ovSkip");
let ovIdx = 0;
let ovFinished = false;
let ovSteps = [...ui.overload.steps];

function buildOvSteps() {
  const plan = storage.get("plan", []).filter((x) => typeof x === "string" && x.trim()).slice(0, 4);
  const steps = [...ui.overload.steps];
  if (plan.length) steps.push({ plan });
  return steps;
}

function drawOv() {
  const step = ovSteps[ovIdx];
  if (typeof step === "string") {
    ovAction.textContent = step;
  } else {
    ovAction.innerHTML =
      '<span class="ov-plan-h">Из вашего плана</span><ul class="ov-plan">' +
      step.plan.map((p) => `<li>${escapeHtml(p)}</li>`).join("") +
      "</ul>";
  }
  ovStepNum.textContent = ui.overload.step(ovIdx + 1, ovSteps.length);
  document.querySelectorAll("#ovDots i").forEach((d, i) => d.classList.toggle("on", i === ovIdx));
  ovFinished = false;
  ovDone.textContent = ui.overload.done;
  ovSkip.textContent = ui.overload.skip;
  ovSkip.hidden = false;
  ovLead.innerHTML = ui.overload.lead;
}

function finishOv() {
  ovFinished = true;
  ovLead.textContent = ui.overload.finishedLead;
  ovAction.textContent = ui.overload.finishedAction;
  ovStepNum.textContent = ui.overload.finishedStep;
  ovDone.textContent = ui.overload.again;
  ovSkip.hidden = true;
  document.querySelectorAll("#ovDots i").forEach((d) => d.classList.remove("on"));
}

let ovUntrap = null;

function openOverload() {
  ovSteps = buildOvSteps();
  ovIdx = 0;
  drawOv();
  ov.hidden = false;
  document.body.style.overflow = "hidden";
  ovUntrap = trapFocus(ov);
  ovDone.focus();
}

function closeOverload() {
  ov.hidden = true;
  document.body.style.overflow = "";
  if (ovUntrap) ovUntrap();
  ovUntrap = null;
  const back = window.matchMedia("(max-width:980px)").matches
    ? document.querySelector("#overloadBtn2")
    : document.querySelector("#overloadBtn");
  back?.focus();
}

/* ---------- предложение заполнить план при первом запуске ---------- */
const intro = document.querySelector("#planIntro");
const introPlan = document.querySelector("#introPlan");
const introState = document.querySelector("#introState");
let introUntrap = null;

function closeIntro() {
  intro.hidden = true;
  document.body.style.overflow = "";
  if (introUntrap) introUntrap();
  introUntrap = null;
  document.querySelector("#main").focus({ preventScroll: true });
}

function maybeShowIntro() {
  const plan = storage.get("plan", []);
  if (plan.length || storage.get("planPromptSeen", false)) return;
  if (!document.querySelector("#overload").hidden) return;
  if (location.hash.includes("/crisis")) return;
  intro.hidden = false;
  document.body.style.overflow = "hidden";
  introUntrap = trapFocus(intro);
  introPlan.focus();
}

document.querySelector("#introSave").addEventListener("click", () => {
  const lines = introPlan.value
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 4);
  if (!lines.length) {
    introState.textContent = "Добавьте хотя бы одну строку или нажмите «Пропустить».";
    return;
  }
  storage.set("plan", lines);
  storage.set("planPromptSeen", true);
  closeIntro();
  notice("План сохранён. Он появится последним шагом в режиме перегруза.");
});

document.querySelector("#introSkip").addEventListener("click", () => {
  storage.set("planPromptSeen", true);
  closeIntro();
});

document.querySelector("#introCrisis").addEventListener("click", () => closeIntro());

document.querySelector("#overloadBtn").addEventListener("click", openOverload);
document.querySelector("#overloadBtn2").addEventListener("click", openOverload);

ovDone.addEventListener("click", () => {
  if (ovFinished) {
    ovSteps = buildOvSteps();
    ovIdx = 0;
    drawOv();
    return;
  }
  if (ovIdx < ovSteps.length - 1) {
    ovIdx++;
    drawOv();
  } else {
    finishOv();
  }
});

ovSkip.addEventListener("click", () => {
  if (ovIdx < ovSteps.length - 1) {
    ovIdx++;
    drawOv();
  } else {
    finishOv();
  }
});

document.querySelector("#ovExit").addEventListener("click", () => {
  closeOverload();
  router.go("home");
});

document.querySelector("#ovCrisis").addEventListener("click", () => {
  closeOverload();
  router.go("crisis");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !intro.hidden) closeIntro();
  if (e.key === "Escape" && !ov.hidden) closeOverload();
  if (e.key === "Escape" && side.classList.contains("open")) setMenu(false, true);
});

/* ---------- верхняя панель при скролле ---------- */
const topbar = document.querySelector(".topbar");
window.addEventListener("scroll", () => topbar.classList.toggle("stuck", window.scrollY > 4), { passive: true });

/* ---------- состояние хранилища ---------- */
const storageNote = document.querySelector("#storageNote");
if (!storage.available()) {
  storageNote.textContent = ui.footer.storageBad;
  storageNote.style.color = "var(--alarm)";
} else {
  storageNote.textContent = ui.footer.storageOk;
}
document.querySelector("#footNote").textContent = ui.footer.note;
document.querySelector("#footLimits").textContent = ui.footer.limits;

window.addEventListener("storage-full", () => notice(ui.footer.storageFull, "alarm"));

/* ---------- офлайн-режим и обновления ---------- */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const updateBar = document.querySelector("#updateBar");
  const updateBtn = document.querySelector("#updateBtn");
  const updateLater = document.querySelector("#updateLater");
  let swRegistration = null;
  let updateRequested = false;

  const showUpdate = () => {
    if (!navigator.serviceWorker.controller || !updateBar) return;
    try {
      if (sessionStorage.getItem("tiho:updateLater") === "1") return;
    } catch {
      /* приватный режим может запрещать sessionStorage */
    }
    updateBar.hidden = false;
  };

  updateBtn?.addEventListener("click", () => {
    if (!swRegistration?.waiting) return;
    updateRequested = true;
    updateBtn.disabled = true;
    updateBtn.textContent = "Обновляю…";
    swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
  });
  updateLater?.addEventListener("click", () => {
    updateBar.hidden = true;
    try {
      sessionStorage.setItem("tiho:updateLater", "1");
    } catch {
      /* noop */
    }
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (updateRequested) location.reload();
  });

  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("./sw.js");
      swRegistration = reg;
      if (reg.waiting) showUpdate();
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed") showUpdate();
        });
      });
    } catch {
      /* офлайн-режим не критичен: приложение работает и без него */
    }
  });
}

router.start();
maybeOpenOverload();
if (document.querySelector("#overload").hidden) maybeShowIntro();
