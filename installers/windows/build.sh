#!/bin/bash
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
BUILD="$HERE/build"
DIST="$HERE/dist"

rm -rf "$BUILD" "$DIST"
mkdir -p "$BUILD" "$DIST"

cp "$HERE/launcher/main.go" "$BUILD/main.go"
cp "$HERE/launcher/go.mod" "$BUILD/go.mod"
cp "$ROOT/tiho.html" "$BUILD/tiho.html"

(
  cd "$BUILD"
  GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build \
    -trimpath \
    -ldflags "-H windowsgui -s -w" \
    -o Tiho.exe .
)

sips -z 256 256 "$ROOT/icons/icon-512.png" --out "$BUILD/icon-256.png" >/dev/null
python3 - "$BUILD/icon-256.png" "$BUILD/icon.ico" <<'PY'
import struct
import sys

png = open(sys.argv[1], "rb").read()
header = struct.pack("<HHH", 0, 1, 1)
entry = struct.pack("<BBBBHHII", 0, 0, 0, 0, 1, 32, len(png), 22)
open(sys.argv[2], "wb").write(header + entry + png)
PY

cp "$HERE/tiho.nsi" "$BUILD/tiho.nsi"
if command -v makensis >/dev/null 2>&1; then
  (
    cd "$BUILD"
    makensis tiho.nsi
  )
  mv "$BUILD/Tiho-Setup-1.1.0.exe" "$DIST/"
  echo "Installer: $DIST/Tiho-Setup-1.1.0.exe"
else
  echo "makensis не найден: Tiho.exe собран, установщик пока не создан"
fi

echo "Launcher: $BUILD/Tiho.exe"
ls -lh "$BUILD/Tiho.exe" "$DIST" 2>/dev/null || true
