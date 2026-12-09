#!/usr/bin/env python3
"""Собирает автономный tiho.html и хешированные файлы для index.html.

Нужен потому, что браузеры блокируют ES-модули на file:// — страница,
открытая двойным щелчком, остаётся пустой.

Исходники интерфейса: index.template.html и sw.template.js. При сборке
подставляются имена app.<hash>.js и app.<hash>.css, поэтому старый
service worker не может отдать старый файл под новым именем.
"""
from pathlib import Path
import hashlib
import os
import re
import shutil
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


def minify(text: str, loader: str) -> str:
    """Минифицирует через esbuild, если он есть. Без него сборка тоже работает."""
    exe = os.environ.get("ESBUILD") or shutil.which("esbuild")
    if not exe:
        return text
    try:
        proc = subprocess.run(
            [exe, "--minify", "--charset=utf8", "--loader=" + loader],
            input=text,
            text=True,
            capture_output=True,
            check=False,
        )
    except OSError:
        return text
    if proc.returncode != 0 or not proc.stdout.strip():
        print(f"предупреждение: esbuild не смог сжать {loader}, оставляю как есть", file=sys.stderr)
        return text
    return proc.stdout


def build() -> Path:
    check = subprocess.run([sys.executable, str(ROOT / "tools" / "check.py")], cwd=ROOT)
    if check.returncode != 0:
        raise SystemExit("Сборка остановлена: проверки не пройдены.")

    template = (ROOT / "index.template.html").read_text(encoding="utf-8")
    css = (ROOT / "css" / "app.css").read_text(encoding="utf-8")

    parts = []
    for rel in ORDER:
        parts.append(f"/* ===== {rel} ===== */\n" + strip_module_syntax((ROOT / rel).read_text(encoding="utf-8")))

    bundle = "(function(){\n'use strict';\n" + "\n\n".join(parts) + "\n})();"
    bundle = minify(bundle, "js")
    css = minify(css, "css")

    digest = hashlib.sha256((bundle + "\n" + css).encode("utf-8")).hexdigest()[:12]
    bundle_name = f"app.{digest}.js"
    style_name = f"app.{digest}.css"

    (ROOT / bundle_name).write_text(bundle, encoding="utf-8")
    (ROOT / style_name).write_text(css, encoding="utf-8")

    for old in ROOT.glob("app.*.js"):
        if re.fullmatch(r"app\.[0-9a-f]{12}\.js", old.name) and old.name != bundle_name:
            old.unlink()
    for old in ROOT.glob("app.*.css"):
        if re.fullmatch(r"app\.[0-9a-f]{12}\.css", old.name) and old.name != style_name:
            old.unlink()
    (ROOT / "app.bundle.js").unlink(missing_ok=True)

    index = template.replace("__BUNDLE__", "./" + bundle_name).replace("__STYLE__", "./" + style_name)
    (ROOT / "index.html").write_text(index, encoding="utf-8")

    sw_template = (ROOT / "sw.template.js").read_text(encoding="utf-8")
    sw = (
        sw_template.replace("__HASH__", digest)
        .replace("__BUNDLE__", "./" + bundle_name)
        .replace("__STYLE__", "./" + style_name)
    )
    (ROOT / "sw.js").write_text(sw, encoding="utf-8")

    html = template.replace(
        '<link rel="stylesheet" href="__STYLE__">',
        "<style>\n" + css + "\n</style>",
    )
    html = html.replace('<link rel="preload" href="__BUNDLE__" as="script">\n', "")
    html = html.replace(
        '<script src="__BUNDLE__" defer></script>',
        "<script>\n" + bundle + "\n</script>",
    )
    out = ROOT / "tiho.html"
    out.write_text(html, encoding="utf-8")
    return out


if __name__ == "__main__":
    path = build()
    print(f"собрано: {path} ({path.stat().st_size // 1024} КБ)")
