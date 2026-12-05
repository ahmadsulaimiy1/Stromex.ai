/*
 * WalletApi: the single data boundary between the UI and the bank backend.
 *
 * The screens in index.html never hold account data themselves. They call the
 * async functions below and render whatever comes back. Today every call is
 * answered by MockAdapter with fictional sample data. When the backend is
 * commissioned, replace MockAdapter with an HttpAdapter that calls the real
 * endpoints and returns the same shapes (documented on each function); no
 * screen code needs to change.
 *
 * Mock data is fictional: account numbers are generated randomly per install,
 * routing numbers are zero placeholders and bank names are sample names.
 */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  const randDigits = (n) => {
    let s = String(1 + Math.floor(Math.random() * 9));
    while (s.length < n) s += Math.floor(Math.random() * 10);
    return s;
  };
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const delay = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms || 120)); // simulates network latency

  /* ---------- Mock adapter (fictional data) ---------- */
  function mockAccountNumbers() {
    const a = load("acctNums");
    if (a && /^\d{12}$/.test(a.USD) && /^\d{10}$/.test(a.NGN)) return a;
    const fresh = { USD: randDigits(12), NGN: randDigits(10) };
    save("acctNums", fresh);
    return fresh;
  }

  const MockAdapter = {
    profile() {
      return { first_name: "Ibrahim", last_name: "Ahmad", email: "demo.user@example.com", phone: "+234 800 000 0000", country: "Nigeria" };
    },
    accounts() {
      const n = mockAccountNumbers();
      return [
        { id: "acc_usd", currency: "USD", available_balance: 12480, account_type: "Checking", account_number: n.USD,
          routing: { ach: "000000000", wire: "000000000" },
          bank: { name: "Demo Bank N.A.", address: "100 Example Ave, Sample City, ST 00000" } },
        { id: "acc_ngn", currency: "NGN", available_balance: 1872075, account_type: "Savings", account_number: n.NGN,
          routing: null,
          bank: { name: "Demo Microfinance Bank", address: "1 Sample Road, Lagos" } }
      ];
    },
    transactions() {
      return [
        { id: 1, description: "Google One", category: "Card payment", currency: "USD", amount: -2.73, posted_at: "2026-12-04 09:12", status: "Reversed", icon: "G" },
        { id: 2, description: "Received from Demo Client", category: "Transfer in", currency: "USD", amount: 850, posted_at: "2026-12-03 14:40", status: "Completed", icon: "DC" },
        { id: 3, description: "Netflix", category: "Card payment", currency: "USD", amount: -15.49, posted_at: "2026-12-02 20:05", status: "Completed", icon: "N" },
        { id: 4, description: "Converted USD → NGN", category: "Conversion", currency: "NGN", amount: 150000, posted_at: "2026-12-01 11:22", status: "Completed", icon: "⇄" },
        { id: 5, description: "Spotify", category: "Card payment", currency: "USD", amount: -10.99, posted_at: "2026-11-29 08:00", status: "Completed", icon: "S" },
        { id: 6, description: "Sent to A. Bello", category: "Transfer out", currency: "NGN", amount: -45000, posted_at: "2026-11-27 16:31", status: "Completed", icon: "AB" },
        { id: 7, description: "Funding (bank transfer)", category: "Deposit", currency: "USD", amount: 500, posted_at: "2026-11-25 10:10", status: "Completed", icon: "+" },
        { id: 8, description: "Apple Services", category: "Card payment", currency: "USD", amount: -4.99, posted_at: "2026-11-22 07:45", status: "Completed", icon: "A" }
      ];
    },
    notifications() {
      return [
        { title: "Welcome to the demo", body: "Everything in this app uses sample data.", age: "Now" },
        { title: "Card payment", body: "Netflix · $15.49 (simulated)", age: "2d" },
        { title: "Conversion complete", body: "$100 → ₦150,000 at demo rate", age: "4d" },
        { title: "Refer & earn", body: "Invite friends to try the demo.", age: "1w" }
      ];
    },
    rates() {
      // units of each currency per 1 USD (sample rates, not market data)
      return { base: "USD", rates: { USD: 1, NGN: 1500, EUR: 0.92, GBP: 0.79 } };
    }
  };

  /* ---------- Public API (swap the adapter, keep these signatures) ---------- */
  let adapter = MockAdapter;

  window.WalletApi = {
    /** @returns {Promise<{first_name,last_name,email,phone,country}>} */
    getProfile: () => delay(adapter.profile()),
    /** @returns {Promise<Array<{id,currency,available_balance,account_type,account_number,routing:{ach,wire}|null,bank:{name,address}}>>} */
    getAccounts: () => delay(adapter.accounts()),
    /** @returns {Promise<Array<{id,description,category,currency,amount,posted_at,status,icon}>>} newest first */
    getTransactions: () => delay(adapter.transactions()),
    /** @returns {Promise<Array<{title,body,age}>>} */
    getNotifications: () => delay(adapter.notifications()),
    /** @returns {Promise<{base,rates:Object<string,number>}>} */
    getRates: () => delay(adapter.rates()),
    /** Replace the data source, e.g. WalletApi.useAdapter(HttpAdapter). */
    useAdapter: (a) => { adapter = a; },
    isMock: () => adapter === MockAdapter
  };
})();
