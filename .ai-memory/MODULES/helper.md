# helper

## Purpose

Shared helper and service adapter functions.

## Metadata

Priority: Critical

Business Impact: High

AI Reading Priority: 1

Source Of Truth: `helper/clientFetchApi.ts`, `helper/apiRouteMap.ts`, `helper/apiBaseUrl.ts`

Depends On: backend API contracts, auth/session helpers, localization helpers

Used By: Most routes, components, and feature flows

Change Impact: API wiring, formatting, media handling, proxy behavior, and shared utility behavior

## Business Purpose

Centralizes API calls, route maps, formatting, media processing, localization detection, timers, drafts, and utility behavior.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

`helper/` contains 39 helper source files plus `useInfiniteScroll.md` (2026-09-30).

The system-design showcase catalogs the helper files at the bottom of `/dev/systemDesign`, with live examples limited to side-effect-free utilities and explanatory cards for environment-dependent helpers.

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

- `findDayName` maps a `BusinessDay` value to a typed `LanguageKey`; UI callers must pass that key through `t(...)` before rendering it.
- `helper/counterDownHelper.ts` calculates countdowns with separate days, hours, minutes, and seconds and formats full-day values as `Xd HH:MM:SS`.
- `helper/api.ts` delays successful `UploadFile` results by one second before exposing their media URLs, giving the upload server time to make newly uploaded media fetchable by the browser.
- `helper/textByteLength.ts` provides reusable UTF-8 byte counting and Unicode-safe truncation for text limits.
- `helper/apiBaseUrl.ts` exports `resolvePublicDomain`, which maps local and legacy base domains to the public link domain for the active runtime host. It preserves paths because callers append paths after resolving the base. It also exports `getAppDomain()` and `redirectHostUrl()`, which resolve the runtime `APP_DOMAIN` environment variable (injected into `window.__APP_CONFIG__` on the client by `app/api/runtime-config/route.ts` and loaded synchronously via `<script src="/api/runtime-config" />` in `app/layout.tsx`, or read directly from `process.env.APP_DOMAIN` on the server), falling back to `NEXT_PUBLIC_BASE_APP_URL` and then `brancy.app` (normalized via `getHostname`). Both `getClientConfig()` (for non-IR/non-localhost hosts) and `redirectHostUrl()` use `getAppDomain()`.
- `helper/apiRouteMap.ts` maps `/api/preinstagramer/checkUserIsNew` to `PreInstagramer/CheckUserIsNew` for the landing-page first-login decision.
- `helper/clientFetchApi.ts` redirects browser requests to `/upgrade` when either the direct backend call or `/api/user/*` proxy returns HTTP 402.
- `helper/checkFeature.ts` exports `checkPackageFeature` for single-entitlement checks through `/api/feature/hasFeature`, plus package-detail and time-window helpers. `/page/tools` uses only `checkPackageFeature` for lottery access and does not request package details.
- `helper/convertHeicToJPEG.ts` detects HEIC/HEIF containers case-insensitively across `heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1` magic bytes, unwraps array results from `heic2any` (multi-image HEIC), and normalizes converted filenames case-insensitively to `.jpg` with `image/jpeg`.
- `helper/clientSignOut.ts` exports `clearClientAuthState()` (stops SignalR, clears `sessionStorage`, and deletes any `html-pages` Cache Storage entry) and `performClientSignOut(redirectTo = "/")` (clears client auth state, awaits NextAuth `signOut({ redirect: false })`, and performs a full `window.location.replace(redirectTo)`).
- `helper/pushNotif.ts` tracks the active SignalR session identity key, exports `stopSignalR()` to disconnect and cancel pending reconnect timers/buffers, and reconnects cleanly when the authenticated user or selected Instagramer account changes.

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

`useInfiniteScroll.ts` stops pagination by calling `onDataFetched([], false)` when a fetch returns no items or only IDs already in `currentData`. It also holds an internal terminal-page guard, so automatic container checks cannot retry an exhausted cursor even if a consumer does not persist that value; consumers should still persist it to keep their visible state synchronized.

## Utilities

Utility functions live in local files where applicable.

`counterDownHelper.ts` calculates link countdowns from Unix timestamps in seconds. It separates durations into days, hours, minutes, and seconds; `formatTime` includes the day segment only when it is non-zero.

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

- `APP_DOMAIN`: runtime environment variable (set per deployment in `docker-compose.yml` without rebuilding) configuring the default app domain for `helper/apiBaseUrl.ts` client endpoints and `redirectHostUrl()` (served to the browser via `GET /api/runtime-config`; defaults to `NEXT_PUBLIC_BASE_APP_URL`, then `brancy.app`).
- `NEXT_PUBLIC_BASE_APP_URL`: optional build-time fallback for `APP_DOMAIN` in `helper/apiBaseUrl.ts`.

## Related Files

`helper/` contains 39 helper source files plus `useInfiniteScroll.md` (2026-09-30).

## Related Modules

See `MODULE_INDEX.md`.

## Known Issues

No confirmed module-specific issue recorded at initialization.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-08-12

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
