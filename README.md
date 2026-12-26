# IN 11-Month Rent Check (`in-rent-agreement`)

**Live App**: https://peterkuo.github.io/in-rent-agreement/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator and checklist for residential **11-month Leave & License** agreements in India (`IN` region only). Estimates state-specific stamp duty, city-typical security deposits (2–10 months), annual rent escalation (5–10%), Sec 194-IB 2% TDS threshold alerts, and an interactive move-in / move-out checklist.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or stamp-valuation advice. Models 2025–2026 Indian state Stamp Act schedules (MH Art. 36A, KA Art. 30, DL Art. 35, TG Art. 31, TN Art. 35 & TNRRRLT), Registration Act 1908 s.17(1)(d), Model Tenancy Act 2021 2-month cap benchmark, and Finance (No. 2) Act 2024 Sec 194-IB 2% TDS above ₹50,000/month.

## Features

- **Upfront Move-In Cash Breakdown**: Instantly calculates `1st Month Rent + Security Deposit + Est. Stamp Duty & Registration Fee` in Indian rupee formatting (`en-IN`).
- **5 Major City / State Presets**: Switch between **Mumbai / Pune (MH)**, **Bengaluru (KA)**, **Delhi NCR (DL)**, **Hyderabad (TG)**, and **Chennai (TN)**, plus toggle `11 Months` vs. `12 Months` to see when Registration Act s.17(1)(d) mandatory registration triggers.
- **Deposit & 3-Year Escalation Visual**: Adjust deposit (1–10 months) against the Model Tenancy Act 2-month benchmark and compare 5–10% annual escalation across Years 1–3 in a crisp pure-SVG chart.
- **Interactive Move-In / Move-Out Checklist**: 12 India-specific verification items (PAN/TDS, e-Stamp, timestamped inventory, meter readings, Society NOC, key handover, deposit refund) saved locally in `localStorage`.
- **100% Local & Offline**: Zero runtime CDN dependencies, zero input tracking. Supports Hindi (`hi`) and English (`en`) UI per `(A)`-class region rules (`IN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/in-rent-agreement/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
