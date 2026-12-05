# Stromex Wallet (Android prototype)

Visual prototype: a simulated fingerprint-unlock animation, then a wallet dashboard with sample data.
No backend, no real accounts, no money movement, no biometric hardware use.

- `assets/index.html`: the whole UI (screens, demo data, interactions)
- `src/`: minimal WebView shell (`MainActivity`, JS `Bridge` for haptics/status bar)
- `build.sh`: builds a debug-signed APK with raw SDK tools (no Gradle)

```
ANDROID_HOME=/path/to/sdk ./build.sh      # needs build-tools 34.0.0 + platforms;android-34
adb install -r release/stromex-wallet-demo-debug.apk
```

See PROJECT_GUIDE.md for the full project guide and data inventory.

## Data layer

All account data comes through `assets/js/api.js` (`window.WalletApi`): `getProfile`, `getAccounts`,
`getTransactions`, `getNotifications`, `getRates`. Each returns a Promise with the shape documented
in that file. The UI never hard-codes account data.

Today `MockAdapter` answers every call with fictional data (random per-install account numbers,
zero routing placeholders, sample bank names). To connect the real backend, implement an adapter
with the same methods that calls the bank API and register it with `WalletApi.useAdapter(adapter)`;
no screen code changes.
