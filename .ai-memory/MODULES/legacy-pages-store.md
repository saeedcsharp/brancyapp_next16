# legacy-pages/store

## Purpose

Legacy page module for store routes and workflows.

## Business Purpose

Preserves existing Brancy store feature behavior during App Router migration.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

legacy-pages/store/.

## Execution Flow

Execution starts from imports, route rendering, or helper calls depending on the module.

## Data Flow

Data enters through props, Next route params, session state, browser state, or backend API responses.

The statistics page composes the store sales cards with `CouponManager`, controls separate page-level `Modal` instances for create and update coupon workflows, and owns coupon loading, `isActive`/`isPrivate` filtering, cursor pagination through the `nextMaxId` query and the last `IUserCoupon.couponId`, creation, updates for `couponId`/`expireTime`/`maxCount`/`showInBio`, visibility activation through `Shopper/Coupon/ActivateCoupon`, visibility removal through `Shopper/Coupon/DeleteCoupon`, and related server state. The child store components receive data and callbacks while the page retains its existing shopper and partner authorization guards.

The store properties business-hours summary always renders Monday through Sunday. Days present in the backend/local business-hours array use their configured hours; missing days are represented only in the display projection and are shown as closed, without changing the editor's state shape.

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

legacy-pages/store/.

## Related Modules

Parent module: `legacy-pages`.

## Known Issues

Product-detail pages are consumed through an App Router client wrapper. The wrapper reads the `tempId` query parameter with `useSearchParams` and renders the legacy page beneath Suspense to preserve compatibility with the page's client-only session and legacy router dependencies.

`legacy-pages/store/orders.tsx` guards its initial `fetchData()` (`GetOrdersByStatus` / `GetOrdersByStatuses`) call with `session.user.currentIndex !== -1 && packageStatus(session)` so switching to the User Panel or lacking an active package never triggers shopper order requests.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-08-09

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
