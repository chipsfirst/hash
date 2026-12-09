import { storage } from "./storage.js";

const DEFAULTS = {
  theme: "light",
  contrast: "normal",
  fs: 16.5,
  lastTimer: 25,
  simple: false,
  effects: "full",
  font: "standard",
  leading: "normal",
  reading: "wide",
  hiddenSections: [],
  homeTiles: ["scenarios", "phrases"]
};

export const settings = {
  data: { ...DEFAULTS, ...storage.get("settings", {}) },

  save(patch = {}) {
    Object.assign(this.data, patch);
    storage.set("settings", this.data);
    this.apply();
  },

  apply() {
    const d = this.data;
    const root = document.documentElement;
    root.dataset.theme = d.theme;
    root.dataset.contrast = d.contrast;
    root.dataset.simple = d.simple ? "true" : "false";
    root.dataset.effects = ["full", "reduced"].includes(d.effects) ? d.effects : "full";
    root.dataset.font = ["standard", "plain"].includes(d.font) ? d.font : "standard";
    root.dataset.leading = ["normal", "loose"].includes(d.leading) ? d.leading : "normal";
    root.dataset.reading = ["wide", "narrow"].includes(d.reading) ? d.reading : "wide";
    root.style.setProperty("--fs", d.fs + "px");
    const scale = Number(d.fs) / 16.5;
    if (Number.isFinite(scale) && scale > 0) root.style.setProperty("--text-scale", String(scale));
  }
};

export function safeLink(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : "https://" + raw;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

export const crisis = {
  get() {
    const c = storage.get("crisis", { n: "", l: "" });
    return { n: String(c.n || ""), l: safeLink(c.l) };
  },
  set(n, l) {
    storage.set("crisis", { n: String(n || "").trim(), l: safeLink(l) });
  },
  tel() {
    const n = this.get().n;
    if (!n) return "";
    return "tel:" + n.replace(/[^\d+]/g, "");
  }
};

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function fmtDate(ts) {
  return new Date(ts).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function fmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

const LABELS = {
  home: "На главную",
  scenarios: "Все сценарии",
  tips: "Советы",
  anxiety: "Тревожность",
  adhd: "СДВГ",
  library: "Библиотека",
  phrases: "Фразы",
  articles: "Все статьи"
};

export function pageHeader(title, sub, back) {
  const backHtml = back
    ? `<button class="back" type="button" data-back="${escapeHtml(back)}">← ${escapeHtml(LABELS[back] || "Назад")}</button>`
    : "";
  return (
    `<div class="page-h">${backHtml}<h1>${escapeHtml(title)}</h1></div>` +
    (sub ? `<p class="page-sub">${sub}</p>` : "")
  );
}

export function notice(text, tone = "warn") {
  const el = document.createElement("div");
  el.className = "notice" + (tone === "alarm" ? " alarm" : "");
  el.setAttribute("role", "status");
  el.innerHTML = `<span>${escapeHtml(text)}</span><button type="button" aria-label="Закрыть">×</button>`;
  el.querySelector("button").addEventListener("click", () => el.remove());
  const anchor = document.querySelector("#main");
  if (anchor) anchor.prepend(el);
  setTimeout(() => el.remove(), 9000);
  return el;
}

/* ---------- голосовое чтение ---------- */
let speakingBtn = null;

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking() {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* noop */
  }
  if (speakingBtn) {
    speakingBtn.textContent = speakingBtn.dataset.label || "Слушать";
    speakingBtn = null;
  }
}

export function speak(text, btn) {
  if (!canSpeak()) return false;
  const synth = window.speechSynthesis;
  const same = btn && speakingBtn === btn && (synth.speaking || synth.pending);
  stopSpeaking();
  if (same) return true;
  if (synth.paused) synth.resume();

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ru-RU";
  utter.rate = 0.95;
  utter.pitch = 1;

  if (btn) {
    btn.dataset.label = btn.textContent;
    btn.textContent = "Стоп";
    speakingBtn = btn;
  }

  const reset = () => {
    if (speakingBtn === btn) {
      if (btn) btn.textContent = btn.dataset.label || "Слушать";
      speakingBtn = null;
    }
  };
  utter.onend = reset;
  utter.onerror = reset;

  synth.speak(utter);
  return true;
}

/* ---------- фокус внутри модалки ---------- */
export function trapFocus(container) {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const onKey = (e) => {
    if (e.key !== "Tab") return;
    const items = [...container.querySelectorAll(selector)].filter(
      (el) => el.getClientRects().length > 0 && !el.hasAttribute("hidden")
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  container.addEventListener("keydown", onKey);
  return () => container.removeEventListener("keydown", onKey);
}
