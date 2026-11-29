#!/usr/bin/env python3
"""Проверки перед сборкой: имена, импорты, состав контента, запрещённые формулировки.

Запуск: python3 tools/check.py
Сборка (build.py) вызывает этот скрипт и останавливается, если есть ошибки.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "js" / "content"

errors: list[str] = []

TOP_RE = re.compile(r"^(?:export\s+)?(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)")
IMPORT_RE = re.compile(r'import\s+[^;]*?from\s+["\']([^"\']+)["\']')

FORBIDDEN = [
    "ты должен",
    "вы должны",
    "обязательно сделай",
    "обязательно делай",
    "снизит тревогу",
    "избавит от",
    "вылечит",
    "гарантируе",
    "за две минуты",
    "вместо врача",
    "не говори врач",
    "дотерпи",
    "потерпи",
    "возьми себя в руки",
    "просто успокойся",
    "не накручивай",
    "все так делают",
]


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def js_files() -> list[Path]:
    return sorted((ROOT / "js").rglob("*.js"))


def top_names(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for line in text.splitlines():
        m = TOP_RE.match(line)
        if m:
            counts[m.group(1)] = counts.get(m.group(1), 0) + 1
    return counts


def field_count(text: str, field: str) -> int:
    return len(re.findall(rf"\b{re.escape(field)}\s*:", text))


def check_code() -> set[str]:
    seen: dict[str, list[str]] = {}
    ordered = set()

    build_text = read(ROOT / "build.py")
    order_match = re.search(r"ORDER = \[(.*?)\]", build_text, re.S)
    if not order_match:
        errors.append("build.py: не найден список ORDER")
    else:
        for rel in re.findall(r'"([^"]+)"', order_match.group(1)):
            ordered.add(rel)
            if not (ROOT / rel).exists():
                errors.append(f"build.py: файла нет — {rel}")

    for path in js_files():
        rel = str(path.relative_to(ROOT))
        text = read(path)

        for name, count in top_names(text).items():
            if count > 1:
                errors.append(f"{rel}: имя «{name}» объявлено {count} раза в одном файле")
            seen.setdefault(name, []).append(rel)

        for m in IMPORT_RE.finditer(text):
            target = (path.parent / m.group(1)).resolve()
            if not target.exists():
                errors.append(f"{rel}: импорт не найден — {m.group(1)}")

        if ordered and rel not in ordered:
            errors.append(f"build.py: модуль не попал в сборку — {rel}")

    for name, places in seen.items():
        if len(places) > 1:
            errors.append("дубль имени «" + name + "» в сборке: " + ", ".join(places))

    return ordered


def check_content() -> None:
    if not CONTENT.exists():
        errors.append("нет папки js/content")
        return

    tips = read(CONTENT / "tips.js")
    if field_count(tips, "q") != field_count(tips, "c"):
        errors.append(
            f"tips.js: вопросов {field_count(tips, 'q')}, оговорок «когда не подходит» {field_count(tips, 'c')}"
        )
    if field_count(tips, "q") != field_count(tips, "a"):
        errors.append("tips.js: у части советов нет действия")

    scen = read(CONTENT / "scenarios.js")
    if field_count(scen, "title") != field_count(scen, "after"):
        errors.append(
            f"scenarios.js: сценариев {field_count(scen, 'title')}, блоков «после» {field_count(scen, 'after')}"
        )
    if field_count(scen, "title") != field_count(scen, "prep"):
        errors.append("scenarios.js: у части сценариев нет подготовки")

    facts = read(CONTENT / "facts.js")
    if field_count(facts, "t") != field_count(facts, "d"):
        errors.append("facts.js: у части фактов нет описания")

    gloss = read(CONTENT / "glossary.js")
    if not (
        field_count(gloss, "term") == field_count(gloss, "def") == field_count(gloss, "why")
    ):
        errors.append("glossary.js: у части терминов нет определения или пояснения")

    lib = read(CONTENT / "library.js")
    if not (field_count(lib, "t") == field_count(lib, "d") == field_count(lib, "u")):
        errors.append("library.js: у части ссылок нет описания или адреса")

    phrases = read(CONTENT / "phrases.js")
    if field_count(phrases, "cat") < 5:
        errors.append("phrases.js: меньше пяти групп фраз")

    for path in sorted(CONTENT.glob("*.js")) + [ROOT / "js" / "strings.js"]:
        text = read(path)
        low = text.lower()
        for phrase in FORBIDDEN:
            if phrase in low:
                for i, line in enumerate(text.splitlines(), 1):
                    if phrase in line.lower():
                        errors.append(f"{path.relative_to(ROOT)}:{i}: запрещённая формулировка «{phrase}»")
                        break


def check_manifest() -> None:
    path = ROOT / "manifest.webmanifest"
    try:
        manifest = json.loads(read(path))
    except Exception as exc:  # noqa: BLE001 — нужен любой сбой разбора
        errors.append(f"manifest: не разбирается ({exc})")
        return

    for icon in manifest.get("icons", []):
        src = str(icon.get("src", "")).lstrip("./")
        if src and not (ROOT / src).exists():
            errors.append(f"manifest: нет файла иконки {icon.get('src')}")

    for shortcut in manifest.get("shortcuts", []):
        if "#/" not in str(shortcut.get("url", "")):
            errors.append(f"manifest: ярлык без маршрута — {shortcut.get('name')}")


def main() -> int:
    check_code()
    check_content()
    check_manifest()

    if errors:
        print("Проверки не пройдены:")
        for item in errors:
            print("  -", item)
        return 1

    print(f"Проверки пройдены: модулей {len(js_files())}, файлов контента {len(list(CONTENT.glob('*.js')))}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
