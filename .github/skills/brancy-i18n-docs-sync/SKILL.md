---
name: brancy-i18n-docs-sync
description: "Synchronize Brancy localization across all eight locales (en, fa, ar, az, fr, gr, ru, tr), update the /feature catalog (app/feature/featureCatalog.ts and i18n/featureKnowledge.ts), and keep .ai-memory documentation in sync after code changes. Use when adding, renaming, or removing UI text, user-facing features, or completing any Brancy implementation task."
argument-hint: "Describe the feature or keys changed to synchronize..."
---

# Brancy i18n, Feature Catalog & Docs Sync

Use this workflow whenever a change introduces/modifies UI text, adds/changes/removes a user-facing capability, or completes an implementation task in Brancy.

## 1. Eight-Locale i18n Synchronization

Whenever UI strings are added, renamed, or removed:

1. Add/update the enum key in `i18n/languageKeys.ts`.
2. Update **all eight** locale files so key sets remain 100% aligned:
   - `i18n/en.ts` (English)
   - `i18n/fa.ts` (Persian)
   - `i18n/ar.ts` (Arabic)
   - `i18n/az.ts` (Azerbaijani)
   - `i18n/fr.ts` (French)
   - `i18n/gr.ts` (German — note Brancy uses `gr` as the German locale code)
   - `i18n/ru.ts` (Russian)
   - `i18n/tr.ts` (Turkish)
3. Preserve interpolation placeholders (e.g., `{{number}}`, `{{carrier}}`) identically across all 8 files.
4. Never leave hardcoded display text in components when a `LanguageKey` should be used.

## 2. `/feature` Catalog Synchronization

Required for **every** change that adds, changes, completes, renames, or removes a user-facing option or capability:

1. Update `app/feature/featureCatalog.ts` (keep routes, roles, and active vs audit-only status accurate to source code).
2. Update `i18n/featureKnowledge.ts` across all supported locales.
3. Follow Brancy's Persian `/feature` copy rules:
   - Use plain, conversational, non-technical Persian suitable for general and younger audiences.
   - Use plain Persian equivalents or Persian transliteration for unavoidable brand names.
   - Keep technical routes and identifier values unchanged.

## 3. `.ai-memory/` Knowledge Base Synchronization

Documentation is part of the implementation. Update every affected document:

1. `.ai-memory/CURRENT_STATE.md` — reflect current shipped behavior.
2. `.ai-memory/CHANGELOG.md` — add a dated bullet (`- YYYY-MM-DD: ...`) summarizing the change and key files.
3. Affected module doc(s) under `.ai-memory/MODULES/` (e.g., `components-messages.md`, `components-store.md`, `helper.md`).
4. Affected feature/decision docs under `.ai-memory/FEATURES/` or `.ai-memory/DECISIONS/` when behavior or architecture changes.
5. `.ai-memory/MODULE_INDEX.md` — update if new modules were added or removed (and archive removed module docs in `.ai-memory/ARCHIVE/`).
6. `.ai-memory/TODO.md` / `.ai-memory/BUGS.md` — update if tasks or known bugs were resolved or discovered.

## Verification Checklist

- [ ] Every new `LanguageKey` exists in `i18n/languageKeys.ts` and all 8 files under `i18n/`.
- [ ] All interpolation tokens match across all 8 locales.
- [ ] `app/feature/featureCatalog.ts` and `i18n/featureKnowledge.ts` updated (if user-facing).
- [ ] `.ai-memory/CURRENT_STATE.md`, `CHANGELOG.md`, and affected `MODULES/*.md` updated.
- [ ] No secrets, `.env` values, or merge-conflict markers introduced in any doc.
