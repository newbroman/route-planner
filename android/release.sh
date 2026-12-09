#!/usr/bin/env bash
# Builds the signed release bundle for Google Play and a signed APK.
# Output: ~/Downloads/apks/   Log: ~/logs/YYYY-MM/
set -uo pipefail
cd "$(dirname "$0")"
fail() { echo "release: $*" >&2; exit 1; }
[ -f "$HOME/keys/route-planner/signing.properties" ] || fail "no signing key yet: run ./setup-key.sh first"
command -v java >/dev/null || fail "no JDK: sudo apt install openjdk-17-jdk"
: "${ANDROID_HOME:=$HOME/Android/Sdk}"
export ANDROID_HOME
[ -d "$ANDROID_HOME/platforms/android-36" ] || fail "Android SDK platform 36 not found under $ANDROID_HOME (see android/README.md, 'Android SDK')"
LOGDIR="$HOME/logs/$(date +%Y-%m)"; OUT="$HOME/Downloads/apks"
mkdir -p "$LOGDIR" "$OUT"
LOG="$LOGDIR/route-planner-build-$(date +%Y%m%d-%H%M%S).log"
./gradlew --no-daemon :app:bundleRelease :app:assembleRelease 2>&1 | tee "$LOG"
rc=${PIPESTATUS[0]}
[ "$rc" -eq 0 ] || fail "build failed (exit $rc), log: $LOG"
VER=$(sed -n 's/.*versionName = "\(.*\)".*/\1/p' app/build.gradle.kts | head -1)
CODE=$(sed -n 's/.*versionCode = \([0-9]*\).*/\1/p' app/build.gradle.kts | head -1)
AAB=app/build/outputs/bundle/release/app-release.aab
APK=app/build/outputs/apk/release/app-release.apk
[ -f "$APK" ] || fail "build finished but the APK is unsigned: check ~/keys/route-planner/signing.properties"
jarsigner -verify "$AAB" 2>/dev/null | grep -q "jar verified" || fail "the bundle is not signed"
cp "$AAB" "$OUT/route-planner-$VER-$CODE.aab" || fail "could not copy the bundle to $OUT"
cp "$APK" "$OUT/route-planner-$VER-$CODE.apk" || fail "could not copy the APK to $OUT"
echo "release: wrote $OUT/route-planner-$VER-$CODE.aab (upload this to Play) and .apk"
echo "release: log $LOG"
