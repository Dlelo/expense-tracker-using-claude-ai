Generate a spending analysis report for the expense tracker: $ARGUMENTS

Optional argument: a month in `YYYY-MM` format (e.g. `2026-03`). If omitted, analyse all expenses.

## Instructions

### 1. Read the source files

Read the following to understand the data model and calculation logic:
- `app/utils/calculations.ts` — understand `calculateSummary`, `getMonthlyData`, `filterExpenses`, `CATEGORIES`, `CATEGORY_COLORS`
- `app/utils/storage.ts` — understand how `loadExpenses` works and the `expense_tracker_data` localStorage key
- `app/types/expense.ts` — understand the `Expense` and `SpendingSummary` types

Do NOT read actual localStorage data (you cannot access it). Instead, reason from the code about what the report structure should be and generate a template populated with realistic placeholder values that match the data model.

### 2. Determine scope

- If `$ARGUMENTS` contains a `YYYY-MM` value, scope the report to that month. Filter label: "Month: YYYY-MM".
- If no argument is given, scope to all expenses. Filter label: "All time".

### 3. Generate the report

Create `docs/reports/spending-report-<scope>.md` where `<scope>` is the month (`2026-03`) or `all-time`.

The report must include:

#### Header
```
# Spending Report — <scope label>
Generated: <today's date>
```

#### Summary table
| Metric | Value |
|--------|-------|
| Total expenses | $X,XXX.XX |
| Number of transactions | N |
| Average per transaction | $XXX.XX |
| Highest single expense | $XXX.XX (Category — Description) |
| Lowest single expense | $X.XX (Category — Description) |

#### Category breakdown
A table with one row per category, sorted descending by amount:

| Category | Amount | % of total | Transactions |
|----------|--------|------------|--------------|
| Food | $XXX.XX | XX% | N |
| ... | | | |

Include only categories with at least one transaction. Mark the top category with `← highest`.

#### Monthly trend (all-time report only)
A simple ASCII bar chart of the last 6 months of data, using the `getMonthlyData` output shape (`{ month: string, amount: number }`):

```
Mar 2026  ████████████████  $1,234.56
Feb 2026  ████████████      $  987.00
Jan 2026  ████████████████████  $1,543.20
```
Scale bars to the maximum monthly value (max = 20 `█` chars).

#### Insights
Three bullet points of plain-English observations derived from the data, e.g.:
- Which category accounts for the largest share
- Whether this month is higher or lower than the previous month
- Which category has the most transactions vs the highest average per transaction

### 4. Confirm

```
Report created: docs/reports/spending-report-<scope>.md
Scope:          <filter label>
Note: values are placeholders — actual figures come from localStorage at runtime.
```