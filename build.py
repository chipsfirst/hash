#!/usr/bin/env python3
"""Собирает автономный tiho.html из модульных исходников.

Нужен потому, что браузеры блокируют ES-модули на file:// — страница,
открытая двойным щелчком, остаётся пустой. Модульная версия (index.html)
требует локального сервера; собранный файл работает без него.
"""
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).parent
ORDER = [
    "js/storage.js",
    "js/core.js",
    "js/strings.js",
    "js/content/scenarios.js",
    "js/content/tips.js",
    "js/content/facts.js",
    "js/content/glossary.js",
    "js/content/state.js",
    "js/content/library.js",
    "js/content/phrases.js",
    "js/content/home.js",
    "js/content/articles-1-self.js",
    "js/content/articles-2-energy.js",
    "js/content/articles-3-masking.js",
    "js/content/articles-4-body.js",
    "js/content/articles-5-people.js",
    "js/content/articles-6-exec.js",
    "js/content/articles-7-gaps.js",
    "js/content/articles.js",
    "js/content/article-summaries.js",
    "js/search.js",
    "js/router.js",
    "js/views/home.js",
    "js/views/scenarios.js",
    "js/views/tips.js",
    "js/views/conditions.js",
    "js/views/phrases.js",
    "js/views/journal.js",
    "js/views/state.js",
    "js/views/practices.js",
    "js/views/focus.js",
    "js/views/facts.js",
    "js/views/articles.js",
    "js/views/glossary.js",
    "js/views/library.js",
    "js/views/help.js",
    "js/views/crisis.js",
    "js/views/card.js",
    "js/views/settings.js",
    "js/main.js",
]

IMPORT_RE = re.compile(r'^\s*import\s+[^;]+;\s*$', re.MULTILINE)
EXPORT_RE = re.compile(r'^\s*export\s+(const|let|var|function|class|async)\b', re.MULTILINE)


def strip_module_syntax(code: str) -> str:
    code = IMPORT_RE.sub("", code)
    code = EXPORT_RE.sub(r"\1", code)
    return code


def build() -> Path:
    check = subprocess.run([sys.executable, str(ROOT / "tools" / "check.py")], cwd=ROOT)
    if check.returncode != 0:
        raise SystemExit("Сборка остановлена: проверки не пройдены.")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css/app.css").read_text(encoding="utf-8")

    html = html.replace(
        '<link rel="stylesheet" href="./css/app.css">',
        "<style>\n" + css + "\n</style>",
    )
    html = html.replace('<link rel="manifest" href="./manifest.webmanifest">\n', "")

    parts = []
    for rel in ORDER:
        parts.append(f"/* ===== {rel} ===== */\n" + strip_module_syntax((ROOT / rel).read_text(encoding="utf-8")))

    bundle = "(function(){\n'use strict';\n" + "\n\n".join(parts) + "\n})();"

    html = html.replace(
        '<script type="module" src="./js/main.js"></script>',
        "<script>\n" + bundle + "\n</script>",
    )

    out = ROOT / "tiho.html"
    out.write_text(html, encoding="utf-8")
    return out


if __name__ == "__main__":
    path = build()
    print(f"собрано: {path} ({path.stat().st_size // 1024} КБ)")
