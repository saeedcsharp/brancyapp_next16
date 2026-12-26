# Bugs

## Known Bugs

Google login returned to the landing page because `/googleoauth` sat inside the `(instagramer)` route group, whose layout requires a session, so the code was never exchanged. Fixed on 2026-12-25 by moving the route to `app/googleoauth`. Live Google sign-in verification pending.

Google login redirect now follows the current origin (2026-12-26). Each origin still needs its `/googleoauth` URI registered in Google Cloud Console, and its backend must exchange the code with the same URI. `POST /SSO/GoogleLogin` accepts only `code`, so localhost and patran.ir, which share `api.patran.ir` from a local server, need backend support.

AI Flow history could advance its index beyond the stored entries when initialization or state updaters were replayed, causing Undo to throw while testing inline button editing. Fixed on 2026-10-29 by computing history-backed updates outside React's functional state updater and deriving the next history index from the same rendered index used to truncate entries. Source-backed tests cover replayed initialization/updaters, atomic button edits/deletions, Undo/Redo, the 50-entry bound and redo branching.

Quick Reply and gallery-item additions previously reused an existing socket ID after deleting a non-final button. Fixed on 2026-10-29 by checking retained IDs before assigning the next output ID; connections to surviving buttons retain their identities.
The home dashboard could crash with "Cannot read properties of undefined (reading 'find')" when `GetTiles` (or other home requests) failed or returned a value without `items`, e.g. during PWA first launch before the session was fully ready. Fixed on 2026-11-30 by only storing successful responses and guarding `items.find`. Live PWA verification pending.

New Direct threads created by an incoming SignalR message showed all items as owner-sent because `GetThread` returned `sentByOwner: true` for every item at that moment. Worked around on 2026-11-06 in `directInbox.tsx` by deriving `sentByOwner` from the hook sender's `UserId`; the backend `GetThread` response for freshly created threads should still be checked.

The shared DotMenu could open outside the viewport when triggered from a bottom-row automation card. Fixed on 2026-10-27 by measuring the portalled menu and clamping its fixed coordinates to an 8px viewport inset. Synthetic browser checks cover the lower-row action and keyboard Escape. The redesigned dashboard also cancels stale debounced searches instead of retaining the inbox's time-locked search behavior.

The general and media auto-reply editors previously placed their activation switches inside the inactive `fadeDiv`, preventing users from re-enabling a paused reply. Fixed on 2026-10-04 by applying the inactive state only to the settings content; automated component coverage remains pending.

The Ice Breaker deletion persistence bug was fixed on 2026-09-24. `Properties.tsx` (now `tools.tsx`) previously sent the pre-deletion button list to `UpdateIceBreaker`; it now sends the filtered list without the selected item. Automated component coverage remains pending.

The upgrade-page close action was fixed on 2026-09-20 by replacing the duplicated click/keyboard navigation with one guarded `router.replace("/home")` handler. Native button keyboard activation remains available, and repeated activation after navigation starts is ignored.

The home dashboard loading screen was fixed on 2026-09-19. `IngageInfo` previously initialized its loading flag from `LoginStatus(session)` and never cleared it for an authenticated session, hiding all home tiles indefinitely. The flag now follows the home tile data state; live browser verification confirmed five home tile sections render after refresh.

The Instagram connection flow previously showed only a warning for Iranian IPs and blocked the redirect when the country code was absent. Fixed on 2026-09-08 by using the shared invalid-IP modal and matching `SwitchAccount`; live browser coverage remains pending.

On 2026-09-08, a notification-only render was confirmed to retrigger `InstaProvider` account checks because its legacy router object changed identity. Using `next/navigation` fixes this dependency defect in a focused synthetic test. Whether this fully resolves the reported AI-notification browser reload remains unverified with live backend events.

The first-load create-story/create-post query hydration bug was fixed on 2026-09-07. Query-backed draft, pre-story, and pre-post data now reloads when router values arrive after the initial render instead of requiring a browser reload.

The iOS Safari create-story image upload issue was fixed on 2026-09-07 by removing the story-only compressor/canvas path and uploading the original `File` directly, matching the working create-post upload flow without changing image dimensions. Automated iOS browser coverage remains unavailable.

The create-post video cover HEIC upload issue was fixed on 2026-09-07 by converting the selected iPhone file to JPEG before validation and upload, and by waiting for the preview image to load before reading dimensions. Automated iOS browser coverage remains unavailable.

MyLink feature-order mapping errors were fixed on 2026-09-01 by safely handling missing backend order items: missing IDs default to `0` and missing active flags default to `false`.

The global browser-compatibility layout issues reported on 2026-08-04 were reduced by standardizing root scrollbars, reserving scrollbar space, replacing vulnerable viewport sizing in shared landing modals, and removing unsupported landing-header anchor positioning. Remaining feature-level overflow rules require browser visual regression coverage before they can be safely migrated in bulk.

Product-detail media drag reordering was fixed on 2026-08-23 in both product editors by applying a dnd-kit horizontal-axis modifier and an 8px pointer activation distance; vertical pointer movement no longer changes sortable transforms.

No confirmed runtime bugs remain from the chart navigation issue addressed on 2026-07-20 or the AI-route navbar/sidebar logo issues addressed on 2026-07-25. The market mobile navbar logo mismatch was fixed on 2026-08-22 by aligning route enum values with the actual App Router paths. The `/message/Properties`, `/setting/subAdmin`, and `/advertise/Properties` navbar visibility issues were fixed on 2026-09-19 by aligning desktop and mobile route matching with lowercase pathname normalization; these tabs now also receive the correct active index.

The shared Tooltip ancestor-clipping issue was fixed on 2026-07-28 by rendering tooltip content through `document.body` and tracking the trigger's viewport position.

The shared DotMenu ancestor-clipping issue was fixed on 2026-08-20 by rendering the open menu through `document.body` and tracking fixed viewport coordinates instead of relying on a parent stacking context or component-level `z-index`.

The stale-state `clientContext` mismatch in AI image generation was fixed on 2026-07-26 by sending the locally generated value with the request and retaining it for SignalR notification filtering.

The customer shop sign-in flash on reload was fixed on 2026-08-10 by handling the NextAuth `loading` status separately from an unauthenticated session and moving the role redirect out of render.

The General settings language radio hydration mismatch was fixed on 2026-08-12 by keeping the initial language state aligned with English-first i18n initialization and applying `localStorage` after mount.

The brush line chart numeric-label hydration mismatch was fixed on 2026-08-13 by making count formatting use an explicit `en-US` locale instead of the runtime default locale.

The main subscription remaining-time display was fixed on 2026-08-17 by calculating the duration from the expiry timestamp to the current time and clamping expired values to zero.

The AI-flow sender-username mention was fixed on 2026-08-17 so it inserts `[SENDER_USERNAME]` into the manual prompt instead of being added as a selected tool, cannot inherit another tool's selected state, and is disabled in prompt-analysis mode.

The direct inbox pagination stop bug was fixed on 2026-08-21. The general and business `fetchMore` callbacks now return the threads fetched from `/api/message/GetDirectInbox` instead of returning an empty array, which previously caused `useInfiniteScroll` to mark the cursor exhausted immediately. The inbox cursor is documented as nullable because the backend returns `null` for the final page.

The direct inbox terminal-page render crash was fixed on 2026-08-21. Threads returned with an empty `items` array no longer cause `sentByOwner`, `text`, or `createdTime` access on an undefined first item.

The Last Messages direct-link selection bug was fixed on 2026-08-27. Direct inbox now waits for the legacy router and loaded inbox categories before selecting the `threadId` from `/message/direct?threadId=...`.

The DirectInbox initial-render crash was fixed on 2026-08-27. Deep-link query access now tolerates the legacy router's temporarily undefined query object.

The Last Messages chat-selection issue was fixed on 2026-08-27. DirectInbox now reads the deep-link `threadId` from `window.location.search`, so the matching loaded General or Business thread is selected in the mixed router bridge.

The direct inbox category-request crash was fixed on 2026-08-22. Failed initial or pagination requests no longer rethrow `inboxError` during render, so a 500 from one category does not replace the entire inbox with the global error page.

The comment inbox pagination stop bug was fixed on 2026-08-21. Post and Story `fetchMore` callbacks now return the media fetched from `/api/Comment/GetInbox` instead of returning an empty array, and `ICommetInbox.oldestCursor` is nullable for the final page. Story page appends also ignore duplicate media IDs.

The AI-flow connection lag and misalignment during zoom was fixed on 2026-08-21 by refreshing measured Socket positions in `useLayoutEffect` after the canvas transform commits and removing delayed zoom refresh timers.

## Watchlist

- Bulk product saves issue one `/api/product/CreateSubProducts` request per selected product. The backend map exposes no atomic bulk-update endpoint, so a later request can fail after earlier products have already been updated; the UI reports the failed response and refreshes only after complete success.
- Mixed legacy router and App Router behavior can regress redirects or query handling.
- API map casing or missing entries can break direct backend calls.
- Generated PWA service worker files can become stale if not regenerated after build changes.
- Chart containers whose parent remains hidden or has zero size until a later interaction should continue to be monitored; the brush chart now ignores zero-size measurements and relies on `ResizeObserver` for the transition to a usable size.

---

# AI Maintenance Policy

This document is part of the project knowledge base.

Before modifying related code:

- Read this document.
- Understand the documented architecture and rules.

After modifying related code:

- Update this document if information changed.

Keep documentation synchronized with the implementation.

---
