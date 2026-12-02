# legacy-pages/ai

## Purpose

Legacy page controller module for the `/Ai/creator` media-generation workspace (and `/dev/characterSheet`).

## Business Purpose

Owns the Brancy AI media-creation workspace (`PageAI`) for generating and managing AI images, videos, voices, and character sheets.

## Responsibilities

- `legacy-pages/ai/index.tsx`: `PageAI` controller (session/entitlement checks with `sessionStorage` caching, creator loading, media history fetching and cursor pagination, pending generations, SignalR push handling, model-picker and generated-media modals).
- `legacy-pages/ai/pageAI.module.css`: Two-column workspace layout styles.

Selecting an image, video, audio, or character-sheet creator also selects its corresponding history filter and lazy-loads that history if needed. The history filter can still be changed independently.

## Architecture

Moved from `legacy-pages/page/ai/` on 2026-11-28 to align with the top-level `/Ai` route. Rendered by App Router wrappers `app/(instagramer)/Ai/creator/page.tsx` and `app/dev/characterSheet/page.tsx`, consuming UI components from `components/ai/`.

## Folder Structure

`legacy-pages/ai/`

## Dependencies

- `brancy/components/ai/*` (`MediaCreator`, `MediaLibrary`, `CharacterSheet`, `popup/*`)
- `brancy/components/design/modal`, `brancy/components/notifications/notificationBox`, `brancy/components/notOk/loading`, `brancy/components/notOk/notFeature`
- `brancy/helper/clientFetchApi`, `brancy/helper/pushNotif`, `brancy/helper/useInfiniteScroll`, `brancy/helper/loadingStatus`, `brancy/helper/pako`

## Reverse Dependencies

- `app/(instagramer)/Ai/creator/page.tsx`
- `app/dev/characterSheet/page.tsx`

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
