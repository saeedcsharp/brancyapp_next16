# components/messages

The AI Flow editor shows a localized private-reply warning beside the back and save controls when an `node_onmessage` connection targets a node with a non-null output while `checkFollower` is disabled. Output-less nodes such as quick replies do not trigger the warning. For `buttongroup` and `generic` (gallery) targets, only an actual connection from the regular `output` socket triggers it; button outputs and gallery-item (sub-block) outputs, in any number, are ignored. The warning condition is display-only: Save continues through the existing API flow, including after changing The user must follow the page in `settingModal`.

## Purpose

Component module for messages UI and feature concerns.

`aiflow/flowAndAIInBox.tsx` owns the full-width Flow/AI dashboard and switches to the selected full-width editor instead of leaving a sidebar or welcome illustration visible. Existing new-flow settings/import, local drafts, save adoption, prompt tools/analysis, tutorials, Live Test and matching flow deep links remain wired. Search is debounced by 400ms, cancelled on change, and paginates independently of normal lists; normal and searched pages are de-duplicated with repeated-cursor termination, request guards and explicit retry states.

Both editors' Back controls are localized native 44px buttons with visible keyboard focus, replacing clickable SVGs so returning to the dashboard works with Enter/Space as well as pointer input.

History-card icons in both Flow/AI tabs, search results and local drafts retain the original two leading title characters. They reuse `getThumbnailStyle` with `characterCount: 2`, `backgroundOpacity: 60` and `textColorMode: "background-dark"`; initials and colors depend on the title rather than the card's position. The initials are decorative to assistive technology because the full title is already rendered. Sample-template cards keep their existing SVG icons.

`aiflow/automationDashboard.tsx` renders both tab views: a shared free-mode Slider of visibly labeled, non-actionable sample templates with external previous/next controls; responsive same-height history cards; expandable search; newest/oldest/title sorting of loaded items only; and loaded-item counts with `+` while more cursor pages exist. A bottom sentinel rooted in the scroll panel loads short views and later pages. The bottom fade is a pointer-transparent continuation hint only while another page exists. Card-level connection menus are removed: the Connect to a post button (when disconnected) and the connection tile beside post thumbnails (when connected) both invoke `onConnect`, which opens the `ConnectAutomationToPost` post-picker modal. Both entry points preserve `canConnect` gates, stop click propagation and never open the editor. Drafts retain Draft and a disabled text action with save-first guidance. Permission-denied cards do not expose active connection actions. `DotMenu` remains only for sorting, and card-opening buttons remain separate from connection, thumbnail-drag and retry targets. `PostAutomation` is exported from this file.

`aiflow/useAutomationPosts.ts` receives the loaded Flow and AI automation IDs (normal pages plus search results) and posts only not-yet-loaded IDs to `/api/flow/GetRelatedMasterFlows` and `/api/ai/GetRelatedPrompts`. Each response item's `relatedMedias` with `postId > 0` become connected post thumbnails (stories are not displayed). `relatedGenerals` (general auto-replies typed as `IRelatedAutomationGeneral { id, productType: MediaProductType, title }`) are exposed as `generals` keyed `type:id` and rendered below the post thumbnail slider as a single non-wrapping row of 46px blue-tinted tiles: the first two show the title and `General · <MediaProductType>` (titles ellipsize), and any remaining generals collapse into a `+N` button (tooltip lists their titles) that expands the list into wrapping rows (capped at ~two rows with internal scrolling) and becomes hidden while a separate "Show less" text button below the list collapses it (native button, `aria-expanded`, stops card-open propagation), keeping card height fixed by default. History cards use `min-height: 200px` (no fixed height) so posts plus generals never overflow into the next card; a card with only generals counts as connected. Loaded IDs are cached per account, aborted/failed IDs are retried on the next run, and the response type `IRelatedAutomation` follows a backend sample because Swagger omits the response schema. Cards show all found post thumbnails horizontally with their post numbers; each thumbnail is a `role="link"` tile (not a `<button>`, which the free-mode slider excludes from drag-scrolling) that opens `/page/posts/postinfo/{postId}` without opening the card editor, ignoring clicks that end a drag; only a successful related-automation response can show Not connected. Permission-denied, loading and partial/error states are explicit. Successful saves update the affected post's association immediately through `connectAutomationToPost.onConnected`, overriding stale scan reads and removing it from the previous Flow/AI card, even when separate activation fails or the popup was dismissed. No connections are invented or persisted in browser storage.

`aiflow/popup/connectAutomationToPost.tsx` (and `connectAutomationToPost.module.css`) implements the Connect to a post modal opened from `/Ai/FlowandAgent` Flow and AI dashboard cards (`flowAndAIInBox.tsx`): it renders the paginated `SelectPost` picker (`/api/post/GetPostCards`) directly without a `privateReplyCompability` check, loads the selected post's current auto-reply via `GetPostInfo`, and after confirmation submits `POST /api/post/UpdateAutoReply` with `sendPr: true` for both Flow and AI (preserving existing keywords, `isContain`, and `replySuccessfullyDirected`/`customRepliesSuccessfullyDirected`, with `shouldFollower: false`), then calls `GET /api/post/ResumeAutoReply` if paused (retaining activation-only retry on failure) and notifies `useAutomationPosts.onConnected` to update card thumbnails immediately. Both Flow and AI require comment + message permissions and Automatics + Comment partner roles.

The general and media auto-reply editors apply the inactive `fadeDiv` state only to settings, leaving the activation switch interactive so paused replies can be re-enabled.

Both auto-reply keyword editors expose a localized `Contain` switch. `isContain: true` matches a keyword anywhere in the comment; `false` requests exact whole-comment matching. Legacy responses without the field default to `true`, and both save payloads include the boolean.

The Message Properties panel no longer renders the automatic/bot reply filtering toggle; its related parent callback and `ToggleHideCommentAutoReply` request were removed while the remaining reply settings continue to use the existing backend model.

The FollowUp template setting uses the `Custom FollowUp Template` label and the requested Persian explanation in all eight locales.
The `Custom Initial Engagement Message` setting sits below it with the same UI (toggle, title max 200, button text max 15, save). It reads `GetAutoReplySetting.initialEngagmentTemplate` and uses `ToggleInitialEngagmentTemplate` / `UpdateInitialEngagmentTemplate` (`{title, buttonText}`); state and handlers live in `legacy-pages/message/Properties.tsx`. Both templates render in the `properties/customization.tsx` card (title `messagesetting_Customization`); `properties/messagePanel.tsx` (Advance Settings) keeps only auto-like, automatic reply control, and default direct language.

## Business Purpose

Supports Brancy messages workflows or shared UI.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

components/messages/.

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

For button outputs, `socketwithlabel` directly contains the socket, the editable `socketLabel`, and the two Edit/Delete buttons as siblings. `ButtonSocketLabel` returns a fragment so the actions are outside the label's dark background, not nested inside it. The row owns event isolation; label editing keeps a stable row height and the existing RTL alignment.

`aiflow/flow.tsx` renders shared inline button-label controls for `quickreply`, `buttongroup` and `genericitem` button outputs. The adjacent native Edit/Delete buttons replace the separate `buttonItem` input/delete rows in each node body; add-button controls stay in the bodies. Edit focuses/selects the shared `InputBox` directly within the output label. Blur or Enter commits; Escape cancels; IME composition is not submitted by Enter. Limits remain 20 characters for Button Group and 40 for Quick Reply/gallery items. A commit updates `data.buttons` and the matching socket label atomically through history; an empty button keeps an empty stored value and a localized output-label fallback. Deletion removes the matching data/output/connection in one history operation. Existing last-button semantics remain: Quick Reply/Button Group delete the node and its connections, while a gallery item may have zero buttons. Regular outputs and parent-gallery item outputs have no button-edit actions. Pointer, touch and keyboard events on these controls do not trigger canvas dragging or shortcuts. Quick Reply and gallery-item additions now avoid socket-ID collisions after deleting non-final buttons. Body-height estimates exclude the removed duplicate rows; actual socket positions still use DOM measurements. Existing RTL socket alignment is retained.

`popups/specialPayLoad.tsx` includes the View Store and Products action in its smart default list only when `session.user.businessType` is `BusinessType.Shop` or `BusinessType.VShoper`. Other business types cannot select this store-specific payload.

`popups/selectProduct.tsx` loads product thumbnails through `useInfiniteScroll`. Its pagination callback always applies the hook's `hasMore` result, including an empty terminal page, so a short product grid cannot repeatedly request an exhausted product cursor.

`comment/commentInbox.tsx` memoizes the selected media's auto-reply configuration before passing it to `popups/editAutoReplyForMedia.tsx`. Hover-driven parent renders therefore preserve the child fetch effect dependencies and do not repeat prompt or flow API requests; a media, search-mode, or inbox-data change still supplies updated configuration.

`comment/commentInbox.tsx` returns fetched media pages from its Post and Story `useInfiniteScroll` callbacks. The backend `oldestCursor` is nullable; returning an empty array before the response was processed caused the shared hook to stop pagination even when another cursor existed. Every comment-inbox media state write now de-duplicates by `mediaId`, including initial responses, search results, page appends, deep links, hidden inbox data, and SignalR media inserts.

`aiflow/flowNode/TextNode.tsx` enforces a 1,000-byte UTF-8 limit for text input, paste, and existing node data. The counter reports bytes rather than JavaScript string length, and truncation preserves complete Unicode characters.

`direct/directChatBox.tsx` decides whether to show the composer, "Waiting for connection", or "not active" from the `isHubConnected` prop (React state in `directInbox.tsx`), not from the mutable `hub.state`, so it re-renders when the socket connects or closes.

`direct/directChatBox.tsx` applies the same 1,000-byte UTF-8 limit to loaded drafts, typed text, emoji insertion, and outgoing text; truncation preserves complete Unicode characters.

Choosing `React` from a direct message's three-dot menu opens an `emoji-picker-react` reaction popup (`.reactionPickerPopup`; closes on outside click, Escape, or thread change). The chosen emoji is sent as `SendReaction(igId, itemId, emoji)`; the backend treats a `null` emoji as the default heart. `ticket/directChatBox.tsx` still calls `SendReaction` with two arguments.

Direct messages support replying to any message: the three-dot menu of Text, Audio, Media, MediaShare and StoryMention items includes `Reply`. `directChatBox.tsx` stores the selected item, highlights it in the list (`.replyTarget`), and shows a cancellable preview (sender + text/type) above the composer; Escape or the close button cancels, and switching threads clears it. Clicking the preview scrolls the chat to the target message and plays the shake animation; every message wrapper carries `data-itemid`, so in-bubble `RepliedMessage` jumps also work for non-text targets. Both entry points use `jumpToItem` in `directChatBox.tsx` (`RepliedMessage` dispatches the bubbling `JUMP_TO_ITEM_EVENT` DOM event, so the whole quote is clickable). If the target is not rendered yet, it loads older pages through `fetchItemData` (up to 15 pages, while `nextMaxId` exists) before scrolling the chat container. Sending a text, image, video (picker or drag-and-drop), or voice message scrolls the chat back to the newest message (`handleBackToButton`). Every outgoing type carries the reply target as the last hub argument (`itemId` or `null`): `SendTextMessage(igId, text, replyTo)`, `SendImageMessage(igId, fileName, replyTo)`, `SendVideoMessage(igId, fileName, replyTo)`, `SendAudioMessage(igId, fileName, replyTo)`. Image/video carry it through the `onSendFile`/`onSendVideoFile` payload and `popups/sendFile.tsx`/`sendVideoFile.tsx` (optional `replyTo`, so ticket callers are unaffected). `shared/utils/MediaDetector.tsx` normally renders media in a fixed 200×200 `object-fit: contain` box; its optional `autoHeight` keeps the width but sizes height to the media's aspect ratio. `ChatMedia` enables it for replied images/videos so letterboxing does not leave a gap under the reply quote. `IIsSendingMessage.replyTo` keeps the value so `directInbox.tsx` resends include it. The SignalR hub signature is not in Swagger; the third argument follows the product request.

`aiflow/popup/AIToolsSettings.tsx` selects each tool parameter's `completeDescription*` field from the active i18next locale. The model's German description serves the `gr` locale, while French and unknown locales fall back to English and then the legacy `description` field.

The same popup selects tool titles from `displayName*` and complete tool explanations from `completeDescription*` using the active locale, with German used for `gr` and English/legacy fallbacks when values are unavailable.

The same popup shows and enables `addTools` for tools with no parameters; parameterized tools still require all required manual values before they can be added.

The sender-username mention entry is a prompt placeholder rather than an `ITool`. In manual mode, selecting it inserts `[SENDER_USERNAME]` into the prompt textbox through `onAddToPrompt`, closes the popup, and never adds it to or inherits state from the selected tools collection. The entry remains visible but is non-focusable and disabled in prompt-analysis mode.

`aiflow/aiPromptBox.tsx` reflects selection directly on the existing clickable tool options below the prompt input in both manual and analysis modes. A selected option is highlighted and replaces its plus icon with an accessible remove button that updates the parent `ITool[]` without opening the settings popup; no separate selected-tool list is rendered.

`aiflow/aiPromptBox.tsx` keeps the Prompt Analysis radio option enabled regardless of the current prompt length and delegates modal ownership to `aiflow/flowAndAIInBox.tsx`. The parent renders the shared modal with a controlled `TextArea`; Accept remains disabled until the text is longer than 20 characters, then calls the child callback to update the prompt and request `GetPromptAnalysis` with `{ str, tools }` (`IGetPromptAnalysis`, passing the selected `ITool[]` array alongside the prompt text; Swagger currently omits `tools` from `POST /Instagramer/AI/GetPromptAnalysis`, applied from the user-supplied backend contract). Close dismisses the modal without changing the prompt.

Before opening the Prompt Analysis modal, `aiflow/aiPromptBox.tsx` requests `/api/ai/HasPageAnalysis`. The modal opens only when the authenticated backend response value is `true`; otherwise it shows the localized `InternalNotify_PageAnalysisNotCompleted` warning.

`aiflow/aiPromptBox.tsx` displays each AI tool's localized `displayName*` field according to the active i18next locale, using German text for `gr` and falling back to English or the tool name when a localized value is unavailable.

When `aiflow/aiPromptBox.tsx` loads an existing prompt through `GetPrompt`, it synchronizes the response `tools` into the parent tool state by `toolId`; nullable API parameters are normalized to empty arrays so the matching tool option is shown as selected.

`aiflow/aiPromptBox.tsx` and `aiflow/flowAndAIInBox.tsx` pass the selected `tools` (`aiPromptTools`) in `promptInfo.tools` to `aiflow/popup/liveChat.tsx` (Test Lab), so `POST /api/ai/SendTestMessage` (`POST /Instagramer/AI/SendTestMessage`) includes the configured tools instead of an empty array. `aiflow/aiPromptBox.tsx` also aligns `promptAnalysis` (`advancePrompt ? detailedPrompt.customPromptAnalysis : null`) and `promptType` (`PromptType.Structured` in analysis mode, `PromptType.General` in manual mode) with `CreatePrompt`. `aiflow/popup/AI_liveChat.module.css` sets `min-height: 240px` on `.flowTestMessages` so Test Lab chat messages do not collapse to `0px` inside the `.rightAI` flex column on desktop when Prompt Analysis content exceeds the viewport height. `aiflow/popup/liveChat.tsx` uses the shared `TextArea` (`autoResize`, 1–4 rows) so `Shift + Enter` inserts a newline while `Enter` submits, renders messages with `white-space: pre-wrap`, and automatically re-focuses the composer once loading finishes after a successful response message arrives.

`aiflow/flow.tsx` reports successful toolbar saves to `FlowAndAIInbox` only for `newFlow`. The parent adopts the returned master-flow record and selects its ID, causing the editor to reload through `GetMasterFlow`; existing-flow toolbar saves do not request an additional reload.

`aiflow/flow.tsx` refreshes connection paths in `useLayoutEffect` after node transforms commit. Zoom no longer schedules a delayed connection refresh, preventing SVG paths from lagging behind scaled nodes. The DOM-measurement fallback uses the CSS node width of `280px`.

`aiflow/flow.tsx` centers the `onmessage` (initial message) node in the canvas viewport once per opened flow on mobile (`window.innerWidth <= 768`) in `useLayoutEffect` after loading finishes, using the measured canvas and node dimensions and `clampPan`. On mobile, `addNode` (when no explicit `position` is passed) also spawns newly added blocks at the center of the current visible canvas viewport based on the active `pan` and `scale`, applying a small diagonal offset when another node already occupies that spot.

History-backed operations calculate their next editor state outside React's functional state updater so updater replay cannot duplicate history writes. The next history index uses the same rendered index as the entry-list truncation, keeping replayed initialization aligned with the actual entries. Inline button edits/deletions therefore restore button data, socket labels and connections together.

`aiflow/flowAndAIInBox.tsx` opens a localized new-flow settings modal before selecting `newFlow`. The modal requires a title, collects follower, snap-grid, and panning-boundary settings, accepts an imported JSON editor state, and mounts the editor only after Continue.

The same component validates an optional `/Ai/FlowandAgent?id=...` query against the `GetMasterFlows` response by `masterFlowId` before selecting a flow. A matching ID mounts `Flow`, which then requests `GetMasterFlow`; an absent or unmatched ID does not open a flow automatically.

`properties/autoreply.tsx` sends the selected `masterFlow.masterFlowId` as the `id` query to `/Ai/FlowandAgent` when the Flow Graph action is activated.

The automatic-reply Flow Graph action uses the localized `AIFlow_show_graph` key across all eight supported locales.

The Flow entries in `properties/persistentMenu.tsx` and `properties/iceBreaker.tsx` use the same localized Flow Graph action and open `/Ai/FlowandAgent?id=<masterFlowId>` when activated. The empty-state create buttons in `popups/specialPayLoad.tsx` (no prompts / no flows) open `/Ai/FlowandAgent`.

`properties/phoneNumbers.tsx` is the fifth card on the message properties page. It renders the phone numbers collected by Flows (`IFlowPhoneNumber`) in the shared `Slider` (2 items per slide), shows profile, phone number, flow title, and creation date, and opens `/Ai/FlowandAgent?id=<masterFlowId>` from the Flow Graph action. It requests the next page through `handleGetNextPhoneNumbers` on slider reach-end only while `hasMore` is true.
The Flow Graph action uses the dedicated `/flow-redirect.svg` external-navigation icon immediately beside each Flow title, rather than the unrelated statistics graph artwork or a full-width button. Its localized name is available on hover and to assistive technology.

The same card exposes a compact `/download.svg` icon beside its heading, including while collapsed. Activating it opens the shared `SetTimeAndDate` calendar in a body-portalled modal; the calendar's confirmation button is labelled Export and starts the request directly for a chosen localized date and time from six calendar months ago plus one calendar day through now. The portal keeps the animated `pinContainer` grid from trapping the popup beneath the backdrop. Its Excel action requests `/api/flow/getExportPhoneNumbers` with a Unix-seconds `fromTime` clamped to that same boundary and the browser's timezone offset in signed seconds. `masterFlowId` is omitted until filtering by a particular Flow is supported. On success the returned media path is opened with `/download`; while requesting, duplicate exports are disabled. The action is available even when the paginated list is empty.

When no phone numbers have been collected, the card shows its localized empty-state message and the same redirect-arrow action, which opens `/Ai/FlowandAgent` without an `id`, leaving the user on the Flow list.

The selected Flow action in `popups/specialPayLoad.tsx` also uses `AIFlow_show_graph` and opens `/Ai/FlowandAgent?id=<masterFlowId>`.

The same component keeps the continued new flow in history as a local `newFlow` Draft item. A successful manual save removes that item and prepends the backend-returned `ITotalMasterFlow`; `aiflow/flow.tsx` treats a new flow as unsaved until that save succeeds.

`aiflow/flowNode/GenericItemNode.tsx` and `aiflow/flowNode/WeblinkNode.tsx` validate web links on blur. A valid HTTP(S) link must have a non-empty final hostname segment after a dot (for example, `.com` or `.ir`); the suffix is not restricted to a fixed list. Invalid non-empty links set the shared `InputBox` danger status and replay its shake animation once; editing the value clears the error state.

`aiflow/flowNode/PhoneNumberGrabberNode.tsx` exports an empty `nodeContainer` class as the node wrapper hook (like the other blocks) and keeps its centered flex layout on the inner `container`, so the node header is not affected. In Live Test (`aiflow/flowNode/livetest.tsx`) reaching this block shows no prompt and silently pauses the flow (`awaitingPhoneNodeIdRef`); the next sent message is validated (7–15 digits), an invalid value gets `Notify_InvalidPhoneNumber`, and a valid one continues through the block's outgoing connections. `aiflow/flowTest.tsx` is a legacy, unused tester and does not support this block.

`aiflow/flowNode/ButtonGroupNode.tsx` implements the `buttongroup` Flow block, modeled on `quickreply`: a `TextArea` message title limited to 640 characters (counted by code point) and a hard maximum of three buttons (20 characters each) stored in `data.buttons` with matching `buttonOutputs` sockets; it also has one regular `output` socket (index 0, ahead of the button sockets) that continues the flow independently of the buttons; the add control is hidden at three buttons and removing the last button deletes the node. Its button outputs may connect to the Link (`weblink`) block, which otherwise only accepts `genericitem`; its regular `output` socket cannot (validation receives the source socket id); like `quickreply`, it cannot feed `phonenumbergrabber`. Its tutorial uses the `New_Flow_Tutorials_buttongroup_*` keys (no connections list).

`aiflow/flowNode/MasterFlowNode.tsx` implements the `masterflow` Flow block, modeled on `AiNode` (same registration points in `types.ts`, `flowNode/index.ts`, and `aiflow/flow.tsx`). It has an input and no output socket. On mount it loads the account's flows from `/api/flow/GetMasterFlows` (following `nextMaxId`, max 10 pages), excludes the currently edited flow (`currentFlowId` prop), and renders a native `<select>`; the choice is stored in `data.masterFlowId` and `data.flowTitle`, and a saved flow missing from the list is still shown. `validateConnection` allows it only as the target of a button socket of `quickreply`, `buttongroup`, or `genericitem` (any `sourceSocketId` other than `output`). Labels use `New_Flow_masterflow_block`/`New_Flow_masterflow_select`; Live Test posts `New_Flow_masterflow_livetest` and ends that branch. The tutorial uses `New_Flow_Tutorials_masterflow_*` (connections list the three allowed button sources; limitations: no output, buttons only, current flow not selectable).

`aiflow/flowNode/ProductNode.tsx` implements the `product` Flow block (registered in `types.ts`, `flowNode/index.ts`, `NodeTutorials.tsx`, `livetest.tsx`, and `aiflow/flow.tsx`). It is gated to shopper accounts (`session?.user?.isShopper`): non-shopper accounts do not see the product block item in the desktop toolbar or mobile menu, cannot add it via `addNode`, and do not mount the `SelectProduct` modal or fetch product metadata. It uses the same single input/output sockets and connection rules as the `text` block. Selecting a product opens the shared `popups/selectProduct.tsx` modal portalled to `document.body` from `aiflow/flow.tsx` and stores `productId`, `title`, and `imageUrl` (`thumbnailMediaUrl`) in `node.data`; when an existing flow is reloaded with only `productId`, `ProductNode` hydrates the display title and thumbnail via `/api/product/getShortProduct`. Live Test renders a product card preview (or `New_Flow_product_livetest` fallback) and continues through the output socket. The tutorial uses `New_Flow_Tutorials_product_*` with the same connections list as `text`.

`aiflow/flowNode/AiNode.tsx` implements the `ai` Flow block (registered in `types.ts`, `flowNode/index.ts`, and `aiflow/flow.tsx`: node type unions, empty `ai` rows in the connection matrices, class/translation/color maps, height switches, desktop toolbar, mobile menu, and node body). It has an input and no output socket (`addNode` sets `outputs = []`). On mount it loads the account's prompts from `/api/ai/GetPrompts`, following `nextMaxId` for at most `MAX_PAGES` (10) pages in one pass (no scroll-based loading), and renders them in the shared `DragDrop` control with `item={selectedIndex}` computed from `node.data.promptId` so saved server selections remain visible before and after prompts load; the choice is stored in `data.promptId` and `data.promptTitle`, and a saved prompt missing from the loaded list is still shown and preserved if re-selected. Connection validation applies the default rule except that the message input block cannot feed it directly (`validateConnection` in `flow.tsx`; it cannot be the first block). Labels use `New_Flow_ai_block`/`New_Flow_ai_select`; the tutorial uses `New_Flow_Tutorials_ai_*` (no connections list; `limitation_3` states it cannot be the first block). Live Test (`livetest.tsx`) posts the localized `New_Flow_ai_livetest` message for it and ends that branch.

`aiflow/flowNode/ImageGalleryNode.tsx` implements the `imagegallery` Flow block, modeled on `image` (same compression, 50 MB per-file limit, auto-opening file picker on add) but images only. It accepts multiple files per pick and stores each uploaded item (`imageUrl`, `tempUrl`, `fileName`, `fileSize`, `fileType`) in `data.images`, capped by the exported `IMAGE_GALLERY_MAX_ITEMS` (currently 7); the tutorial and limit messages interpolate that constant as `{{max}}`, so raising the limit needs only that one change (plus backend support). It uses the standard single input/output sockets and the same connection rules as `image`.

`popups/sendFile.tsx` and `popups/sendVideoFile.tsx` use the shared `UploadFile` helper for progress-aware uploads, so direct-message image and video URLs are released only after the global one-second media-availability delay.

`direct/directInbox.tsx` waits one second before inserting SignalR audio messages into the inbox, allowing the audio URL to become available on the server before `ChatAudio` renders it.

`direct/directInbox.tsx` returns the fetched thread page from its `fetchData` pagination callback. This is required by `useInfiniteScroll`; returning an empty array would make the hook mark pagination as exhausted even when the inbox API returns a non-null `nextMaxId`. `IInbox.nextMaxId` is nullable because the backend uses `null` to indicate the final page.

`direct/directInbox.tsx` keeps HTTP/API and initial-load failures local to the inbox so an unavailable category does not crash the whole route. Notifications retain the HTTP status and backend-provided reason when available.

`direct/directInbox.tsx` resolves a `threadId` deep link from the browser URL after either inbox category has loaded. Reading `window.location.search` avoids the mixed App Router/legacy-router query timing issue; matching General and Business threads select their category and conversation, so links from the home Last Messages card open the requested chat.

Direct inbox rendering tolerates terminal pages containing threads with an empty `items` array. Message previews, timestamps, and unread counts use empty fallbacks instead of reading `sentByOwner`, `text`, or `createdTime` from an absent first item.

`popups/editAutoReply.tsx` and `popups/editAutoReplyForMedia.tsx` show the Create Automation AI and Create Automation Flow actions whenever the active AI prompt or flow has not been selected, even when the corresponding `DragDrop` list contains options. Existing saved prompts and flows count as selected and keep the actions hidden.

`popups/editAutoReply.tsx` passes `specificKeywordsList.length === 0` to `InputBox.isEmptyOverride`, so the keyword field keeps its `dangerOnEmpty` state until at least one keyword has been added, even when the draft keyword input itself contains text.

The media auto-reply AI selector keeps its `DragDrop` on the localized Please select option, matching Flow, while displaying the selected or saved prompt title above the selector. It merges a saved prompt from `GetPostInfo` into its prompt options when that prompt is absent from `GetPrompts`. When a saved `promptId` exists, it also calls `GetPrompt` for the full `IDetailPrompt` and renders its `promptStr` description below the selector after reload.

`components/page/popup/quickReply.tsx` renders `components/notOk/commentPermissionState.tsx` as a localized Instagram comment-permission state with an inline SVG and an Enable Permission action only when `session.user.commentPermission === false`; the action checks `/api/user/ip`, opens `InvalidIpModalContent` for Iranian IPs, and otherwise follows the existing Instagram redirect flow. The existing media auto-reply editor remains unchanged when access is available.

`popups/editAutoReplyForMedia.tsx` keeps media auto-reply and AI configuration available when `session.user.messagePermission === false`, but shows the localized message-permission state whenever direct response, Flow, Product, or Connect Product delivery is selected. Its Enable Permission action uses the same IP check, invalid-IP modal, and Instagram redirect flow as the comment quick-reply state; same-comment responses remain available without message permission.

For `MediaProductType.Live`, the media auto-reply editor hides the must-follow-page option for AI and Flow modes; other Live modes retain their existing controls.

General and media auto-reply editors hide the must-follow-page option for AI mode and save `shouldFollower` as `false` for AI replies; other reply modes retain their existing controls and values.

In the media auto-reply Live quick-reply control, the must-follow-page toggle updates `shouldFollower`; it does not change `sendPr`.
Live media quick-reply payloads force `sendPr` to `false`, including when an existing auto-reply contains a stale `sendPr` value.

The selected Flow action in `popups/editAutoReplyForMedia.tsx` uses the localized `AIFlow_show_graph` label and opens `/Ai/FlowandAgent` with the selected `masterFlowId` as the `id` query.

The custom quick-reply response in `popups/editAutoReplyForMedia.tsx` is capped at `MAX_QUICK_REPLY_BYTES` (800 UTF-8 bytes, so Persian letters count as two). The counter shows `getTextByteLength`, and typed input and clipboard paste pass through `truncateTextToBytes`; the `TextArea` has no character-based `maxLength`.

For shopper accounts, `popups/editAutoReplyForMedia.tsx` offers Product only for Feed/Reels posts whose `shopMediaProductType` is `Instance`, and Connect Product for Live, Story, and Feed/Reels posts that are not `Instance` products. `components/page/popup/quickReply.tsx` forwards optional `setShowProductPopup`/`selectedProduct`; `legacy-pages/page/posts/postinfo.tsx` and `createpost.tsx` wire a `SelectProduct` modal like the story pages, and `postinfo.tsx` loads the saved Connect Product via `/api/product/getFullProduct`. In `createpost.tsx` a non-null `productId` counts as a configured auto-reply.

For message-delivery modes, the confirmation-message and must-follow-page options are omitted from the editor and both corresponding save payload flags are forced to `false`; same-comment delivery retains the existing controls and values.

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

components/messages/.

## Related Modules

Parent module: `components`.

## Known Issues

No confirmed module-specific issue recorded at initialization.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-09-22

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
