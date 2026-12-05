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
      return { first_name: "Ibrahim", last_name: "Ahmad", email: "ibrahim.ahmad@example.com", phone: "+234 800 000 0000", country: "Nigeria" };
    },
    accounts() {
      const n = mockAccountNumbers();
      // Balances are derived from an opening balance plus the transaction history, so they always reconcile.
      const OPENING = { USD: 1500, NGN: 250000 };
      const bal = Object.assign({}, OPENING);
      this.transactions().forEach((t) => { if (t.status !== "Reversed" && bal[t.currency] !== undefined) bal[t.currency] += t.amount; });
      Object.keys(bal).forEach((c) => { bal[c] = Math.round(bal[c] * 100) / 100; });
      return [
        { id: "acc_usd", currency: "USD", available_balance: bal.USD, account_type: "Checking", account_number: n.USD,
          routing: { ach: "000000000", wire: "000000000" },
          bank: { name: "Demo Bank N.A.", address: "100 Example Ave, Sample City, ST 00000" } },
        { id: "acc_ngn", currency: "NGN", available_balance: bal.NGN, account_type: "Savings", account_number: n.NGN,
          routing: null,
          bank: { name: "Demo Microfinance Bank", address: "1 Sample Road, Lagos" } }
      ];
    },
    transactions() {
      const recent = [
        { id: 1, description: "Google One", category: "Card payment", currency: "USD", amount: -2.73, posted_at: "2026-12-04 09:12", status: "Reversed", icon: "G" },
        { id: 2, description: "Received from Northwind Studio", category: "Transfer in", currency: "USD", amount: 850, posted_at: "2026-12-03 14:40", status: "Completed", icon: "NS" },
        { id: 3, description: "Netflix", category: "Card payment", currency: "USD", amount: -15.49, posted_at: "2026-12-02 20:05", status: "Completed", icon: "N" },
        { id: 4, description: "Converted USD → NGN", category: "Conversion", currency: "NGN", amount: 150000, posted_at: "2026-12-01 11:22", status: "Completed", icon: "⇄" },
        { id: 9, description: "Converted USD → NGN", category: "Conversion", currency: "USD", amount: -100, posted_at: "2026-12-01 11:22", status: "Completed", icon: "⇄" },
        { id: 5, description: "Spotify", category: "Card payment", currency: "USD", amount: -10.99, posted_at: "2026-11-29 08:00", status: "Completed", icon: "S" },
        { id: 6, description: "Sent to A. Bello", category: "Transfer out", currency: "NGN", amount: -45000, posted_at: "2026-11-27 16:31", status: "Completed", icon: "AB" },
        { id: 7, description: "Funding (bank transfer)", category: "Deposit", currency: "USD", amount: 500, posted_at: "2026-11-25 10:10", status: "Completed", icon: "+" },
        { id: 8, description: "Apple Services", category: "Card payment", currency: "USD", amount: -4.99, posted_at: "2026-11-22 07:45", status: "Completed", icon: "A" }
      ];
      // A year of fictional history, generated from a fixed seed so it is the same on every launch.
      let seed = 20261205;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const pick = (a) => a[Math.floor(rnd() * a.length)];
      const money = (lo, hi) => Math.round((lo + rnd() * (hi - lo)) * 100) / 100;
      const pad = (n) => String(n).padStart(2, "0");
      const subs = [["Netflix", "N", 15.49], ["Spotify", "S", 10.99], ["Google One", "G", 2.73], ["Apple Services", "A", 4.99], ["Figma", "F", 15], ["Notion", "No", 10]];
      const shops = [["Amazon", "Am"], ["Uber", "U"], ["Bolt", "B"], ["Jumia", "J"], ["Shoprite", "Sh"], ["AliExpress", "Ae"], ["Steam", "St"], ["Airbnb", "Ab"]];
      const clients = [["Northwind Studio", "NS"], ["Bluepeak Agency", "BA"], ["Harbor & Co", "HC"], ["Lumen Labs", "LL"]];
      const people = ["A. Bello", "C. Okafor", "F. Musa", "T. Adeyemi", "K. Eze"];
      const out = [];
      let id = 100;
      for (let m = 0; m < 12; m++) {
        const d = new Date(2026, 10 - m, 1); // Nov 2026 back to Dec 2025
        const y = d.getFullYear(), mo = d.getMonth();
        const days = new Date(y, mo + 1, 0).getDate();
        const at = (day) => `${y}-${pad(mo + 1)}-${pad(Math.min(day, days))} ${pad(7 + Math.floor(rnd() * 14))}:${pad(Math.floor(rnd() * 60))}`;
        const push = (o) => out.push(Object.assign({ id: id++, status: "Completed" }, o));
        if (m > 0) subs.forEach(([n, ic, amt], i) => push({ description: n, category: "Card payment", currency: "USD", amount: -amt, posted_at: at(3 + i * 4), icon: ic }));
        const pay = money(900, 2600);
        { const [cn, ci] = pick(clients); push({ description: "Received from " + cn, category: "Transfer in", currency: "USD", amount: pay, posted_at: at(1 + Math.floor(rnd() * 5)), icon: ci }); }
        if (rnd() > 0.5) { const [cn, ci] = pick(clients); push({ description: "Received from " + cn, category: "Transfer in", currency: "USD", amount: money(150, 800), posted_at: at(15 + Math.floor(rnd() * 10)), icon: ci }); }
        for (let k = 0, n = 3 + Math.floor(rnd() * 5); k < n; k++) { const [s, ic] = pick(shops); push({ description: s, category: "Card payment", currency: "USD", amount: -money(6, 140), posted_at: at(1 + Math.floor(rnd() * 28)), icon: ic }); }
        const usd = Math.round(money(80, 300));
        const convAt = at(10 + Math.floor(rnd() * 6));
        push({ description: "Converted USD → NGN", category: "Conversion", currency: "USD", amount: -usd, posted_at: convAt, icon: "⇄" });
        push({ description: "Converted USD → NGN", category: "Conversion", currency: "NGN", amount: usd * 1500, posted_at: convAt, icon: "⇄" });
        for (let k = 0, n = 1 + Math.floor(rnd() * 3); k < n; k++) { const p = pick(people); push({ description: "Sent to " + p, category: "Transfer out", currency: "NGN", amount: -Math.round(money(5000, 90000)), posted_at: at(1 + Math.floor(rnd() * 28)), icon: p.split(" ").map((w) => w[0]).join("").replace(".", "") }); }
        if (rnd() > 0.6) push({ description: "Funding (bank transfer)", category: "Deposit", currency: "USD", amount: money(100, 600), posted_at: at(20 + Math.floor(rnd() * 8)), icon: "+" });
        if (rnd() > 0.85) { const [s, ic] = pick(shops); push({ description: s + " (refund)", category: "Refund", currency: "USD", amount: money(5, 60), posted_at: at(25), icon: ic }); }
      }
      const older = out.filter((t) => t.posted_at < "2026-11-22").sort((a, b) => (a.posted_at < b.posted_at ? 1 : -1));
      return recent.concat(older);
    },
    notifications() {
      return [
        { title: "Welcome to Stromex Wallet", body: "Your USD and NGN accounts are ready.", age: "Now" },
        { title: "Card payment", body: "Netflix · $15.49", age: "2d" },
        { title: "Conversion complete", body: "$100 → ₦150,000", age: "4d" },
        { title: "Refer & earn", body: "Invite friends and earn $5 each.", age: "1w" }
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
