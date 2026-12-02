# models

## Purpose

Shared domain types, enums, interfaces, mocks, and toggles.

## Business Purpose

Defines the DTO and enum vocabulary used by UI and API code.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

`models/enums.ts`, `models/interfaces.ts`, `models/mockData.ts`, and related files.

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

The image-creator API contract uses `IImageCreator`, `IImageCreatorModel`, and `IImageCreatorInput`. Generated images use `IGetImage`; paginated image history uses `IGetImages` with `items: IGetImage[]` and a nullable string `nextMaxId`. Generated videos use the parallel `IGetVideo` contract with `videoUrl`, and paginated video history uses `IGetVideos`. Token estimation uses `IGetImageUsageRequest` and `IImageUsageInput`; every dynamic value is serialized to a string, including JSON-stringified media filename arrays. `IGetImageUsageRequest` also has optional nullable `characterType` (`CharacterType` enum: All=-1, Human=0, Product=1, Object=2, Animal=3, Custom=4), `characterName`, and `characterDescription`, used by the Character Sheet for `GetImageUsage`/`CreateImage`.

`IMaxSize.limitBox` is `ILimitBox | null` (the `/Shopper/Product/GetMaxSize` endpoint omits a response schema in Swagger; nullability is per backend contract).

## Enums

Enums are in local files or shared `models/enums.ts`.

`InputType` mirrors the backend values in order: `Text`, `EnumV1`, `Number`, `Range`, `EnumV2`, `Boolean`, `ImageArray`, `VideoArray`, `IntRange`, and `AudioArray`.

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

`models/enums.ts`, `models/interfaces.ts`, `models/mockData.ts`, and related files.

## Related Modules

See `MODULE_INDEX.md`.

## Known Issues

No confirmed module-specific issue recorded at initialization.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-07-26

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
