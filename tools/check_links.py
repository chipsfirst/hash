#!/usr/bin/env python3
"""Проверяет внешние ссылки из контента. 403/405/429 считаются защитой от ботов."""
from __future__ import annotations

import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
URL_RE = re.compile(r"https?://[^\s\"'<>)]+")
BAD = {404, 410}
SOFT = {400, 401, 403, 405, 429, 500, 502, 503, 504}
UA = "TihoLinkCheck/1.0 (+https://github.com/chipsfirst/hash)"


def urls() -> list[str]:
    found: set[str] = set()
    for path in sorted((ROOT / "js" / "content").glob("*.js")):
        found.update(URL_RE.findall(path.read_text(encoding="utf-8")))
    return sorted(found)


def check(url: str) -> int:
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status
    except urllib.error.HTTPError as exc:
        return exc.code
    except Exception:
        return 0


def main() -> int:
    bad: list[tuple[str, int]] = []
    soft: list[tuple[str, int]] = []
    all_urls = urls()
    with ThreadPoolExecutor(max_workers=8) as pool:
        checked = list(pool.map(lambda url: (url, check(url)), all_urls))
    for url, code in checked:
        if code in BAD:
            bad.append((url, code))
        elif code == 0 or code in SOFT:
            soft.append((url, code))
    for url, code in soft:
        print(f"предупреждение: {code} {url}")
    for url, code in bad:
        print(f"битая ссылка: {code} {url}")
    if bad:
        print(f"Проверено {len(all_urls)} ссылок, битых: {len(bad)}")
        return 1
    print(f"Проверено {len(all_urls)} ссылок, битых нет (предупреждений: {len(soft)})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
