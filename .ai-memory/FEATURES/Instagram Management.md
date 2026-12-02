# Instagram Management

## Priority

Critical

## Business Impact

High

## AI Reading Priority

1

## Source Of Truth

- `legacy-pages/home/`, `legacy-pages/page/`, `legacy-pages/message/`
- `components/`
- `helper/apiRouteMap.ts`
- `helper/clientFetchApi.ts`

## Depends On

- Authentication
- API proxy routes
- Localization

## Used By

- Instagramer dashboard
- Post, story, message, comment, ads, and market flows
- Automation and AI-oriented features

## Change Impact

Changing this feature may affect dashboard navigation, API mapping, messaging, ads, market flows, and any Instagram-specific UI state.

## Notes

Use this doc when the requested work is described as an Instagramer capability instead of a folder path.

The `/page/tools` hashtag capability is presented in one collapsible `hashtagManager` card with a shared toggle for saved hashtags and trend/search hashtags. Its shared header hides the manager content and reduces the card height while closed.
Lottery creation on `/page/tools` checks its entitlement directly with `/api/feature/hasFeature` through `checkPackageFeature` and does not call `GetPackageFeatureDetails`. Selecting a start time no longer shows a package-time-window warning.

The `/Ai/FlowandAgent` entry is a full-width responsive dashboard for both Flow and AI, with expandable search, loaded-item sorting/counts, cursor pagination, and full-width editors with Back actions. Its dark template carousels are visibly labeled, non-actionable sample previews, not working backend templates. History cards show actual connected-post thumbnails and overlaid post numbers. Connection scanning uses all post-card pages plus post details, at most four detail requests at once; loading, permission failures and incomplete/error scans never appear as Not connected.

Flow-to-post connection is available in the reverse direction from `/Ai/FlowandAgent`: click a saved Flow card's Not connected text or the connection tile beside its existing post thumbnails (also in search results), choose a post from the paginated list, and confirm replacement/activation of its automatic comment reply. These native controls replace the card-level three-dot menu and do not open the editor. The existing keywords/matching and delivery-confirmation settings are preserved; with no keywords, all comments trigger the Flow. Saved Flows must support private replies, and the action requires Instagram comment/message permissions plus Automatics and Comment partner roles. Unsaved drafts cannot connect. If activation fails after saving, the modal offers activation-only retry without duplicating the configuration save; the saved post association is already reflected on the cards.

Both Flow and AI history cards retain title-derived two-character avatars in normal lists, search results and drafts; the sample-template carousel keeps its SVG illustrations.

In the visual Flow editor, Quick Reply, Button Group and gallery-item buttons are managed at their output labels rather than in duplicate input rows. The adjacent Edit icon enables direct text entry; Enter or leaving the field saves, Escape cancels, and Delete removes that button and its outgoing connection. Button limits and existing last-button behavior are unchanged (Quick Reply/Button Group remove the node when its final button is deleted; gallery items remain). Edits and deletions support Undo/Redo.

The AI tab's saved prompt cards, including search results, expose the same clickable Not connected text, additional connection tile and picker. Confirmation saves the selected prompt as the post's AI auto reply and activates it, preserving keyword matching. AI connections require comment permission and Automatics/Comment access but not message permission for comment delivery; existing private delivery is preserved only with message permission, and AI never enables follower checks. The shared modal sends `promptId` rather than `masterFlowId`, skips Flow compatibility requests, and retains activation-only retry.

Live media auto-replies do not expose the must-follow-page option for AI and Flow modes.

General and media auto-replies do not expose the must-follow-page option for AI mode, and AI replies save that setting as disabled.
When an auto-reply is inactive, its settings are disabled while the activation switch remains interactive.
General and media keyword auto-replies use the localized `Contain` switch to choose between substring matching (`isContain: true`) and exact whole-comment matching (`isContain: false`); missing legacy values default to `true`.

Message Properties displays phone numbers collected through Flows and has a download-icon action beside the card heading. It opens the shared localized calendar in a modal; choosing a date and time from six calendar months ago plus one day through now and pressing Export downloads the Excel file. The export currently covers all Flows; the unused `masterFlowId` query is omitted. The browser timezone offset is sent in seconds, and a returned media path is downloaded from the media host.
Each collected number has a compact external-navigation icon next to its Flow name for opening that Flow; the empty state offers the same control to open the Flow list.
