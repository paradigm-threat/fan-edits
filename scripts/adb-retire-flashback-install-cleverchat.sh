#!/usr/bin/env bash
# Phase 9: uninstall legacy Flashback APK on all adb devices; optionally install CleverChat.
# Usage:
#   CLEVERCHAT_APK=/path/to/clevertree-app.apk ./scripts/adb-retire-flashback-install-cleverchat.sh
set -euo pipefail

PKG_OLD=com.flashback.repository
CLEVERCHAT_APK="${CLEVERCHAT_APK:-}"

mapfile -t SERIALS < <(adb devices | awk 'NR>1 && $2=="device"{print $1}')
if [[ ${#SERIALS[@]} -eq 0 ]]; then
  echo "No adb devices online." >&2
  adb devices -l >&2
  exit 1
fi

for SER in "${SERIALS[@]}"; do
  MODEL="$(adb -s "$SER" shell getprop ro.product.model 2>/dev/null | tr -d '\r' || true)"
  echo "=== $SER ($MODEL) ==="
  if adb -s "$SER" shell pm path "$PKG_OLD" >/dev/null 2>&1; then
    echo "uninstall $PKG_OLD"
    adb -s "$SER" uninstall "$PKG_OLD" || true
  else
    echo "no $PKG_OLD installed"
  fi
  if [[ -n "$CLEVERCHAT_APK" && -f "$CLEVERCHAT_APK" ]]; then
    echo "install $CLEVERCHAT_APK"
    adb -s "$SER" install -r "$CLEVERCHAT_APK"
  else
    echo "skip CleverChat install (set CLEVERCHAT_APK=...)"
  fi
  echo "PASS device=$SER model=$MODEL"
done

echo "Done. Smoke-test #flashback on each device manually."
