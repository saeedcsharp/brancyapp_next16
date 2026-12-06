# components/switchAccount

## Purpose

Component module for switchAccount UI and feature concerns.

## Business Purpose

Supports Brancy switchAccount workflows or shared UI.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

components/switchAccount/.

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

components/switchAccount/.

## Related Modules

Parent module: `components`.

## Known Issues

When an account switch starts, the component notifies the hosting page before updating the NextAuth session. Hosts can use this to stop session-dependent requests while navigation to the selected account begins.

The Add Account IP check reports an Iranian or undetected IP and its redirect continuation through the optional `onInvalidIp` callback; the hosting layout owns the localized invalid-IP modal, warning SVG, explanatory automatic-Instagram-redirect message, and shared `CounterDownNotRing` ten-second countdown. Continue or timeout redirects, while Close/backdrop dismissal clears the continuation and does not call the redirect API. Other detected countries and IP lookup failures continue through the Instagram redirect flow. Instagram destinations use full browser navigation with the runtime host, preventing external redirect URLs from being interpreted as Next.js internal routes or returning to the current site.

The modal body is implemented by `invalidIpModalContent.tsx` as a fragment rendered directly inside the host `<Modal classNamePopup="popupMini">` container (without a duplicate inner `.popupMini` wrapper); the layout supplies the fixed expiry timestamp and action callbacks.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-12-06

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
