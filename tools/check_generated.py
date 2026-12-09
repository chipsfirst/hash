#!/usr/bin/env python3
"""Проверяет, что index.html и sw.js ссылаются на существующие хешированные файлы."""
from __future__ import annotations

import gzip
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []

ASSET_RE = re.compile(r"app\.([0-9a-f]{12})\.(js|css)")


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def main() -> int:
    index = read(ROOT / "index.html")
    sw = read(ROOT / "sw.js")

    for name, text in (("index.html", index), ("sw.js", sw)):
        if "__BUNDLE__" in text or "__STYLE__" in text or "__HASH__" in text:
            errors.append(f"{name}: остались плейсхолдеры сборки")

    refs = set(ASSET_RE.findall(index))
    if len(refs) != 2:
        errors.append(f"index.html: ожидались ровно js и css, найдено {sorted(refs)}")
    hashes = {h for h, _ in refs}
    if len(hashes) != 1:
        errors.append(f"index.html: разные хеши у css и js: {hashes}")

    for h, ext in refs:
        path = ROOT / f"app.{h}.{ext}"
        if not path.exists():
            errors.append(f"index.html: нет файла {path.name}")

    sw_version = re.search(r'const VERSION = "tiho-([0-9a-f]{12})";', sw)
    if not sw_version:
        errors.append("sw.js: не найдена версия tiho-<hash>")
    elif hashes and sw_version.group(1) not in hashes:
        errors.append("sw.js: версия не совпадает с хешем index.html")

    for h, ext in refs:
        if f"./app.{h}.{ext}" not in sw:
            errors.append(f"sw.js: не кэширует app.{h}.{ext}")

    js = next((ROOT / f"app.{h}.js" for h, ext in refs if ext == "js"), None)
    css = next((ROOT / f"app.{h}.css" for h, ext in refs if ext == "css"), None)
    html = ROOT / "tiho.html"
    if js and css:
        js_gz = len(gzip.compress(js.read_bytes(), compresslevel=9))
        css_gz = len(gzip.compress(css.read_bytes(), compresslevel=9))
        if js_gz > 120_000:
            errors.append(f"бюджет: js {js_gz} Б gzip > 120 КБ")
        if css_gz > 15_000:
            errors.append(f"бюджет: css {css_gz} Б gzip > 15 КБ")
        if html.exists() and html.stat().st_size > 450_000:
            errors.append(f"бюджет: tiho.html {html.stat().st_size} Б > 450 КБ")
        print(f"assets: app.{next(iter(hashes))}.*; js {js_gz} Б gzip, css {css_gz} Б gzip")

    if (ROOT / "app.bundle.js").exists():
        errors.append("app.bundle.js: остался нехешированный файл")

    if errors:
        print("Проверка сборки не пройдена:")
        for item in errors:
            print("  -", item)
        return 1
    print("Проверка сборки пройдена")
    return 0


if __name__ == "__main__":
    sys.exit(main())
