Generate user-friendly documentation for the "$ARGUMENTS" feature.

## Instructions

### 1. Analyze the Codebase

Read the following files to understand the feature implementation:

- `app/components/ExpenseTracker.tsx` — locate the export button, `handleExport` function, and any UI triggering the download
- `app/utils/calculations.ts` — locate `exportToCSV`, understand the CSV columns (Date, Amount, Category, Description), file naming format (`expenses_YYYY-MM-DD.csv`), and how filters affect the output
- `app/components/FilterBar.tsx` — understand what filters are available (search, category, date range) and how they narrow the exported data
- `app/types/expense.ts` — understand the `Expense` and `FilterState` types

### 2. Detect Feature Type

Based on the code analysis, determine whether the feature is:
- **Frontend only** — if the export is handled entirely in the browser (no API calls)
- **Backend only** — if it requires a server-side endpoint
- **Full-stack** — if it involves both

Adjust the documentation tone and technical detail accordingly. Note the detection result in a comment at the top of the generated doc.

### 3. Generate User Documentation

Create the file `docs/user/how-to-download-expenses.md` with:

#### Required sections

1. **Overview** — one paragraph explaining what the feature does and why it is useful
2. **Prerequisites** — what the user needs before downloading (e.g., at least one expense added)
3. **Step-by-step instructions** — numbered steps covering:
   - (Optional) Applying filters to narrow the export scope
   - Clicking the Export / Download button
   - What happens after the click (file download, success toast)
   - Where the file is saved and what it is named
4. **Understanding the exported file** — table describing each CSV column (Date, Amount, Category, Description) with example values
5. **Filtering before export** — explain how using Search, Category, and Date Range filters affects what gets exported
6. **Troubleshooting** — at least two common issues (e.g., empty export, browser blocking download) with solutions
7. **Related documentation** — links to other docs in `docs/user/` if they exist; otherwise include placeholder links

#### Screenshot placeholders

Insert the following placeholders at the appropriate points in the instructions:

```
![Screenshot: Export button in the top navigation bar](../screenshots/export-button-nav.png)
![Screenshot: Export button in the mobile menu](../screenshots/export-button-mobile.png)
![Screenshot: File download confirmation in browser](../screenshots/export-download-confirmation.png)
![Screenshot: Opened CSV file in a spreadsheet application](../screenshots/export-csv-opened.png)
```

#### Auto-linking rules

- If `docs/user/how-to-use-expense-tracker.md` exists, link to it in the Prerequisites section
- If `docs/user/how-to-filter-expenses.md` exists, link to it in the "Filtering before export" section
- If neither exists, add placeholder links with the text `[Coming soon]`

### 4. Output

After writing the file, print a short confirmation:

```
Documentation generated at: docs/user/how-to-download-expenses.md
Feature type detected: <frontend | backend | full-stack>
Screenshot placeholders inserted: 4
Related docs linked: <list any linked files, or "none — placeholders added">
```