#!/usr/bin/env python3
"""Рисует иконки приложения без внешних зависимостей.

Нужен, чтобы манифест был валидным: Chrome не предлагает установку без
иконки 192 и 512 пикселей. Запуск: python3 tools/make_icons.py
"""
import math
import struct
import zlib
from pathlib import Path

BG = (23, 59, 52)
FG = (242, 246, 243)
ACC = (217, 178, 106)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"


def chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def pixel(x: float, y: float, size: int) -> tuple:
    cx = cy = size / 2
    d = math.hypot(x - cx, y - cy)
    r_out = size * 0.34
    r_in = size * 0.275
    dot = size * 0.062
    if d <= dot:
        return ACC
    if r_in <= d <= r_out:
        return FG
    return BG


def render(size: int, ss: int = 3) -> bytes:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            r = g = b = 0
            for sy in range(ss):
                for sx in range(ss):
                    px = pixel(x + (sx + 0.5) / ss, y + (sy + 0.5) / ss, size)
                    r += px[0]
                    g += px[1]
                    b += px[2]
            n = ss * ss
            raw += bytes((r // n, g // n, b // n, 255))

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )


SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Тихо">
  <rect width="512" height="512" rx="96" fill="#173B34"/>
  <circle cx="256" cy="256" r="174" fill="none" stroke="#F2F6F3" stroke-width="34"/>
  <circle cx="256" cy="256" r="32" fill="#D9B26A"/>
</svg>
"""


def main() -> None:
    OUT.mkdir(exist_ok=True)
    (OUT / "icon.svg").write_text(SVG, encoding="utf-8")
    for size in (192, 512):
        path = OUT / f"icon-{size}.png"
        path.write_bytes(render(size))
        print(f"{path.relative_to(ROOT)} — {path.stat().st_size // 1024} КБ")


if __name__ == "__main__":
    main()
