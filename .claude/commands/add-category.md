Add a new expense category to the project: $ARGUMENTS

The argument format is: `<CategoryName> <hex-color>`
Example: `/add-category Health #10b981`

## Instructions

### 1. Validate input

Parse `$ARGUMENTS` into:
- `name` — the category label (PascalCase, e.g. `Health`)
- `color` — a hex color string (e.g. `#10b981`)

If either is missing or the color is not a valid hex code (`#` followed by 3 or 6 hex digits), stop and tell the user the expected format.

Derive a Tailwind background+text pair from the hex hue. Pick the closest match from the existing pattern in `app/utils/calculations.ts` (e.g. `bg-emerald-100 text-emerald-700`).

### 2. Read the files that must change

Read all three before making any edits:
- `app/types/expense.ts`
- `app/utils/calculations.ts`
- `app/components/FilterBar.tsx` (to verify the category dropdown renders from `CATEGORIES`)

### 3. Apply all four edits atomically

Make every edit before reporting success. Do not stop after one.

**Edit 1 — `app/types/expense.ts`:** Add the new name to the `Category` union:
```ts
export type Category =
  | "Food"
  | ...
  | "<CategoryName>";  // ← add here
```

**Edit 2 — `app/utils/calculations.ts`, `CATEGORIES` array:**
```ts
export const CATEGORIES: Category[] = [
  ...,
  "<CategoryName>",  // ← add here
];
```

**Edit 3 — `app/utils/calculations.ts`, `CATEGORY_COLORS`:**
```ts
export const CATEGORY_COLORS: Record<Category, string> = {
  ...,
  <CategoryName>: "<hex-color>",
};
```

**Edit 4 — `app/utils/calculations.ts`, `CATEGORY_BG`:**
```ts
export const CATEGORY_BG: Record<Category, string> = {
  ...,
  <CategoryName>: "<tailwind-bg-text-classes>",
};
```

### 4. Verify TypeScript consistency

After all edits, confirm that `Category`, `CATEGORIES`, `CATEGORY_COLORS`, and `CATEGORY_BG` all contain exactly the same set of members. Print a checklist:

```
Category union          ✓  <CategoryName> added
CATEGORIES array        ✓  <CategoryName> added
CATEGORY_COLORS         ✓  <CategoryName>: "<hex>"
CATEGORY_BG             ✓  <CategoryName>: "<tailwind classes>"
FilterBar dropdown      ✓  renders from CATEGORIES (no change needed)
```

If any of the four definitions are out of sync, TypeScript will report `Type '"<CategoryName>"' is not assignable` errors — flag this and list which definitions need correction.