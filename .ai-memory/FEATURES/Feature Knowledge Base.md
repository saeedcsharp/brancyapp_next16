# Feature Knowledge Base

## Priority

High

## Business Impact

Medium

## AI Reading Priority

2

## Source Of Truth

- `app/feature/featureCatalog.ts`
- `app/feature/FeatureKnowledgeBase.tsx`
- `app/feature/page.tsx`
- `i18n/featureKnowledge.ts`
- `helper/apiRouteMap.ts`
- `models/enums.ts`
- `types/next-auth.d.ts`

## Purpose

`/feature` is a public, noindex internal reference for the Brancy content team. It documents only source-backed frontend capabilities and makes known access dependencies, limitations, and content-production angles searchable.

## Catalog Rules

- A catalog row requires route, component, API, permission, enum/type, or translation evidence.
- Every added, changed, completed, renamed, or removed user-facing option or capability must trigger a catalog review in the same task.
- New or changed active capabilities belong in `app/feature/featureCatalog.ts` with matching text in `i18n/featureKnowledge.ts`.
- Incomplete, local-only, mocked, unmapped, or removed capabilities must be updated in the audit-only records instead of being shown as active.
- The page does not fetch backend data and does not expose account or business-sensitive data.
- It does not invent prices, package quantities, token quantities, follower thresholds, or backend limits.
- `unknown` access is rendered as `Needs Business Logic review`.
- Routes with local mock data, TODO API markers, unmapped calls, or local-only actions belong in the audit-only section instead of the active catalog.
- The audit-only section is currently disabled: its JSX in `app/feature/FeatureKnowledgeBase.tsx` is commented out (verified 2026-09-30), so `/feature` renders only active records. Keep `auditRecords` in `app/feature/featureCatalog.ts` synchronized so the section can be re-enabled.
- On mobile, expanded feature details keep the expand control in the card's top corner, while role and access values share one row.

## Current Coverage

- 42 evidence-backed catalog records.
- Instagramer: 27 records when filtering by that role.
- Shopper: 21 records when filtering by that role.
- Advertiser: 8 records when filtering by that role.
- Multi-role: 9 records.
- AI-related: 5 records.
- Confirmed frontend-free: 1 record.
- Package, feature-entitlement, or AI-token controlled: 28 records.

The active `aiModelSettings` record describes the selected model's tone and personality, response quality, speed, credit use, text and voice-to-text tasks, and direct voice support in its English and Persian copy.

The Flow phone-number Excel export has its own active catalog record for the Message Properties route and documents its download-icon entry point, modal Export action, and six-month start-date limit in the localized description.

The existing AI prompts/visual Flows record also documents Connect to a post on saved Flow and AI prompt cards and both search lists, including replacement/activation confirmation and keyword preservation. Both modes require Instagram comment permission and Automatics/Comment access. Flow additionally requires message permission and private-reply compatibility; AI comment delivery does not require message permission, while existing private delivery is preserved only with that permission. The catalog's suggested content angle is now a workflow demonstration. This expands the existing record rather than adding a second automation capability.

That record now describes the card dashboard, full-width editors, loaded-item search/sorting and verified connected-post thumbnails. Post connection opens directly from a saved card's Not connected text, or from the connection tile beside existing post thumbnails; card-level three-dot menus are removed. `automationTemplatesPrototype` is a separate audit-only record: its clearly labeled sample carousel cannot create an automation and must not be marketed as working templates. The structured `aiFlows` catalog record remains accurate without a schema/access change; active record counts are unchanged.

The same record's English/Persian descriptions now document inline editing/deletion beside Quick Reply, Button Group and gallery-item output labels, including Enter/blur save and Escape cancel. `featureCatalog.ts` was reviewed: this refines the existing `aiFlows` component-backed workflow, with no new record, access change or count change.

The audit-only `visualIdentityPrototype` record and English/Persian descriptions reflect the Product-centered merge of Object and Custom into the Character Sheet Product option; Human and Animal remain separate. Reference images are configured in Settings with the shared creator upload appearance and retain Advanced category slots.

Role totals overlap because a single record can serve more than one role.

## Access Model

The catalog reflects frontend checks only. `LoginStatus` requires a selected Instagram account and `loginByInsta`; `packageStatus` checks the package expiry; `RoleAccess` grants owners broad access and restricts partners by `PartnerRole`. Pages can also use `messagePermission`, `commentPermission`, `insightPermission`, and `publishPermission`. The response-rule smart default list exposes View Store and Products only for `BusinessType.Shop` and `BusinessType.VShoper` sessions. Backend authorization remains authoritative.

Known feature entitlements are `PsgFeatureType.AI`, `PsgFeatureType.Lottery`, and `PsgFeatureType.CustomDomain`. The page labels them as entitlements rather than assigning a price or quota.
On `/upgrade`, AI, Custom Domain, and Winner Picker packages require an active main subscription. When it expires, those sections stay collapsed and unavailable to expand while the main package remains open for renewal.

## UI Behavior

- Role tabs filter Instagramer, Shopper, and Advertiser records.
- Search is deferred and searches translated title, description, category, access, and role text.
- Category and access filters operate locally; sorting supports title, category, and access.
- Each row expands to display usage route, prerequisites, access, known limit, content angle, and source-kind evidence.
- The usage instruction and its technical route are rendered on separate lines; long routes wrap safely on narrow screens.
- Mobile uses stacked records instead of a horizontally overflowing table.
- Direction follows `DirectionContext`; themes use existing CSS variables.
- The `/page/tools` hashtag capability is presented as one collapsible `hashtagManager` card with a shared toggle between saved hashtags and trend/search hashtags.
- Persian display copy uses plain Persian equivalents or Persian transliteration for unavoidable brand names; technical route and identifier values remain unchanged.
- Persian display copy uses a conversational, short, non-technical tone for general and younger audiences.
- Feature descriptions should explain the user's goal, the main steps, and the expected result clearly enough to understand the option without technical knowledge.

## Audit-Only Findings

The page explicitly keeps the local-only Visual Identity/Character Sheet prototype, advertising calendar/list/properties/report screens, customer-ads lifecycle UI, store properties, store statistics, the static MyLink coupon display, incomplete AI video creation, market-home mock data, buyer wallet/payment-status shells, Telegram/WhatsApp download prompts, and password/help-center stubs out of the live catalog. Their visible frontend surfaces are useful audit clues but do not prove a backend-supported Brancy capability. The Visual Identity record must remain audit-only until persistence, analysis, generation, versioning, permissions, and asset handling have source-backed contracts.

## Validation

`npx tsc --noEmit` passed after implementation. Browser validation confirmed live search, expand/collapse, role filtering, a 390px Persian RTL dark-mode layout, and no horizontal overflow.

## Change Impact

The Instagramer AI capability is currently exposed through `/Ai/creator` and `/Ai/FlowandAgent`; feature records must use these canonical routes rather than the retired Page and Message paths.

When a route, access guard, entitlement, API mapping, or user-facing workflow changes, update `featureCatalog.ts`, `i18n/featureKnowledge.ts`, this document, `CURRENT_STATE.md`, `CHANGELOG.md`, and the related domain feature document.

## Maintenance Rule

The feature catalog is a required synchronization step for every implementation task. Before marking work complete, compare the changed source behavior with `/feature`, update the matching active or audit-only record, and confirm the page still describes the current product.
