import { scenarios } from "./content/scenarios.js";
import { tips } from "./content/tips.js";
import { facts } from "./content/facts.js";
import { glossary } from "./content/glossary.js";
import { library } from "./content/library.js";
import { phraseGroups } from "./content/phrases.js";
import { articles } from "./content/articles.js";

function norm(s) {
  return String(s).toLowerCase().replace(/ё/g, "е").trim();
}

export function buildIndex() {
  const items = [];

  scenarios.forEach((s) =>
    items.push({
      sec: "Сценарии",
      title: s.title,
      text: s.intro + " " + s.prep.join(" ") + " " + s.after.join(" "),
      href: "#/scenarios/" + s.id
    })
  );

  tips.forEach((t) =>
    items.push({
      sec: "Советы",
      title: t.q,
      text: t.a + " " + t.c,
      href: "#/tips"
    })
  );

  facts.forEach((f) => items.push({ sec: "Факты", title: f.t, text: f.d + " " + (f.src?.label || ""), href: "#/facts" }));

  glossary.forEach((g) =>
    items.push({ sec: "Словарь", title: g.term, text: g.full + " " + g.def + " " + g.why, href: "#/glossary" })
  );

  library.forEach((sec) =>
    sec.items.forEach((i) =>
      items.push({ sec: "Библиотека", title: i.t, text: i.d, href: i.u, external: true })
    )
  );

  articles.forEach((a) =>
    items.push({ sec: "Статьи", title: a.title, text: a.intro + " " + a.body.join(" "), href: "#/articles/" + a.id })
  );

  phraseGroups.forEach((g) =>
    g.items.forEach((p) => items.push({ sec: "Фразы", title: p, text: g.cat, href: "#/phrases" }))
  );

  return items.map((i) => ({ ...i, nTitle: norm(i.title), nText: norm(i.text) }));
}

let index = null;

function getIndex() {
  if (!index) index = buildIndex();
  return index;
}

export function search(query, limit = 12) {
  const q = norm(query);
  if (q.length < 2) return [];
  const words = q.split(/\s+/).filter(Boolean);

  return getIndex()
    .map((item) => {
      let score = 0;
      for (const w of words) {
        if (item.nTitle.includes(w)) score += 6;
        if (item.nText.includes(w)) score += 2;
      }
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.item);
}
