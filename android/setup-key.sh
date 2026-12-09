#!/usr/bin/env bash
# One-time: creates the upload key that signs Play builds of Route Planner.
# Everything goes in ~/keys/route-planner/ (owner-only). Nothing is written
# anywhere else and the script refuses to replace an existing key.
set -euo pipefail
DIR="$HOME/keys/route-planner"
KS="$DIR/upload.keystore"
PROPS="$DIR/signing.properties"
if [ -e "$KS" ] || [ -e "$PROPS" ]; then
  echo "A key already exists in $DIR. Not replacing it." >&2
  exit 1
fi
command -v keytool >/dev/null || { echo "keytool not found: install a JDK (sudo apt install openjdk-17-jdk)" >&2; exit 1; }
umask 077
mkdir -p "$DIR"
chmod 700 "$HOME/keys" "$DIR"
PW="$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 32)"
printf '%s' "$PW" > "$DIR/keystore.pass"
keytool -genkeypair -keystore "$KS" -storetype PKCS12 -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass:file "$DIR/keystore.pass" \
  -dname "CN=Route Planner upload key, C=GB" >/dev/null
cat > "$PROPS" <<P
storeFile=$KS
storePassword=$PW
keyAlias=upload
keyPassword=$PW
P
chmod 600 "$KS" "$PROPS" "$DIR/keystore.pass"
echo "Created $KS"
echo "Password is in $DIR/keystore.pass : add it and the keystore file to KeePassXC."
echo "Upload key fingerprint (not needed for the bundled-page build, kept for reference):"
keytool -list -v -keystore "$KS" -alias upload -storepass:file "$DIR/keystore.pass" | grep 'SHA256:'
