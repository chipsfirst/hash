import { settings } from "./core.js";

export const router = {
  routes: {},
  current: "home",
  onNavigate: null,

  register(path, view) {
    this.routes[path] = view;
  },

  go(path, replace = false) {
    const hash = "#/" + path;
    if (location.hash === hash) {
      this.render();
      return;
    }
    if (replace) location.replace(hash);
    else location.hash = hash;
  },

  parse() {
    const raw = location.hash.replace(/^#\/?/, "").trim();
    const parts = raw.split("/");
    const base = parts[0] || "home";
    const params = parts.slice(1);
    const isSub = this.routes[base] && params.length > 0;
    const path = isSub && this.routes[base + "-item"] ? base + "-item" : base;
    return { path: path || "home", params };
  },

  render() {
    const { path, params } = this.parse();
    const base = path.replace(/-item$/, "");
    const hidden = Array.isArray(settings.data.hiddenSections) ? settings.data.hiddenSections : [];
    if (base !== "home" && base !== "settings" && hidden.includes(base)) {
      location.replace("#/home");
      return;
    }
    const view = this.routes[path] || this.routes.home;
    this.current = this.routes[path] ? path : "home";
    const main = document.querySelector("#main");
    main.innerHTML = "";
    this._cleanup = null;
    try {
      const cleanup = view(main, params);
      if (typeof cleanup === "function") this._cleanup = cleanup;
    } catch (err) {
      console.error("Не удалось открыть экран:", err);
      main.innerHTML =
        '<div class="card"><h2>Экран не открылся</h2>' +
        "<p>Что-то сломалось при отрисовке. Данные не потеряны — вернитесь на главную.</p>" +
        '<div class="row tight"><a class="btn" href="#/home">На главную</a></div>' +
        '<p class="note">Подробности — в консоли браузера.</p></div>';
    }
    this.updateNav();
    document.title = (main.querySelector("h1")?.textContent || "Тихо") + " — Тихо";
    if (!location.hash.startsWith("#/home")) window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  },

  updateNav() {
    document.querySelectorAll(".nav-i").forEach((a) => {
      const active = a.getAttribute("href") === "#/" + this.current;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const current = document.querySelector(".nav-i.active");
    if (current) {
      const group = current.closest(".nav-group");
      if (group && !group.classList.contains("open")) {
        group.classList.add("open");
        group.querySelector(".nav-g")?.setAttribute("aria-expanded", "true");
      }
    }
    const crumb = document.querySelector("#crumb");
    const active = document.querySelector(".nav-i.active");
    const crumbMap = {
      "articles-item": "Статьи",
      "scenarios-item": "Сценарии",
      crisis: "Срочная помощь",
      card: "Для близкого"
    };
    if (crumb) crumb.textContent = active ? active.textContent.trim() : crumbMap[this.current] || "Тихо";
  },

  start() {
    window.addEventListener("hashchange", () => {
      if (typeof this._cleanup === "function") this._cleanup();
      this.render();
      if (this.onNavigate) this.onNavigate();
    });
    if (!location.hash) location.replace("#/home");
    this.render();
  }
};
