Scaffold a new presentational React component for the expense tracker: $ARGUMENTS

The argument format is: `<ComponentName> [brief description of what it renders]`
Example: `/scaffold-component BudgetBar shows a progress bar for a category budget`

## Instructions

### 1. Validate and parse input

- `ComponentName` must be PascalCase. If it isn't, convert it and note the correction.
- If a description is provided, use it to infer the component's props. Otherwise scaffold with a minimal placeholder.
- Check whether `app/components/<ComponentName>.tsx` already exists. If it does, stop and ask the user whether to overwrite.

### 2. Infer props from the description and existing types

Read `app/types/expense.ts` to understand available types (`Expense`, `Category`, `SpendingSummary`, `FilterState`).

Use the description to decide which types the component likely needs. For example:
- "shows a progress bar for a category budget" → props probably include `category: Category`, `spent: number`, `budget: number`
- "displays a single expense row" → props probably include `expense: Expense`, `onEdit`, `onDelete`

Use `Pick<Expense, ...>` when only a subset of `Expense` fields is needed. Do not pass the entire `Expense` object for components that only use one or two fields.

### 3. Generate the component file

Write `app/components/<ComponentName>.tsx` following the conventions of this codebase:
- `"use client"` directive at the top
- Named `interface Props { ... }` block (not inline types)
- `export default function <ComponentName>({ ... }: Props)` — no default export at the bottom
- Tailwind CSS for all styling — no inline `style={{}}` except for dynamic values (e.g. chart colours from `CATEGORY_COLORS`)
- Use `formatCurrency` and `formatDate` from `../utils/calculations` for any money or date display
- Use `CATEGORY_BG[category]` for category badge colours — never hardcode colour strings
- Mobile-first: include responsive variants (`md:`, `lg:`) where layout changes at breakpoints, following the `hidden md:block` / `md:hidden` pattern used in `ExpenseList`

### 4. Show where to use it

Suggest which existing component or tab in `ExpenseTracker.tsx` would render this new component, and print the import line and JSX snippet to add:

```tsx
import <ComponentName> from "./<ComponentName>";

// In ExpenseTracker.tsx, inside the dashboard or expenses tab:
<ComponentName prop1={...} prop2={...} />
```

Do NOT edit `ExpenseTracker.tsx` automatically — show the snippet and ask the user to confirm.

### 5. Confirm

```
Component created: app/components/<ComponentName>.tsx
Props interface:   <list of prop names and types>
Suggested usage:   <file and location>
```