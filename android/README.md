# Whichway: Android wrapper

A small Kotlin app that bundles the web app (`../index.html`, Leaflet and the icons) into the APK and shows it in a WebView, the same pattern as the Polski wrapper. The page is served from the stable origin `https://appassets.androidplatform.net`, so saved journeys in `localStorage` persist. Map tiles, routing and place search need a connection.

- Package: `io.github.newbroman.whichway` (debug builds add `.debug` so they install beside the Play build). The Kotlin source namespace stays `io.github.newbroman.routeplanner`.
- Targets Android 16 (API 36), which Google Play requires for new apps. Minimum Android 7 (API 24).
- App name: Whichway (`app_name` in `app/src/main/res/values/strings.xml`). The repo, package and key folder keep the original `route-planner` name.
- `sync-assets.sh` runs before every build and copies the current web app into the APK, so the wrapper cannot ship a stale page. Do not edit `app/src/main/assets/` by hand (it is not in git).
- Links that leave the app (the Google Maps hand-off, map credits) open in the phone's own apps.

## One-time setup on the build machine

```bash
mkdir -p ~/projects ~/logs/$(date +%Y-%m)
git clone https://github.com/newbroman/route-planner ~/projects/route-planner
sudo apt install -y openjdk-17-jdk unzip
```

Android SDK (skip if `~/Android/Sdk/platforms/android-36` already exists):

```bash
mkdir -p ~/Android/Sdk/cmdline-tools && cd ~/Android/Sdk/cmdline-tools
curl -fLo clt.zip https://dl.google.com/android/repository/commandlinetools-linux-13114758_latest.zip
unzip -q clt.zip && mv cmdline-tools latest && rm clt.zip
yes | ~/Android/Sdk/cmdline-tools/latest/bin/sdkmanager --licenses > /dev/null
~/Android/Sdk/cmdline-tools/latest/bin/sdkmanager "platforms;android-36" "build-tools;36.0.0" 2>&1 | tee ~/logs/$(date +%Y-%m)/android-sdk-install.log | tail -3
```

Signing key (once only, never replace it after the first Play upload):

```bash
cd ~/projects/route-planner/android && ./setup-key.sh
```

This creates `~/keys/route-planner/` (owner-only) holding `upload.keystore`, `keystore.pass` and `signing.properties`. Add the keystore and password to KeePassXC. Nothing from that folder belongs in git.

## Build a release for Play

```bash
cd ~/projects/route-planner && git pull && android/release.sh
```

Writes `~/Downloads/apks/route-planner-<version>-<code>.aab` (upload this one) and a matching signed `.apk`, with the build log in `~/logs/YYYY-MM/`.

Before each new upload, raise `versionCode` (and `versionName`) in `app/build.gradle.kts`. Play rejects a bundle whose `versionCode` it has seen before.

## Build a test APK without a key

```bash
cd ~/projects/route-planner/android && ANDROID_HOME=~/Android/Sdk ./gradlew :app:assembleDebug
# → app/build/outputs/apk/debug/app-debug.apk
```

## First upload to Play internal testing

1. Play Console → Create app. Name, default language, App, Free.
2. Testing → Internal testing → Create new release. Accept Play App Signing when offered.
3. Upload the `.aab`, add a release note, Save, then Start rollout to internal testing.
4. Testers tab: add an email list, then open the opt-in link on each test phone.

## Not yet done

- Opened on a Doogee V31GT (Android 13) on 26 December 2026: it starts, draws the map and takes taps. Still to check on a phone: the keyboard not covering the search boxes, rotation, the back button, the location button, GPX sharing, and sending to Google Maps and HERE.
- No splash screen.
