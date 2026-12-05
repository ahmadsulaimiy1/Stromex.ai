# Stromex Wallet Demo (Android prototype)

Visual prototype: a simulated fingerprint-unlock animation, then a wallet dashboard with sample data.
No backend, no real accounts, no money movement, no biometric hardware use.

- `assets/index.html`: the whole UI (screens, demo data, interactions)
- `src/`: minimal WebView shell (`MainActivity`, JS `Bridge` for haptics/status bar)
- `build.sh`: builds a debug-signed APK with raw SDK tools (no Gradle)

```
ANDROID_HOME=/path/to/sdk ./build.sh      # needs build-tools 34.0.0 + platforms;android-34
adb install -r release/stromex-wallet-demo-debug.apk
```
