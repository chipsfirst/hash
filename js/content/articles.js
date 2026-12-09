import { selfArticles } from "./articles-1-self.js";
import { energyArticles } from "./articles-2-energy.js";
import { maskingArticles } from "./articles-3-masking.js";
import { bodyArticles } from "./articles-4-body.js";
import { peopleArticles } from "./articles-5-people.js";
import { execArticles } from "./articles-6-exec.js";
import { gapArticles } from "./articles-7-gaps.js";

export const topics = [
  "Понимание себя",
  "Энергия и перегрузка",
  "Маскинг и узнавание",
  "Тело и здоровье",
  "Общение и близкие",
  "Функции и время"
];

export const articles = [
  ...selfArticles,
  ...energyArticles,
  ...maskingArticles,
  ...bodyArticles,
  ...peopleArticles,
  ...execArticles,
  ...gapArticles
];
