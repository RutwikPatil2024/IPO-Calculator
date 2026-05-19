# Bluestock – IPO Calculator

A lightweight, no-install web tool that helps users calculate how much to invest in an IPO, how many lots they can apply for, and which SEBI investor category they fall under — built with plain HTML, CSS, and JavaScript.

## Overview

This is a single-page calculator designed to simplify IPO investment decisions. Users select an IPO, enter their budget or desired number of lots, and instantly get a full breakdown — total amount to block, lot options, investor category, and a budget check. Live IPO data is fetched from the ipoalerts.in API with a realistic fallback dataset when the live feed is unavailable.

## Features

- **IPO selector** — Dropdown populated with live IPOs from the ipoalerts.in API; falls back to sample IPOs if the API is unavailable
- **IPO details panel** — Shows price band, lot size, open/close dates, and issue size on selection
- **Budget-based calculation** — Enter your budget and get the maximum lots you can apply for
- **Lot-based calculation** — Enter a specific number of lots to see the exact amount required
- **Upper / Lower band toggle** — Choose whether to apply at the upper or lower price band
- **Investor category detection** — Automatically identifies RII, HNI, or Big HNI category based on SEBI rules
- **Budget check** — Tells you if your budget is sufficient, how much is left over, or how much more you need
- **Lot options grid** — Shows investment amounts for 1 to 6 lots; click any to recalculate instantly
- **Indian number formatting** — Amounts displayed in Indian numbering style (e.g. 1,50,000)

## Investor Categories (SEBI)

| Category | Investment Range |
|----------|----------------|
| Retail Individual Investor (RII) | Up to Rs. 2,00,000 |
| High Net Worth Individual (HNI) | Rs. 2,00,001 – Rs. 10,00,000 |
| Big HNI / Non-Institutional Investor | Above Rs. 10,00,000 |

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- [ipoalerts.in API](https://ipoalerts.in) — for live IPO data

## Setup

No installation required.

1. Download or clone the repository.
2. Open `index.html` directly in any modern browser.
3. Select an IPO, enter your budget or lot count, and click **Calculate**.

> **Note:** Live IPO data requires a valid ipoalerts.in API key set in `js/ipoData.js`. If the API is unavailable or returns no data, the calculator automatically uses sample IPOs.

## Project Structure

```
ipo-calculator/
├── index.html          # Main HTML page
├── css/
│   └── style.css       # Styling
└── js/
    ├── ipoData.js       # IPO data fetching and fallback mock data
    ├── calculator.js    # Calculation logic and investor category rules
    └── main.js          # UI control, rendering, and event handling
```