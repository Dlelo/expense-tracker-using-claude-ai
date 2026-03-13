# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build (TypeScript check + Next.js bundler)
npm run lint     # ESLint via next lint
npm run start    # Serve the production build locally
```

There are no tests yet. After every code change:

1. **Compile** — run `npm run build` and fix all TypeScript errors before considering the task done.
2. **Lint** — run `npm run lint` and resolve all warnings.
3. **Run** — start `npm run dev` and verify the affected feature works at `http://localhost:3000`.
4. **Integration test** — if a UI testing tool is available (Playwright, Cypress), write a programmatic test that opens the browser, interacts with the relevant component (add an expense, apply a filter, trigger an export), and asserts the expected outcome. Prefer real browser interaction over mocking.

---

## Architecture overview

This is a **client-side-only** Next.js 14 (App Router) application. There is no backend, no API routes, and no database. All persistence is `localStorage` under the key `expense_tracker_data`.

```
localStorage  ←→  utils/storage.ts  ←→  ExpenseTracker.tsx  →  child components
                                               ↓
                                     utils/calculations.ts
```

Every file under `app/components/` is a **Client Component** (`"use client"`). There are no Server Components with data-fetching responsibilities — the App Router is used purely for its file-based layout system. `app/page.tsx` is a thin shell that mounts `<ExpenseTracker />`.

`ExpenseTracker` is the single stateful root. It owns `expenses`, `filters`, `tab`, toast state, and modal visibility, and passes derived data and callbacks down to presentational children. No global state library (Context, Zustand, Redux) is used.

### Key module responsibilities

| Module | Sole responsibility |
|--------|---------------------|
| `app/types/expense.ts` | Shared TypeScript types: `Expense`, `FilterState`, `SpendingSummary`, `Category` union |
| `app/utils/storage.ts` | `localStorage` read/write; seeds sample data on first visit |
| `app/utils/calculations.ts` | Pure functions (`filterExpenses`, `calculateSummary`, `getMonthlyData`, `exportToCSV`) and category constants (`CATEGORIES`, `CATEGORY_COLORS`, `CATEGORY_BG`) |

### Important rendering behaviour

- `ExpenseTracker` uses a `mounted` guard (`useEffect` → `setMounted(true)`) to prevent SSR/hydration mismatches caused by `localStorage` reads. Do not remove this guard.
- `filteredExpenses` is `useMemo`-derived from `expenses + filters`. The CSV export always operates on this filtered slice, not the full `expenses` array.
- Two tabs: **Dashboard** (summary cards, charts, 5 most-recent expenses) and **Expenses** (full filterable list). Tab state is local to `ExpenseTracker`.

---

## SOLID principles — React/Next.js application

SOLID is not OOP-exclusive. In a React/Next.js codebase each principle maps to an idiomatic pattern.

---

### S — Single Responsibility Principle

> Each module has one reason to change.

**In React:** A component is responsible for rendering one thing. A custom hook is responsible for one piece of stateful behaviour. A utility is responsible for one data transformation.

**Current violation — `ExpenseTracker.tsx` owns too many concerns:**
It handles expense CRUD, filter state, tab routing, toast queue management, modal visibility, and export orchestration — eight reasons to change.

**Correct direction when extending:** Extract each concern into its own custom hook before adding new state to `ExpenseTracker`:

```ts
// app/hooks/useExpenses.ts  — CRUD + localStorage sync
// app/hooks/useFilters.ts   — FilterState + reset
// app/hooks/useToasts.ts    — toast queue + auto-dismiss
```

Each hook has one reason to change. `ExpenseTracker` becomes a composition root that wires them together.

**Current violation — `calculations.ts` mixes concerns:**
Pure maths functions (`filterExpenses`, `calculateSummary`) sit alongside Tailwind class strings (`CATEGORY_BG`) and a DOM side-effect (`exportToCSV`). When adding new utilities, place them in purpose-specific files rather than appending to `calculations.ts`:

```
utils/calculations.ts   → pure data transformations only
utils/export.ts         → export/download side-effects
utils/constants.ts      → CATEGORIES, CATEGORY_COLORS, CATEGORY_BG
```

---

### O — Open/Closed Principle

> Open for extension, closed for modification.

**In React:** Favour composition and new files over editing existing components. Extend behaviour via new hooks, wrapper components, or new entries in a config map — not by branching inside existing code.

**Current violation — adding a category requires modifying four definitions in two files:**
`Category` union (`types/expense.ts`) + `CATEGORIES` + `CATEGORY_COLORS` + `CATEGORY_BG` (`calculations.ts`).

**Correct direction:** Consolidate into a single config map so the system is open to new categories by adding one entry:

```ts
// app/types/expense.ts
export const CATEGORY_CONFIG = {
  Food:           { color: "#f97316", bg: "bg-orange-100 text-orange-700" },
  Transportation: { color: "#3b82f6", bg: "bg-blue-100 text-blue-700"    },
  // adding a new category = adding one entry here, nothing else changes
} as const;

export type Category = keyof typeof CATEGORY_CONFIG;
```

**Current violation — `exportToCSV` is closed to format extension:**
Adding Excel or JSON export requires modifying the function. The React-idiomatic extension point is a composable hook, not class inheritance:

```ts
// app/hooks/useExport.ts
type ExportFormat = "csv" | "json";
export function useExport(expenses: Expense[]) {
  function exportAs(format: ExportFormat) { /* dispatch to format handler */ }
  return { exportAs };
}
```

---

### L — Liskov Substitution Principle

> Subtypes must be substitutable for their base type without breaking behaviour.

**In React/TypeScript:** Any component or function accepting a `Category` value must handle every member of the union. Any component satisfying a shared prop interface must behave consistently.

**Rule:** Never branch on specific category values (`if (category === "Food")`). Always use the lookup maps (`CATEGORY_COLORS[category]`, `CATEGORY_BG[category]`). This guarantees a new category is automatically handled everywhere without touching consumers.

**For component contracts:** If two components share a prop shape (e.g. both accept `{ expenses: Expense[]; onEdit: ... }`), they are interchangeable at that call site. Do not narrow a shared interface in one component in a way that silently breaks the other.

---

### I — Interface Segregation Principle

> No component should be forced to depend on props it does not use.

**In React:** Pass the minimum props a component needs. Avoid "god objects" that spread an entire parent state object into a child.

**Current state — prop interfaces are appropriately narrow:**
`ExpenseList` receives `expenses`, `onEdit`, `onDelete` — only what it renders and what it triggers. `FilterBar` receives `filters`, `onChange`, `onReset` — nothing about expenses or toasts.

**Rule when adding props:** If a new prop is needed by one rendering path but not others, it should be `optional` and guarded, or the component should be split. Use `Pick<Expense, "id" | "description">` instead of passing the full `Expense` object when only two fields are used.

**Rule for `FilterState`:** New filters (e.g. amount range) belong as optional fields on the existing `FilterState` interface — not as a parallel new state object in `ExpenseTracker`.

---

### D — Dependency Inversion Principle

> Depend on abstractions, not on concrete implementations.

**In React/Next.js:** Components and hooks should depend on *what* data looks like (types/interfaces), not *where* it comes from (localStorage, fetch, IndexedDB). The idiomatic abstraction layer is a custom hook, not a class.

**Current violation — `ExpenseTracker` calls `loadExpenses()` / `saveExpenses()` directly:**
The component is hardwired to `localStorage`. To swap in a REST API or IndexedDB, `ExpenseTracker` itself must change.

**Correct direction:** The custom hook `useExpenses` becomes the abstraction. `ExpenseTracker` depends only on the hook's return shape:

```ts
// app/hooks/useExpenses.ts
export function useExpenses() {
  // implementation detail: localStorage today, API tomorrow
  const [expenses, setExpenses] = useState<Expense[]>([]);
  useEffect(() => { setExpenses(loadExpenses()); }, []);
  function save(updated: Expense[]) { setExpenses(updated); saveExpenses(updated); }
  return { expenses, save };
}

// ExpenseTracker.tsx only knows the contract, not the storage mechanism
const { expenses, save } = useExpenses();
```

**Current violation — `exportToCSV` couples serialisation to the DOM** (`document.createElement('a')`):
Serialisation logic (building the CSV string) should be a pure function that can be tested independently. The DOM trigger should be a separate side-effect step.

```ts
// Pure — testable without a browser:
export function toCSVString(expenses: Expense[]): string {
  const headers = ["Date", "Amount", "Category", "Description"];
  const rows = expenses.map((e) => [e.date, e.amount.toFixed(2), e.category, e.description]);
  return [headers, ...rows].map((r) => r.join(",")).join("\n");
}

// Side effect — isolated, never called in tests:
export function triggerDownload(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
```

---

## Extending the codebase — checklist

Before shipping a new feature:

- [ ] New stateful logic is in a custom hook (`app/hooks/`), not appended to `ExpenseTracker`.
- [ ] New components are presentational: they render props and call callbacks; no `localStorage` or `fetch` inside.
- [ ] New categories: add one entry to `CATEGORY_CONFIG` (once consolidated) rather than four separate edits.
- [ ] New utility functions are pure (no DOM, no `localStorage`); side effects are isolated in their own function or hook.
- [ ] New export formats are separate handlers called from `useExport`, not new branches inside `exportToCSV`.
- [ ] Any new Client Component that reads browser APIs (`localStorage`, `window`, `document`) has the `mounted` SSR guard pattern.
- [ ] Prop interfaces stay narrow — use `Pick<>` when a component needs a subset of an existing type.