Audit the expense tracker codebase for SOLID principle violations and produce a prioritised remediation plan.

## Instructions

### 1. Read the full codebase

Read every file listed below before drawing any conclusions:
- `app/components/ExpenseTracker.tsx`
- `app/components/ExpenseForm.tsx`
- `app/components/ExpenseList.tsx`
- `app/components/FilterBar.tsx`
- `app/components/Charts.tsx`
- `app/components/SummaryCards.tsx`
- `app/components/CategoryBreakdown.tsx`
- `app/components/Toast.tsx`
- `app/components/DeleteConfirmModal.tsx`
- `app/utils/calculations.ts`
- `app/utils/storage.ts`
- `app/types/expense.ts`

Also read `CLAUDE.md` for the violations already documented.

### 2. Audit each SOLID principle

For each principle, apply the React/Next.js-specific definition from `CLAUDE.md`:

**S — Single Responsibility**
- Flag any component that manages more than one concern (state + layout + side effects together)
- Flag any utility file that mixes pure functions with DOM access or style constants
- Flag any hook (once they exist) that handles unrelated state slices

**O — Open/Closed**
- Flag any `switch`/`if-else` that branches on `Category` values instead of using lookup maps
- Flag any function that must be modified (not just extended) to support a new export format or category
- Flag scattered multi-file updates required by a single logical change

**L — Liskov Substitution**
- Flag any component prop interface that is structurally incompatible with sibling components that serve the same role
- Flag any `Category`-specific branching that would silently break if a new category were added

**I — Interface Segregation**
- Flag any component receiving more props than it uses (especially full `Expense` objects when only 1–2 fields are needed)
- Flag prop drilling more than two levels deep

**D — Dependency Inversion**
- Flag any component or hook that imports directly from `utils/storage.ts` (should go through an abstraction)
- Flag any utility function that calls `document.*` or `window.*` inline rather than isolating the side effect

### 3. Score each violation

Rate each finding:

| Severity | Meaning |
|----------|---------|
| 🔴 High | Blocks extension, causes bugs when the codebase grows, or violates the documented CLAUDE.md rules |
| 🟡 Medium | Creates friction and duplication but works today |
| 🟢 Low | Style/organisation improvement with no immediate risk |

### 4. Output the report

Write `docs/reports/solid-audit.md` with the following sections:

#### Executive summary
One paragraph: overall health, count of violations by severity.

#### Violations by principle
For each of the five principles, a table:

| File | Line(s) | Violation | Severity | Recommended fix |
|------|---------|-----------|----------|-----------------|

#### Prioritised remediation plan
An ordered list of changes to make, highest-severity first. For each:
- What to change
- Which file(s) to create or modify
- Estimated scope (single file / multiple files)

#### What is already correct
A short section acknowledging the parts of the codebase that correctly follow SOLID — so future contributors know which patterns to copy.

### 5. Confirm

```
Audit complete: docs/reports/solid-audit.md
Violations found: N high / N medium / N low
```
