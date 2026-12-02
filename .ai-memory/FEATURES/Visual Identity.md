# Visual Identity

## Priority

High

## Business Impact

High when backend contracts exist; prototype only today.

## AI Reading Priority

2

## Source Of Truth

- `components/ai/CharacterSheet.tsx`
- `components/ai/CharacterSheet.module.css`
- `components/ai/mediaCreator.tsx`
- `components/ai/popup/CharacterSheetPicker.tsx`
- `app/dev/characterSheet/page.tsx`
- `app/dev/page.tsx`
- `app/feature/featureCatalog.ts`
- `i18n/featureKnowledge.ts`

## Current Scope

The AI workspace (`PageAI`, `legacy-pages/ai/index.tsx`) exposes Character sheet as a fourth creator tab next to Images/Videos/Voices (`MediaTab` `charactersheet` → creator tab `createcharactersheet`, query `type=4`) and as a fourth `MediaLibrary` history filter (`PendingMediaType` `charactersheet`). On that tab `PageAI` renders `CharacterSheet` (passing `setActiveTab` so the shared media tabs stay visible) with its own model selection (`characterSheetModelSelection`). The Dev Panel link `/dev/characterSheet` renders `PageAI` with `characterSheet`, which starts on this tab with media tabs and history filters hidden. `PageAI` loads image creators and owns the model-list popup, `hasFeatureCount`/NotFeature popup, `CreateImage` (with `clientContext`), pending generations, and SignalR results. For the character-sheet tab `PageAI` removes Text to Image models (name/displayName normalized to `texttoimage`) from the creators passed to `CharacterSheet` and the model-list popup; creators left with no models are hidden.

`CharacterSheet` renders `MediaCreator` (media tabs shown only when `setActiveTab` is passed) and injects the subject-type accordion through `afterPromptContent`, after the identity and prompt fields:

- Choose the subject type: Product, Human, Animal; Auto/Advanced reference mode. Product is listed first and covers the former Object and Custom subjects, including their component and distinctive-detail reference slots. Human remains the initial default. Saved Object and Custom drafts migrate to Product while retaining other draft fields. Identity name (`characterName`, required: usage calculation and Create stay disabled until it is non-empty, via the `MediaCreator` prop `extraFieldsAreValid`) and description (`characterDescription`) inputs live in the prompt section.
- Add reference images is an option inside Settings when the selected model has an `InputType.ImageArray` input. It uses the video creator's upload-tile and preview styling; the first image input's `maxArrayLength` and `fileTypes` determine the limit and accepted types. Files upload immediately via `UploadFile` (progress shown), and Advanced mode retains type-specific slots.

The identity name, description and AI creator's prompt textarea are always visible through `renderPromptSection`; dynamic model settings remain in the Settings accordion through `renderSettingsSection` (which hides MediaCreator's own settings header/collapse). The reference input is provided by Character Sheet in Settings and its value is filled through `externalMediaValues`; `requestExtras` adds `characterType` (`CharacterType`: Human=0, Product=1, Animal=3), `characterName`, and `characterDescription` (`null` when empty) to both `GetImageUsage` and `CreateImage`. The backend enum still includes All, Object and Custom; merged selections use Product. The selected type's prompt template is applied through `promptToUse` whenever the type or model changes. Identity type, mode, name, description, and remaining accordion states persist in localStorage (`character-sheet-local-draft-v2`); old prompt accordion state is ignored.

The output-settings accordion is hidden when no model settings or reference-image option remain visible after excluding external inputs and empty enums.

There is no reset-all draft button; local draft persistence and individual reference removal remain available.

Character Sheet accordion headers match the creator settings header and folding icon and retain independent open/closed state.

History: the Character sheet history list (`PageAI.fetchCharacterSheets`, first page and infinite scroll) sends `characterType=-1` (`CharacterType.All`) to `GetImages`; the image history does not send it. Character sheet cards open the image modal.

Choosing a creator media type also selects its corresponding history filter, including Character sheet; the history filter can still be changed independently.

Push results: `IGetMedia.characterType` (optional, not in Swagger) is non-null for character sheet generations. `PageAI.handleGetNotif` adds such `AIImageSuccess` results to the character-sheet list and others to the image list.

Reusing character sheets: in the regular AI creator, every image `InputType.ImageArray` input (reference images) shows a "Character sheet" button beside the upload box (disabled when the input is full). It opens `CharacterSheetPicker` in a `popupLarge` modal (portaled to `document.body`), which calls `GET Instagramer/MediaAi/GetImages` with `mediaCreationStatus=2`, `nextMaxId`, and `characterType=-1` (`CharacterType.All`, the only value sent for now) and supports "Load more". Selecting an item appends its `thumbnailUrl` to the input value (sent as the JSON array value of e.g. `referenceImages`) and shows it as a preview; already-selected items are disabled. The button is not shown inside `CharacterSheet`, whose reference input is supplied by `externalMediaValues`.

The previous attributes, custom prompt/negative/rules, style/lighting/view settings, prompt preview, and undo/redo were removed.

## Explicit Non-Goals

Apart from the Image Generation flow above, the editor does not use a backend model, server action, or database. Selected image files remain in browser memory as object URLs and are revoked on removal or component unmount. Only serializable editor fields may persist in browser localStorage; reference image binaries and object URLs are never persisted.

## Future Architecture Boundary

Future production work must preserve Visual Identity as a provider-agnostic workspace asset and source of truth rather than embedding provider IDs in the identity model. UI state should eventually map to independent identity, reference, normalization, generation gateway, consistency, snapshot/version, asset, permission, queue, usage, and audit contracts. No such contract is implied by the current prototype.

Generation must reference an immutable identity version/snapshot so later identity edits do not alter prior outputs. Heavy files belong in object storage, dynamic attributes may use a flexible schema, and analysis/generation should be asynchronous jobs. Provider/model selection, prompt compilation, negative constraints, reference injection, retries, fallback, usage, and metadata belong behind an AI gateway rather than in this component.

## Change Impact

- The Character sheet tab reuses the image creators (`GetImageCreators`) loaded by the creator-loading effect; keep its model selection separate from the Images tab.
- Keep `CharacterType` mapping (`CHARACTER_TYPE_BY_IDENTITY`) aligned with the backend enum.
- Keep the feature catalog record audit-only while behavior remains local or mocked.
- Preserve Image and Video creation behavior when changing the shared Create toggle.
- Update this document, module docs, `CURRENT_STATE.md`, `CHANGELOG.md`, `TODO.md`, and feature knowledge when the prototype scope changes.

## Known Risks

- Large type-specific schemas can overwhelm the UI; the attributes accordion remains independently collapsible and values are optional.
- Direct navigation between steps currently permits incomplete optional sections; only Identity Name is enforced before the local preview.
- Fixed score values and local lifecycle labels must not be mistaken for real AI validation or persistence.
- Full browser coverage for RTL, mobile, object URL cleanup, and mode/type transitions is pending.
