# context

## Purpose

React context providers and shared context helpers.

## Business Purpose

Provides cross-cutting direction and Instagram account context.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

`context/directionContext.tsx`, `context/instaInfoContext.tsx`, `context/LinkifyText.tsx`.

## Execution Flow

Execution starts from imports, route rendering, or helper calls depending on the module.

## Data Flow

Data enters through props, Next route params, session state, browser state, or backend API responses.

## Dependencies

See imports in related files and dependency docs.

## Reverse Dependencies

Used by routes, components, helpers, or build tooling where imported.

## Public APIs

Exports are defined by source files in the module.

## Internal APIs

Local helpers and non-exported functions stay module-private.

## Classes

No class inventory was generated for this module during initialization unless listed in related files.

## Functions

See related source files for exported functions and local helpers.

## Components

React components are present when the folder contains `.tsx` UI files.

## Hooks

React hooks are present when named `use*` functions/files exist.

## Utilities

Utility functions live in local files where applicable.

## Services

Service integration happens through helper APIs or route handlers when applicable.

## Providers

Providers are documented where the module defines React providers.

## Repositories

No repository pattern implementation was discovered in this module.

## Types

Types are in local files or shared `models/` and `types/`.

## Interfaces

Interfaces are in local files or shared `models/interfaces.ts`.

## Enums

Enums are in local files or shared `models/enums.ts`.

## Configuration

Configuration is local to the folder unless documented in `CONFIGURATIONS.md`.

## Database Usage

No local database objects were discovered. Data persists through external backend APIs where applicable.

## State Management

Mostly React local state, context, NextAuth session, or external state from backend APIs.

`InstaProvider` uses the stable `next/navigation` router. The legacy compatibility router creates a new object on every render, which previously invalidated `refreshToken`, `GetAccountInfo`, and the account effect when notification state changed. Notification-only updates must not trigger account/session requests; session changes still drive the existing expiry and account checks.

`InstaInfoContext` exposes `refreshAccountInfo()` (the provider's `GetAccountInfo`) to force a `GetInfo` session update; it resolves `false` when skipped because another account/token update is running. `/payment/success` uses it so a purchased package reaches the session immediately.

`InstaProvider` resets `userInfo`, `value`, `lastUpdateRef`, and `isUpdatingRef` whenever the active session account key (`id:currentIndex:instagramerId`) changes or clears, stops SignalR when unauthenticated, and delegates `ResponseType.Forbidden` sign-outs to `performClientSignOut("/")`. `DirectionProvider` calls `stopSignalR()` when `session` becomes `null`.

## External Integrations

External services are accessed through Brancy backend APIs unless this module documents another integration.

## Security

Do not expose tokens, secrets, or user data. Follow auth and redirect rules.

## Permission Rules

Use `RoleAccess`, session permission flags, and backend authorization where relevant.

## Performance

Keep renders and network calls scoped; avoid unnecessary broad fetches.

## Caching

PWA, Next, browser, or backend caching applies only where configured.

## Environment Variables

No module-specific env vars documented unless related files read them.

## Related Files

`context/directionContext.tsx`, `context/instaInfoContext.tsx`, `context/LinkifyText.tsx`.

## Related Modules

See `MODULE_INDEX.md`.

## Known Issues

No confirmed module-specific issue recorded at initialization.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-07-19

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
