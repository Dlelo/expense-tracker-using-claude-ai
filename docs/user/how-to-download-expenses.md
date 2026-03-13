# How to Download Your Expenses

<!-- Feature type detected: frontend -->
<!-- The export runs entirely in the browser via the Web Blob API — no server request is made. -->

## Overview

The **Export CSV** feature lets you download all your tracked expenses — or a filtered subset — as a comma-separated values (CSV) file. You can open this file in any spreadsheet application (Microsoft Excel, Google Sheets, LibreOffice Calc) to analyse your spending, create custom reports, or keep a personal backup.

---

## Prerequisites

- You have at least one expense added to ExpenseTrack. If the expense list is empty, the downloaded file will contain only the header row.
- Your browser must allow file downloads from the site (most browsers do by default).
- Related guide: [How to use ExpenseTrack](how-to-use-expense-tracker.md) [Coming soon]

---

## Step-by-Step Instructions

### Option A — Export from the top navigation bar (desktop)

1. Open ExpenseTrack in your browser. You will land on the **Dashboard** tab by default.

2. Locate the **Export** button in the top-right area of the header bar. It shows a download icon and the label "Export".

   ![Screenshot: Export button in the top navigation bar](../screenshots/export-button-nav.png)

3. Click **Export**. Your browser will immediately start downloading a file named:
   ```
   expenses_YYYY-MM-DD.csv
   ```
   where `YYYY-MM-DD` is today's date (e.g. `expenses_2026-03-13.csv`).

4. A green confirmation toast appears at the bottom of the screen:
   > *"Exported N expenses to CSV"*

   ![Screenshot: File download confirmation in browser](../screenshots/export-download-confirmation.png)

5. Open the downloaded file in your preferred spreadsheet application.

   ![Screenshot: Opened CSV file in a spreadsheet application](../screenshots/export-csv-opened.png)

---

### Option B — Export from the Expenses tab (mobile)

1. Tap the **Expenses** tab in the navigation bar at the top.

2. Scroll down past the filter bar. You will see an **Export CSV** button just above the expense list (visible on small screens only).

   ![Screenshot: Export button in the mobile menu](../screenshots/export-button-mobile.png)

3. Tap **Export CSV**. The download starts immediately and a success toast is shown.

---

## Understanding the Exported File

The CSV file contains one row per expense plus a header row.

| Column        | Description                                      | Example value         |
|---------------|--------------------------------------------------|-----------------------|
| `Date`        | The date the expense occurred (YYYY-MM-DD)       | `2026-03-10`          |
| `Amount`      | The expense amount rounded to two decimal places | `42.50`               |
| `Category`    | One of: Food, Transportation, Entertainment, Shopping, Bills, Other | `Food` |
| `Description` | Free-text note entered when the expense was added | `Grocery run`        |

> **Tip:** Description values are automatically quoted in the CSV so that commas within the text do not break the column alignment.

---

## Filtering Before Export

The export always reflects the **currently active filters**. This means you can narrow down exactly what ends up in the file before clicking Export.

Available filters (on the **Expenses** tab):

| Filter         | What it does                                                                 |
|----------------|------------------------------------------------------------------------------|
| **Search**     | Includes only expenses whose description contains the search term            |
| **Category**   | Includes only expenses in the selected category (default: All)              |
| **From date**  | Includes only expenses on or after this date                                 |
| **To date**    | Includes only expenses on or before this date                                |

**Example:** To export only Food expenses from January 2026, set Category to *Food*, From date to `2026-01-01`, and To date to `2026-01-31`, then click Export.

Related guide: [How to filter expenses](how-to-filter-expenses.md) [Coming soon]

To clear all filters and export everything, click **Clear filters** in the filter bar before exporting.

---

## Troubleshooting

### The downloaded file opens with all data in one column

Your spreadsheet application may not have detected the comma delimiter automatically.

- **Google Sheets:** Use *File → Import → Upload* and select "Comma" as the separator.
- **Microsoft Excel:** Open the file via *Data → From Text/CSV* and choose "Comma" as the delimiter.
- **LibreOffice Calc:** In the import dialog, ensure "Comma" is checked under *Separator Options*.

---

### The file downloads but shows 0 expenses (header row only)

This happens when the active filters match no expenses.

1. Go to the **Expenses** tab.
2. Click **Clear filters** to reset all filters.
3. Check that the expense count shown above the list is greater than zero.
4. Click Export again.

---

### The browser blocks the download or asks for permission

Some browsers or security extensions block automatic file downloads.

- Look for a download permission prompt in the address bar and click **Allow**.
- If you use an ad-blocker or privacy extension, try temporarily disabling it for this site.
- Ensure the site is not in a restricted security zone (relevant to corporate environments).

---

### The export button is not visible

- On screens narrower than `640 px` (mobile), the top-bar Export button is hidden. Use the **Expenses** tab → **Export CSV** button instead (see Option B above).
- On screens wider than `640 px`, if you still cannot see it, try zooming out or widening the browser window.

---

## Related Documentation

- [How to use ExpenseTrack](how-to-use-expense-tracker.md) [Coming soon]
- [How to filter expenses](how-to-filter-expenses.md) [Coming soon]
- [How to add and edit expenses](how-to-add-edit-expenses.md) [Coming soon]