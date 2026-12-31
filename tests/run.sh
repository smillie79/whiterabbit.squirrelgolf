#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
classes=$(mktemp -d)
trap 'rm -rf "$classes"' EXIT
src=app/src/main/java/au/com/whiterabbit/acornair
javac -d "$classes" "$src/Framing.java" "$src/Golf.java" "$src/VoicePack.java" tests/*.java
for main in Checks Play PortraitCheck; do
 java -cp "$classes" "au.com.whiterabbit.acornair.$main" app/src/main/assets
done
