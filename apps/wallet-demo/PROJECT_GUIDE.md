# Stromex Wallet: project guide

A portable, self-contained Android prototype of a USD/NGN wallet app. This guide lets any developer or
development platform open, run, edit and rebuild the project without the environment it was made in.

## 1. What the project is

| Layer | Technology | Files |
|---|---|---|
| UI (all screens, styles, navigation, interaction logic) | Plain HTML, CSS and JavaScript in one page, no framework, no npm dependencies | `assets/index.html` |
| Data layer (all account data) | Plain JavaScript module exposing `window.WalletApi` | `assets/js/api.js` |
| Brand asset | SVG logo | `assets/logo.svg` |
| Android shell | Native Java `Activity` hosting a `WebView` that loads `assets/index.html` | `src/ai/stromex/wallet/*.java`, `AndroidManifest.xml` |
| Android resources | App name, theme, launch screen, adaptive icon (all vector, no bitmaps) | `res/**` |
| Build | Bash script calling Android SDK command-line tools directly (no Gradle) | `build.sh` |
| Prebuilt APK | Debug-signed, minSdk 24, targetSdk 34 | `release/stromex-wallet-demo-debug.apk` |
| Reference screenshots (documentation only, not used by the app) | PNG | `*.png` in the project root |

Fonts: none are bundled. The CSS asks for `Inter`, then falls back to `Roboto` (the Android system font) and
other system fonts. To pin a font, add the font files under `assets/fonts/` and an `@font-face` rule at the
top of the `<style>` block in `index.html`.

## 2. Run and edit

**In a browser (fastest for UI work):** open `assets/index.html` directly, or serve the `assets/` folder
(`python3 -m http.server -d assets 8080`) and open it in a phone-sized viewport (about 400×890).

**Android APK:** requires a JDK (17+) and an Android SDK with `build-tools;34.0.0` and `platforms;android-34`.

```bash
export ANDROID_HOME=/path/to/android-sdk
./build.sh                                   # -> release/stromex-wallet-demo-debug.apk
adb install -r release/stromex-wallet-demo-debug.apk
```

`build.sh` runs `javac` → `d8` → `aapt2 compile/link` → `zipalign` → `apksigner`, signing with the standard
Android debug keystore (created at `~/.android/debug.keystore` on first run). For a store release, sign with your
own keystore by setting `KS=/path/to/keystore` and changing the alias and passwords in `build.sh`.

**Moving to another stack:** the UI has no build step, so it can be dropped unchanged into Capacitor
(`webDir: "assets"`), Cordova, a React Native WebView, or any static host. A Capacitor project only needs the
two bridge methods in section 5 reimplemented as a small plugin, or the UI already falls back to browser
equivalents when `window.Native` is missing.

## 3. Screens (all in `assets/index.html`)

The `SCREENS` object holds every secondary screen, each with `render()` (HTML) and `bind()` (event handlers).
Navigation is a small stack: `open(name, arg)`, `back()`, `showHome()`; the Android back button calls
`window.appBack()`.

| Screen | How it opens |
|---|---|
| Unlock (fingerprint animation) | App launch |
| Home dashboard | After unlock; Home tab |
| Profile (editable, validated) | Avatar "IA" |
| Messages | Chat icon |
| Earn $5 (referral) | Earn $5 button |
| Add money | Add money button |
| Send money (validated, review step, KYC-gated) | Send button; promo "Send now" |
| Convert | Convert button |
| Account (USD / NGN): balance, Transactions / Account Details tabs, copy, show more/less, share | Currency cards |
| Transaction details | Any transaction row |
| History: summary, period, filters, search, month groups, paging, CSV statement | History tab; "See all" |
| Cards: virtual card, show details, freeze, limit | Cards tab |
| More | More tab |
| Settings: About notice, test balances, KYC review outcome, toggles, PIN | More → Settings |
| Identity verification (4-step KYC flow and status) | KYC notice on Home; More → Identity verification |
| Help & support | More → Help & support |

## 4. Data inventory: what is simulated, placeholder, labelled or integrated

**There are no real integrations.** No network calls are made, no backend exists, no money is held or moved,
and no biometric hardware is used. Everything below runs locally on the device.

### 4.1 Frontend simulations

| Feature | Behaviour |
|---|---|
| Fingerprint unlock | CSS/SVG animation and a short vibration; reads no biometric data |
| Send | Validates the form, deducts from the local balance, adds a transaction with status `Simulated`; confirmation says "Simulated transfer complete… Prototype: no money was sent." |
| Convert | Uses fixed rates from `api.js`, moves local balances, adds a debit and a credit transaction with status `Simulated` |
| Add money | Shows funding methods and a generated `FND-` reference; never changes the balance |
| Earn $5 | Local referral counter |
| Cards | Freeze, limit and "create card" change local UI state only |
| Profile, PIN, support message | Validated and stored in memory only |
| KYC flow | Validates input; uploaded files are only checked for name and size, never sent anywhere; status changes come from the reviewer control in Settings |
| Network latency | `api.js` resolves each call after about 120 ms |

### 4.2 Data values (all fictional, defined in `assets/js/api.js`)

| Item | Value |
|---|---|
| Profile | Ibrahim Ahmad, ibrahim.ahmad@example.com, +234 800 000 0000, Nigeria |
| USD account | Balance $23,085.66; Checking; account number: random 12 digits generated on first launch and stored in `localStorage` key `acctNums`; ACH and wire routing `000000000` (placeholder); bank "Demo Bank N.A."; address "100 Example Ave, Sample City, ST 00000" (placeholder) |
| NGN account | Balance ₦2,364,730; Savings; account number: random 10 digits (same storage); bank "Demo Microfinance Bank"; address "1 Sample Road, Lagos" (placeholder) |
| Balances | Not hard-coded: computed as opening balance (USD 1,500; NGN 250,000) plus every completed transaction, so history and balances always reconcile |
| Transactions | 8 fixed recent items plus a year (Dec 2025 – Nov 2026) generated from a fixed seed (`20261205`), so the history is identical on every launch; about 200 items in total. Fictional merchants and clients (e.g. Northwind Studio, Bluepeak Agency) |
| Exchange rates | Fixed: 1 USD = 1500 NGN, 0.92 EUR, 0.79 GBP |
| References | `STX` + 8 digits derived from the transaction id |
| Send bank list | Fictional names in `index.html` |
| Notifications | Four fixed items |

Reviewer overrides (Settings): custom balances (`localStorage` key `testBalances`; running balances in the
history are calculated from the default data and will not reconcile with custom values) and KYC status
(`localStorage` key `kyc`). "Reset to defaults" restores the reconciled data.

### 4.3 Labels and notices

| Where | Text | Purpose |
|---|---|---|
| Home, under the total balance | "● Prototype" | Marks the balances as not real |
| Account Details footer | "Prototype" | Marks the account details as not real |
| Transfer confirmation | "Simulated transfer complete" / "Prototype: no money was sent." | Prevents the screen reading as a payment receipt |
| Conversion confirmation | "Conversion simulated" | Same |
| Settings → About this app | Full statement that the app is a test prototype with fictional data | Single complete disclaimer |
| Share / CSV export | "(Prototype)" / "Test environment data" line | Marks exported data |

These labels describe the fictional data. They become unnecessary, and should be removed, only when the data
layer is connected to real accounts (section 5).

### 4.4 KYC status presentations

`none` (blue "Verify your identity"), `pending` (amber), `fix` (light red, re-upload request), `restricted`
(red banner in the reference style: "Account is limited until identity verification is complete."; Send and
Convert blocked), `approved` (no notice).

## 5. Integration points for the production phase

1. **Data:** implement an adapter with the same methods as `MockAdapter` in `api.js` (`profile`, `accounts`,
   `transactions`, `notifications`, `rates`) that calls your backend, then call `WalletApi.useAdapter(adapter)`.
   The expected response shapes are documented in JSDoc in that file. No screen code needs to change.
   Keep API secrets on the server, never in this frontend.
2. **Actions:** Send, Convert, Add money, KYC submission and card actions currently update local state inside
   their `bind()` handlers in `index.html`; route them to backend endpoints through new `WalletApi` methods.
3. **Native bridge** (`Bridge.java`, exposed to JS as `window.Native`): `vibrate(ms)`, `setStatusBar(color, light)`,
   `copy(text)`, `shareText(title, text)`, `exit()`. Real biometric unlock would be added here with
   Android `BiometricPrompt`.
4. **Labels:** remove the items in section 4.3 once real data is flowing.

## 6. Code map of `assets/index.html`

1. `<style>`: design tokens in `:root`, then sections for lock screen, status bar, home, nav, sub-screens,
   account details, history and KYC.
2. Markup: SVG symbol defs (fingerprint, US flag), `#lock`, `#home`, generic `#sub` screen, `#nav`, sheet, toast.
3. `<script src="js/api.js">`, then the app script: state, data bootstrap (`ready` promise), helpers (`fmt`,
   `esc`, `toast`, `clip`, `vib`), unlock sequence, navigation, home rendering, `SCREENS`.
