---
name: brancy-build-verify
description: "Run Brancy verification checks safely: TypeScript type-checking (tsc --noEmit), focused ESLint on changed files (never repo-wide --fix), webpack production build with route-table regression check, and cleanup of auto-rewritten tracked artifacts (next-env.d.ts, public/sw.js, public/sw.js.map, tsconfig.tsbuildinfo). Use before finishing changes or troubleshooting build/type errors."
argument-hint: "Optional list of changed files or check scope (tsc, lint, build)..."
---

# Brancy Build & Verification

Use this procedure to validate changes in `brancyapp_next16` without polluting git history or triggering repo-wide lint churn.

## 1. TypeScript Check

Run:

```bash
npx tsc --noEmit
```

- **Known gotcha**: If routes were recently added or removed, `tsc --noEmit` can fail on stale `.next/types/*` entries until `npm run build` regenerates them. Do not misdiagnose stale `.next/types` as a source error.

## 2. Focused ESLint (Changed Files Only)

Run ESLint **only** on the specific files you touched:

```bash
npx eslint path/to/changedFile.tsx path/to/otherFile.ts
```

- `eslint.config.mjs` downgrades all rules to `warn` (the full repo baseline has ~4,500 warnings and 0 errors).
- **NEVER** run repo-wide `eslint --fix` or `npm run lint -- --fix`.
- Ensure your modified files introduce no new errors and minimal/no new warnings.

## 3. Production Build (When Needed)

Run when modifying routes, `next.config.js`, dynamic imports, layouts, or verifying stale `.next/types`:

```bash
npm run build
```

- Uses `next build --webpack` (~2.5 minutes).
- **Route-table regression check**: Compare route lines (`grep -E '^(├|└|┌)'`) before and after if modifying `app/` routes or `middleware.ts`.
- Remember `legacy-pages/api/*` is NOT routed by Next.js and will not appear in build routes.

## 4. Clean Up Auto-Rewritten Tracked Artifacts

`npm run build` automatically rewrites tracked generated files:

- `next-env.d.ts`
- `public/sw.js`
- `public/sw.js.map`
- `tsconfig.tsbuildinfo`

After verifying the build, inspect `git status` and restore any unintentionally modified generated artifacts with:

```bash
git checkout -- next-env.d.ts public/sw.js public/sw.js.map tsconfig.tsbuildinfo
```

(Only keep `public/sw.js*` changes if PWA service-worker regeneration was an explicit goal of the task.)

## 5. Dependency & Helper Safety Notes

- If installing packages, npm requires `--legacy-peer-deps`.
- If deleting any file in `helper/`, check `app/dev/systemDesign` (it catalogs helper filenames by string).
- Do not edit `app/dev/` routes (such as `app/dev/package/page.tsx`) without explicit user approval.
