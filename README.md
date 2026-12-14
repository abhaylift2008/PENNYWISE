# PENNYWISE — Personal Finance Dashboard

PENNYWISE is a browser-based personal expense tracker built with HTML, CSS, and JavaScript. It stores data in the browser using Local Storage.

## Screenshots

### Dashboard, settings, monthly budget and financial goals
![PENNYWISE dashboard](screenshots/dashboard-overview.webp)

### Financial analytics and calendar
![PENNYWISE analytics and calendar](screenshots/analytics-calendar.webp)

### Add transaction and transaction history
![PENNYWISE transactions](screenshots/transactions.webp)

## Features

- Dashboard totals for balance, income, and expenses
- Add, edit, and delete transactions
- Search and filter transaction history
- Expense breakdown, income-vs-expenses, and six-month trend charts (Chart.js)
- Monthly overview and savings rate
- Monthly budgets with usage warnings
- Financial goals with progress, edit, and delete actions
- Calendar view with daily transaction details
- Monthly PDF report export
- CSV transaction export
- Currency and light/dark theme settings
- JSON backup export and restore

## Run locally

1. Keep `index.html`, `style.css`, and `script.js` in the same folder.
2. Open `index.html` in a modern browser, or use the VS Code Live Server extension.
3. An internet connection is needed to load Chart.js, jsPDF, and Google Fonts from their CDNs.

## Data and privacy

Transactions, budgets, goals, and settings are stored in the current browser's Local Storage. They are not automatically synced between devices or browsers. Use **Export Backup** regularly to save a JSON backup. Restoring a backup replaces the current PENNYWISE data in that browser.

## Technologies

- HTML5
- CSS3
- JavaScript
- Local Storage API
- Chart.js
- jsPDF

## Upload to GitHub

Create a new repository, then upload the project files (`index.html`, `style.css`, `script.js`, and this README). Do not upload personal financial data or backup JSON files.
