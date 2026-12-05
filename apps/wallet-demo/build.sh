#!/usr/bin/env bash
# Builds a debug-signed APK with raw SDK tools (no Gradle needed).
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?set ANDROID_HOME}"
BT="$ANDROID_HOME/build-tools/34.0.0"; JAR="$ANDROID_HOME/platforms/android-34/android.jar"
B=build; rm -rf $B; mkdir -p $B/{classes,dex,res}
javac -d $B/classes -cp "$JAR" -bootclasspath "$JAR" -source 8 -target 8 $(find src -name '*.java') 2>&1 | grep -v warning || true
(cd $B/classes && jar cf ../classes.jar .)
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --min-api 24 --lib "$JAR" --output $B/dex $B/classes.jar
"$BT/aapt2" compile --dir res -o $B/res/res.zip
"$BT/aapt2" link -o $B/unsigned.apk --manifest AndroidManifest.xml -I "$JAR" -A assets $B/res/res.zip
(cd $B/dex && zip -qj ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 $B/unsigned.apk $B/aligned.apk
KS="${KS:-$HOME/.android/debug.keystore}"
[ -f "$KS" ] || { mkdir -p "$(dirname "$KS")"; keytool -genkeypair -keystore "$KS" -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1; }
mkdir -p release
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android --out release/stromex-wallet-demo-debug.apk $B/aligned.apk
"$BT/apksigner" verify release/stromex-wallet-demo-debug.apk && echo "APK: $(pwd)/release/stromex-wallet-demo-debug.apk"
