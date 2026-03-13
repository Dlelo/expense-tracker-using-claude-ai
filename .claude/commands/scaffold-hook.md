Scaffold a new custom React hook for the expense tracker: $ARGUMENTS

The argument is the hook name in camelCase (with or without the `use` prefix).
Example: `/scaffold-hook useFilters` or `/scaffold-hook filters`

## Instructions

### 1. Normalise the name

Ensure the hook name starts with `use` (prepend it if missing). The file name is `app/hooks/<hookName>.ts`.

Check whether `app/hooks/` exists. If not, it must be created (the directory does not exist yet in this project).

Check whether `app/hooks/<hookName>.ts` already exists. If it does, stop and ask the user whether to overwrite.

### 2. Infer the hook's purpose from the name

Use the hook name to determine which slice of `ExpenseTracker`'s current state it should own. Map known names to their responsibilities:

| Name contains | State to extract from `ExpenseTracker` |
|---------------|----------------------------------------|
| `expenses` / `Expense` | `expenses`, `loadExpenses`, `saveExpenses`, CRUD handlers (`handleSave`, `handleDelete`) |
| `filters` / `Filter` | `filters`, `setFilters`, reset to `DEFAULT_FILTERS` |
| `toasts` / `Toast` | `toasts`, `addToast`, `dismissToast` |
| `export` / `Export` | `handleExport`, `exportToCSV` wrapper |
| anything else | Scaffold a blank hook with placeholder comments |

Read `app/components/ExpenseTracker.tsx` to extract the exact state variable names, types, and logic relevant to the inferred purpose.

### 3. Generate the hook file

Write `app/hooks/<hookName>.ts` following these rules:
- `"use client"` directive at the top (all hooks in this project run client-side)
- Import only from `../types/expense` and `../utils/*` — never from components
- All `localStorage` access stays inside the hook, not in the return value
- Return a plain object (not an array) with clearly named fields
- Include a JSDoc comment above the function describing its single responsibility

### 4. Show the integration diff

Print the exact lines to remove from `ExpenseTracker.tsx` and the import + destructuring lines to add. Do NOT edit `ExpenseTracker.tsx` automatically — show the diff and ask the user to confirm before applying it.

```
// Remove from ExpenseTracker.tsx:
- const [expenses, setExpenses] = useState<Expense[]>([]);
- ...

// Add to ExpenseTracker.tsx:
+ import { useExpenses } from "../hooks/useExpenses";
+ const { expenses, handleSave, handleDelete } = useExpenses();
```

### 5. Confirm

Print:
```
Hook created:  app/hooks/<hookName>.ts
Responsibility: <one sentence>
Next step: review the diff above and confirm to apply it to ExpenseTracker.tsx
```