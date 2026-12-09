import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const base = process.env.BASE_URL || "http://127.0.0.1:8000";
const browser = await chromium.launch();
const pageErrors = [];

async function open(path, viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on("pageerror", (error) => pageErrors.push(`${path}: ${error.message}`));
  await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("h1");
  return page;
}

async function axe(page, name) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  const bad = result.violations.filter((v) => ["serious", "critical"].includes(v.impact));
  assert.equal(
    bad.length,
    0,
    `${name}: ${bad.map((v) => `${v.id} (${v.nodes.length})`).join(", ")}`
  );
}

try {
  const home = await open("/index.html#/home");
  assert.equal(await home.locator("h1").innerText(), "Тихо");
  assert.equal(await home.locator(".tile").count(), 2, "на главной две плитки");
  assert.equal(await home.locator(".nav-group").count(), 4, "четыре группы меню");
  const perf = await home.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    return {
      resources: resources.length,
      scripts: resources.filter((r) => r.name.includes(".js")).length
    };
  });
  assert.ok(perf.resources <= 5, `ресурсов на старте: ${perf.resources}`);
  assert.equal(perf.scripts, 1, "один JS-файл на старте");
  await axe(home, "home");

  await home.goto(`${base}/index.html#/articles/sensory`, { waitUntil: "domcontentloaded" });
  await home.waitForSelector(".article-short");
  assert.equal(await home.locator(".article-short li").count(), 3);
  const speakCount = await home.locator("#artSpeak").count();
  const speechApi = await home.evaluate(() => "speechSynthesis" in window);
  assert.ok(speakCount === 1 || !speechApi, "кнопка озвучки есть, если браузер умеет речь");
  assert.ok((await home.locator(".article-src a").count()) > 0, "есть источники");
  await axe(home, "article");

  await home.goto(`${base}/index.html#/settings`, { waitUntil: "domcontentloaded" });
  await home.waitForSelector(".check-row");
  assert.ok((await home.locator("[data-show-section]").count()) >= 10);
  await axe(home, "settings");

  const mobile = await open("/index.html#/home", { width: 390, height: 844 });
  const dims = await mobile.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth
  }));
  assert.equal(dims.scroll, dims.client, "нет горизонтального переполнения на 390");
  assert.match(await mobile.locator("#overloadBtn2").innerText(), /перегруз/i);

  await mobile.goto(`${base}/index.html#/settings`, { waitUntil: "domcontentloaded" });
  await mobile.waitForSelector(".check-row");
  const settingsDims = await mobile.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth
  }));
  assert.equal(settingsDims.scroll, settingsDims.client, "настройки без переполнения на 390");

  const testsContext = await browser.newContext();
  const tests = await testsContext.newPage();
  await tests.goto(`${base}/test.html`, { waitUntil: "domcontentloaded" });
  await tests.waitForSelector(".sum");
  assert.match(await tests.locator(".sum").innerText(), /Пройдено 37 из 37/);

  assert.deepEqual(pageErrors, [], "нет ошибок на страницах");
  console.log("UI-проверки пройдены: главная, статья, настройки, 390 px, 37/37, axe.");
} finally {
  await browser.close();
}
