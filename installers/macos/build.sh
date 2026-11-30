#!/bin/bash
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
BUILD="$HERE/build"
DIST="$HERE/dist"
APP="$BUILD/Tiho.app"
ICONSET="$BUILD/AppIcon.iconset"
DMG_ROOT="$BUILD/dmg"

rm -rf "$BUILD" "$DIST"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$ICONSET" "$DIST"

cp "$HERE/Info.plist" "$APP/Contents/Info.plist"
cp "$ROOT/tiho.html" "$APP/Contents/Resources/tiho.html"

swiftc -parse-as-library -O \
  -framework AppKit \
  -framework WebKit \
  -framework Network \
  -o "$APP/Contents/MacOS/Tiho" \
  "$HERE/TihoApp.swift"

while read -r size name; do
  sips -z "$size" "$size" "$ROOT/icons/icon-512.png" --out "$ICONSET/$name" >/dev/null
done <<'ICONS'
16 icon_16x16.png
32 icon_16x16@2x.png
32 icon_32x32.png
64 icon_32x32@2x.png
128 icon_128x128.png
256 icon_128x128@2x.png
256 icon_256x256.png
512 icon_256x256@2x.png
512 icon_512x512.png
1024 icon_512x512@2x.png
ICONS

iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"
xattr -cr "$APP" 2>/dev/null || true
codesign --force --deep --sign - "$APP"

mkdir -p "$DMG_ROOT"
cp -R "$APP" "$DMG_ROOT/"
ln -s /Applications "$DMG_ROOT/Applications"
hdiutil create \
  -volname "Тихо" \
  -srcfolder "$DMG_ROOT" \
  -ov \
  -format UDZO \
  "$DIST/Tiho-1.1.1.dmg" >/dev/null

echo "App: $APP"
echo "DMG: $DIST/Tiho-1.1.1.dmg"
ls -lh "$DIST/Tiho-1.1.1.dmg"
