# components/ai

## Purpose

Component module for AI media creation, character sheet, media library, and generated-media modals used by the `/Ai/creator` route (and `/dev/characterSheet`).

## Business Purpose

Supports Brancy AI image, video, voice, and character sheet generation workflows, provider/model selection, prompt suggestions, and generated-media history/preview modals.

## Responsibilities

Owns the AI creator UI components previously located under `components/page/ai/`:

- `components/ai/mediaCreator.tsx` & `mediaCreator.module.css`
- `components/ai/MediaLibrary.tsx` & `MediaLibrary.module.css`
- `components/ai/CharacterSheet.tsx` & `CharacterSheet.module.css`
- `components/ai/popup/AiModelList.tsx` & `AiModelList.module.css`
- `components/ai/popup/CharacterSheetPicker.tsx` & `CharacterSheetPicker.module.css`
- `components/ai/popup/GeneratedImageModal.tsx`
- `components/ai/popup/GeneratedVideoModal.tsx`
- `components/ai/popup/GeneratedAudioModal.tsx`
- `components/ai/popup/generatedMediaHelpers.ts`
- `components/ai/popup/Modal_Generated.module.css`
- `components/ai/popup/imagePromptSuggestions.tsx` & `imagePromptSuggestions.module.css`

## Architecture

Follows existing Next/React/TypeScript project conventions with `brancy/*` path aliases. Components are consumed by `legacy-pages/ai/index.tsx` (rendered by `app/(instagramer)/Ai/creator/page.tsx` and `app/dev/characterSheet/page.tsx`).

## Folder Structure

`components/ai/` (moved from `components/page/ai/` on 2026-11-28 to align with the top-level `/Ai` route).

## Execution Flow

`PageAI` (`legacy-pages/ai/index.tsx`) owns session checks, feature entitlement caching, media history pagination, creator lists, model selection state, SignalR notifications, and modal wrappers, passing props and callbacks into `MediaCreator`, `CharacterSheet`, `MediaLibrary`, and the popup components under `components/ai/popup/`.

`MediaCreator` renders each model's `inputModelTypes` dynamically; an input's optional localized `description*` (current language, fallback `descriptionEn`) is shown via the shared `Tooltip` info icon beside its label (native `title` on `CheckBoxButton` / range-square handles).

The settings section is omitted when the selected model has no visible settings or supplied settings content: externally supplied inputs and enum inputs without options are excluded. Character Sheet supplies its image reference input inside Settings using the creator upload/preview styling while retaining type-specific Advanced slots.

Character Sheet accordion headers use the creator settings header and folding icon style; native button keyboard access and independent open states are retained.

Character Sheet identity name, description and prompt remain visible independently of accordion states and appear before the subject-type accordion.

Character Sheet keeps its local draft and individual reference removal without a reset-all draft button.

Character Sheet lists Product first and merges former Object and Custom subjects into Product, including reference slots and prompt guidance. Human remains the default; old Object/Custom drafts restore as Product.

Selecting a media type in the creator also switches `MediaLibrary` to that type. The library's own filter remains independently selectable.

## Dependencies

- `brancy/components/design/*`, `brancy/components/notifications/notificationBox`, `brancy/components/notOk/loading`
- `brancy/helper/api`, `brancy/helper/apiBaseUrl`, `brancy/helper/checkFeature`, `brancy/helper/clientFetchApi`, `brancy/helper/DownloadImage`, `brancy/helper/manageTimer`, `brancy/helper/numberFormater`
- `brancy/models/enums`, `brancy/models/interfaces`

## Reverse Dependencies

- `legacy-pages/ai/index.tsx`
- Internal imports within `components/ai/` (`CharacterSheet.tsx` -> `mediaCreator.tsx`; `mediaCreator.tsx` -> `popup/AiModelList.tsx`, `popup/CharacterSheetPicker.tsx`; modals -> `./generatedMediaHelpers`).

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
