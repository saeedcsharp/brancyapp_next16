- 2026-12-29: Hid Switch Account in the user panel (`/user/home` and all `app/(user)` routes) when the user is not an Instagramer (`!(Array.isArray(session?.user?.instagramerIds) && session.user.instagramerIds.length > 0)`): guarded `handleShowSwitch` and `<SwitchAccount />` rendering in `app/(user)/layout.tsx`, made `handleShowSwitch` optional across `userPanelNavbar.tsx`, `userPanelHeader.tsx`, `userProfile.tsx`, and `leftUserHamMenu.tsx`, and omitted the Switch Account item from both the desktop `UserProfile` dropdown and mobile `LeftUserHamMenue` for non-Instagramer users.
- 2026-12-29: Disabled AI caption generation (`AIWithPrompt`) for existing scheduled pre-posts (`prePostId > 0` in `legacy-pages/page/posts/createpost.tsx`) and pre-stories (`preStoryId > 0` in `legacy-pages/page/stories/createstory.tsx`): added `disabled?: boolean` support to `components/design/ai/AIWithPrompt.tsx` (applies `fadeDiv`, disables `AIButton`, blocks click/submit and popup rendering), guarded `handleAIPromptSubmit` in both editors, and skipped fetching `/api/post/GetCaptionPromptExamples` when opening a pre-post or pre-story.
- 2026-12-29: Temporarily removed the caption section from `legacy-pages/page/stories/storyinfo.tsx`, combined `Auto Comment Reply` and `Reply` into a single right-hand `styles.container` under `session.user.messagePermission`, and adjusted `.commentbox` height in `legacy-pages/page/stories/showStory.module.css` (`clamp(420px, 50vh, 520px)`) so the 2-column layout stays balanced without wrapping `Reply` to a second row (keeping `IStoryContent.caption` and `createstory.tsx` caption support intact).
- 2026-12-29: Aligned `LanguageKey.discard` (`"Discard"` in English) across locales to mean discard/back out rather than delete or ignore: `i18n/fa.ts` (`"حذف"` → `"انصراف"`), `i18n/ar.ts` (`"تجاهل"` → `"تراجع"`), `i18n/az.ts` (`"Sil"` → `"İmtina et"`), `i18n/fr.ts` (`"Ignorer"` → `"Abandonner"`), and `i18n/tr.ts` (`"İptal Et"` → `"Vazgeç"`); kept `i18n/gr.ts` (`"Verwerfen"`) and `i18n/ru.ts` (`"Отменить"`).
- 2026-12-29: Fixed story video loading and stuck 0% ring loader in `legacy-pages/page/stories/createstory.tsx` (added optional `videoPoster?: string` on `IPreStory` in `models/interfaces.ts`): unified add, replace, and drag-and-drop through `processSelectedMedia`, checked permitted videos (`.mp4`/`.mov`/`video/mp4`/`video/quicktime`) before the empty-MIME image fallback and skipped `convertHeicToJpeg` for videos (preventing HEVC `ftyphevc` conversion errors), switched video metadata/preview loading from `FileReader.readAsDataURL` to `URL.createObjectURL` (re-typing `.mov`/`video/quicktime`/empty-MIME blobs as `video/mp4`) with `video.load()`, `video.onerror`, canvas `videoPoster` capture, blob URL cleanup, and `muted`/`playsInline`/`preload="metadata"`/`#t=0.001` preview attributes, and ensured all unpermitted media, validation failures, decode errors, and upload failures show warning notifications and reset `loadingUpload`/`progress` so the ring loader never stays stuck at 0%.
- 2026-12-28: Updated Post and Story publishing payloads (`legacy-pages/page/posts/createpost.tsx`, `legacy-pages/page/stories/createstory.tsx`) to use `mediaUploadOptions: IMediaUploadOptions` (`trialGraduationStrategy: TrialGraduationStrategy | null`, `isAiGenerated: boolean`; `pollAttachments` ignored for now), replacing `trialParams` and `GraduationStrategy` in `models/enums.ts` and `models/interfaces.ts` across `IPostImageInfo`, `IPostVideoInfo`, `IPostAlbumInfo`, `IStoryImageInfo`, `IStoryVideoInfo`, `IDraftInfo`, `IPrePostInfo`, `IStoryDraftInfo`, and `IPreStoryInfo`. Added the localized AI-Generated Media toggle (`aiGeneratedLabel`, `aiGeneratedLabelexplain` in all eight locales) to Advance Settings in both `createpost.tsx` and `createstory.tsx` (read-only when editing existing scheduled pre-posts/pre-stories), restored `mediaUploadOptions` on draft/pre-item loads, and synchronized `i18n/featureKnowledge.ts` and `.ai-memory/` docs.
- 2026-12-28: Added Tag People (`IMediaTag[]`) support to `legacy-pages/page/stories/createstory.tsx` (`createStory.module.css`, `models/interfaces.ts`) matching `legacy-pages/page/posts/createpost.tsx`: typed `uploadImage.userTags` and `uploadVideo.userTags` as `IMediaTag[]` on `IStoryImageInfo`/`IStoryVideoInfo`, added `tagPeaple`/`width`/`height` to `IPreStory` and optional `userTags` to `IStoryDraftInfo`/`IPreStoryInfo`, added people search (`GET api/Users/searchPeople`) with `InputBox` + `.resultSearchmention` dropdown + Add button below the story card, rendered draggable/deletable `DragComponent` tags over the 9:16 story preview with `ResizeObserver`-tracked normalized `[0, 1]` coordinates (read-only when `preStoryId > 0`), sent `userTags` on `PublishImage`/`PublishVideo`, restored them on `GetDraft`/`GetPreStory`, and synchronized `i18n/featureKnowledge.ts` and `.ai-memory/` docs.
- 2026-12-28: Added story caption display to `legacy-pages/page/stories/storyinfo.tsx` (`showStory.module.css`, `IStoryContent.caption` in `models/interfaces.ts`) matching `legacy-pages/page/posts/postinfo.tsx`: renders the Caption header, character counter (`/ 2,200`), and scrollable RTL/LTR caption box inside the middle container regardless of `messagePermission`.
- 2026-12-28: Added story caption support to `legacy-pages/page/stories/createstory.tsx` matching `createpost.tsx`: added `caption` to `IStoryImageInfo`, `IStoryVideoInfo`, `IStoryDraftInfo`, and `IPreStoryInfo` in `models/interfaces.ts`; added the Caption `TextArea` (2200 char limit, hashtag counter, `AIWithPrompt` via `/api/post/GetCaptionPromptExamples` and `/api/post/GenerateCaptionWithAI`, read-only for `preStoryId > 0`), included `caption` in `PublishImage` and `PublishVideo` (also fixed `PublishVideo`'s `clientFetchApi` request type from `IPostImageInfo` to `IStoryVideoInfo`), restored `caption` from `GetDraft`/`GetPreStory`, and synchronized `i18n/featureKnowledge.ts` and `.ai-memory/` docs.
- 2026-12-28: Enabled updating scheduled publish time for existing scheduled posts (`legacy-pages/page/posts/createpost.tsx`, `prePostId > 0`) and scheduled stories (`legacy-pages/page/stories/createstory.tsx`, `preStoryId > 0`): added `/api/post/updatePrePostPublishTime` (`Instagramer/Post/UpdatePrePostPublishTime`) and `/api/story/updatePreStoryPublishTime` (`Instagramer/Story/UpdatePreStoryPublishTime`) to `helper/apiRouteMap.ts`, enabled the date/time picker and recommended time slots for scheduled items, and added a localized Save button with loading state that submits the new Unix timestamp (`publishTime`) and refreshes/closes on success.
- 2026-12-26: Fixed blank video preview/thumbnails on mobile in `legacy-pages/page/posts/createpost.tsx` (`IShowMedia.videoPoster` in `models/interfaces.ts`): captured a local canvas poster frame in parallel with `UploadFile` (kept separate from custom `cover`/`coverId`) and added `muted`, `playsInline`, `preload="metadata"`, `poster`, and `#t=0.001` on the main preview and album/single thumbnail `<video>` elements.
- 2026-12-26: Fixed `.MOV` (`video/quicktime` / empty-MIME) video loading in Chrome on `legacy-pages/page/posts/createpost.tsx` (`handleSelectAlbumMedia`, `handleReplaceMedia`, and drag-and-drop): checked permitted video files (`mp4`/`mov`/`video/mp4`/`video/quicktime`) before the `file.type.length === 0` image fallback, switched video metadata/preview loading from `FileReader.readAsDataURL` to `URL.createObjectURL` (re-typing `video/quicktime`/`.mov`/empty-MIME blobs as `video/mp4`), and added `video.onerror` handling with object URL revocation.
- 2026-12-26: Added Trial Reels (`trialParams: { graduationStrategy }`) support to `legacy-pages/page/posts/createpost.tsx` (and `createPost.module.css`) exclusively for single-video Reels (`PostType.Single` with one `MediaType.Video` item, not Album). Added `GraduationStrategy` (`None = 0`, `Manual = 1`, `SSPerformance = 2`) in `models/enums.ts` and `ITrialParams` on `IPostVideoInfo`/`IDraftInfo`/`IPrePostInfo` in `models/interfaces.ts`, replaced the miswired `automaticPost` toggle under `sharepreviewtofeed` with a localized 3-option radio group (`trialReel`, `trialReelexplain`, `trialNone` across all eight locales plus `i18n/featureKnowledge.ts`), restored strategy from drafts/pre-posts, and reset it when switching to Album.
- 2026-12-26: Added server logs showing whether the `sso/GoogleLogin` request completed, its HTTP status, `ipQuery` (contains the client IP), and the backend's error type and message (no tokens). A temporary development-only log prints the Google authorization code; remove it once Google login works.
- 2026-12-26: Aligned the Google login redirect with SMS login: stale client auth state is cleared and `/home` replaces the current history entry.
- 2026-12-26: Google login now builds `redirect_uri` from the current origin (`components/signIn/googleLoginPopup.tsx`) instead of `NEXT_PUBLIC_NEXTAUTH_URL`.
- 2026-12-25: Fixed Google login returning to the landing page by moving `/googleoauth` out of the session-protected `(instagramer)` route group, and prevented the single-use authorization code from being exchanged twice (`legacy-pages/googleoauth.tsx`). Also pointed the Google provider's account fetch at `sso/GetMyInstagramers` (`app/api/auth/[...nextauth]/route.ts`).
- 2026-12-19: Grouped the seven secondary market statistics into two automatic, manually selectable slideshows while preserving the first two total cards (`legacy-pages/market/statistics.tsx`, `statistics.module.css`).
- 2026-12-18: Grouped General AI text and speech-to-text model labels by their server-provided provider prefix, removed the provider from each displayed model name, and formatted the initial `gpt-` as `GPT ` without changing selection IDs or save behavior (`components/setting/general/AiModels.tsx`, `components/setting/general/general.module.css`); synchronized the feature knowledge and settings module documentation.
- 2026-12-18: Changed General AI model selection (`components/setting/general/AiModels.tsx`, `components/setting/general/general.module.css`) to semantic text and speech-to-text model tables with localized Name/Input/Output headers and per-cell `IDgreen`/`IDyellow`/`IDred` badges based on all input/output rates in the same table, allowing one model's two values to have different colors; synchronized the new Name key across all eight locales and updated AI model feature/module documentation.
- 2026-12-18: Replaced the General AI model selector's four placeholder descriptions with localized explanations for model tone, quality and credit use, text-model use, voice transcription, and direct voice conversations (`components/setting/general/AiModels.tsx`); added the four description keys to all eight locales and synchronized AI model feature and module documentation.
<<<<<<< HEAD

- 2026-12-16: Updated AI Test Lab (`components/messages/aiflow/popup/liveChat.tsx`) so pressing `Enter` in mobile mode (`(max-width: 768px), (pointer: coarse), (hover: none)`) inserts a newline instead of submitting the message and sets `enterKeyHint="enter"` (while desktop preserves `Enter` to send and `Shift + Enter` for a newline).
- 2026-12-16: Updated `POST /api/ai/GetPromptAnalysis` (`POST /Instagramer/AI/GetPromptAnalysis`) in `components/messages/aiflow/aiPromptBox.tsx` (with `IGetPromptAnalysis` added to `models/interfaces.ts`) to include `tools` (`ITool[]`) alongside `str` in the request payload and in the `handleGetPromptAnalysis` callback dependencies.
- 2026-12-16: Switched Test Lab composer (`components/messages/aiflow/popup/liveChat.tsx`, `AI_liveChat.module.css`) to the shared `TextArea` (with `forwardRef` added to `components/design/textArea/textArea.tsx`) so `Shift + Enter` inserts a new line, `Enter` sends the message, multi-line messages preserve line breaks (`white-space: pre-wrap`), and the textbox re-focuses after responses arrive.
- 2026-12-16: Updated Test Lab (`components/messages/aiflow/popup/liveChat.tsx`) to automatically focus the message `InputBox` after a response arrives and the input re-enables.
- 2026-12-16: Fixed desktop Test Lab chat messages collapsing to `0px` in Prompt Analysis mode (`components/messages/aiflow/popup/AI_liveChat.module.css`: added `min-height: 240px` to `.flowTestMessages`), and aligned `LiveChat` `promptInfo.promptType` (`PromptType.Structured` in analysis mode, `PromptType.General` in manual mode) and `promptAnalysis` with `CreatePrompt` in `components/messages/aiflow/aiPromptBox.tsx`.
- 2026-12-16: Updated AI Prompt Test Lab (`components/messages/aiflow/aiPromptBox.tsx`, `components/messages/aiflow/flowAndAIInBox.tsx`) to pass the selected `tools` (`aiPromptTools`) in `LiveChat` `promptInfo.tools` so `POST /api/ai/SendTestMessage` (`POST /Instagramer/AI/SendTestMessage`) receives the configured tools instead of `[]`.
- 2026-12-14: Updated `addNode` in `components/messages/aiflow/flow.tsx` so newly added blocks on mobile (`window.innerWidth <= 768`) spawn at the center of the currently visible canvas viewport (respecting current `pan` and `scale`, with a small offset if another node is already there) instead of off-screen to the right of the last unconnected node.
- 2026-12-14: Centered the `onmessage` (initial message) node in the canvas viewport when opening a Flow on mobile (`window.innerWidth <= 768`) in `components/messages/aiflow/flow.tsx` via a one-time-per-flow `useLayoutEffect` after loading completes (measuring canvas and node dimensions and clamping via `clampPan`).
- 2026-12-14: Fixed the AI Flow mobile add-block menu (`components/messages/aiflow/flow.tsx`): moved the shopper-only `product` block button out from inside the `text` block `<button>` into a sibling menu item and restored the `text` button label to `LanguageKey.New_Flow_add_text_block`.
- 2026-12-14: Restored the Connect to a post modal workflow on `/Ai/FlowandAgent` (`components/messages/aiflow/popup/connectAutomationToPost.tsx`, `connectAutomationToPost.module.css`, `flowAndAIInBox.tsx`, `useAutomationPosts.ts`): clicking Connect to a post now opens the paginated post list (`SelectPost`), loads post info via `GetPostInfo`, connects the chosen Flow or AI prompt via `POST /api/post/UpdateAutoReply` with `sendPr: true` (always enabled for both Flow and AI), activates paused replies via `GET /api/post/ResumeAutoReply`, requires both comment and message permissions plus Automatics/Comment partner access, immediately updates connected-post thumbnails via `onConnected`, and updates `AIPrompt_connect_post_access`/`AIPrompt_connect_post_confirm` across all eight locales plus `i18n/featureKnowledge.ts`.
- 2026-12-14: Wired the home dashboard `LastOrder` card (`legacy-pages/home/index.tsx`, `components/homeIndex/lastOrder.tsx`, `components/homeIndex/lastOrder.module.css`) to load recent store orders via `POST /api/order/GetOrdersByStatuses` (`Shopper/Order/GetOrdersByStatuses`) for shopper accounts with `PartnerRole.Orders` access; replaced placeholder `---` header counters and item counts with live totals (all loaded orders, pending `Paid`, and in-progress `InstagramerAccepted`/`ShippingRequest`/`InShipping`), rendered localized status badges, relative timestamps, customer details, item counts, formatted prices (`PriceFormater`), and Next.js `<Link href="/store/orders">` navigation, and defined the missing row styles while removing duplicate CSS rules in `lastOrder.module.css`.
- 2026-12-14: Updated product detail Media step (`components/store/products/productDetail/instanceProduct/5-mediaInstance.tsx`, `notInstanceProduct/5-media.tsx`, `notInstanceProduct/5-media.module.css`): removed the redundant separate cover preview tile (and unused `getMediaSrc`/`coverMedia`/`coverSrc`) from `MediaInstance` since the Instagram post thumbnail tile and every selectable media tile already display cover state, and aligned `Media` (`5-media.tsx` + `notInstanceProduct/5-media.module.css`) to the same style with the selectable Instagram post thumbnail tile (`coverselected`, `coverbtnactive`/`coverbtn`, `covertag`, view-large `ImagePopup`), `coverdivider`, and matching rounded tinted `.thumbnailmediasetting`/`.suggestedthumbnailsetting` overlay.
- 2026-12-14: Added a direct redirect action to `/page/posts/postinfo/${postId}` in the store product list (`components/store/products/productList/productList.tsx`, `ProductListDesktop.tsx`, `ProductListMobile.tsx`, and their CSS modules): added a 7th `Post` column on desktop and a shortcut button beside the product title on mobile using `/shortcut.svg` and `next/navigation` `useRouter`, preventing propagation to the row's product-detail `<Link>` and rendering only when `postId` is truthy. Also aligned the `<= 950px` tablet/iPad mini responsive grid between `productList.module.css` and `productListDesktop.module.css` (hiding `.headerproductid` alongside `.productid`, switching both header and rows to a matching 6-column `min-width: 588px` grid, defining `.productbody`/`.headercheckbox` in `productList.module.css`, and placing the `<= 950px` media query after base rules so it properly overrides desktop widths).
- 2026-12-12: Fixed the AI Flow `ai` block (`components/messages/aiflow/flowNode/AiNode.tsx`) not showing the saved prompt received from the server: computed `selectedIndex` for `node.data.promptId` against the memoized `DragDrop` options list, passed `item={selectedIndex}` to `DragDrop`, and preserved fallback saved prompt data in `handleOptionSelect` when the saved prompt is not in the loaded `GetPrompts` list.
- 2026-12-12: Added project-scoped GitHub Copilot custom agents (`.github/agents/brancy-ui.agent.md`, `.github/agents/brancy-api.agent.md`, `.github/agents/brancy-reviewer.agent.md`) and skills (`.github/skills/brancy-i18n-docs-sync/SKILL.md`, `.github/skills/brancy-build-verify/SKILL.md`) tailored to Brancy's design system, Swagger MCP contract workflow, read-only code auditing, 8-locale i18n/docs sync, and build verification.
- 2026-12-12: Changed Connect to a post on `/Ai/FlowandAgent` Flow and AI dashboard cards (`components/messages/aiflow/flowAndAIInBox.tsx`, `automationDashboard.tsx`) to redirect directly to `/page/posts` instead of opening a modal; deleted `components/messages/aiflow/popup/connectAutomationToPost.tsx` and `connectAutomationToPost.module.css`, moved `PostAutomation` export to `automationDashboard.tsx`, and removed unused `onConnected`/`saved` state from `useAutomationPosts.ts`.
- 2026-12-12: Restricted the AI Flow `product` block (`components/messages/aiflow/flow.tsx`, `components/messages/aiflow/flowNode/ProductNode.tsx`) to shopper accounts (`session?.user?.isShopper`): hidden from the desktop toolbar and mobile menu for non-shoppers, guarded in `addNode` and the `SelectProduct` modal portal, and guarded against shopper-only `/api/product/getShortProduct` hydration for non-shoppers.
- 2026-12-12: Fixed `text` and `product` tutorial connection labels (`New_Flow_Tutorials_text_connection_7` / `_8` across all eight locales) so Gallery Block is marked allowed (`✅`) and Gallery Sub-branch Block is marked disallowed (`❌`), and switched `phonenumbergrabber` in `NodeTutorials.tsx` to `New_Flow_Tutorials_image_connection_7` so its Gallery Block entry remains disallowed (`❌`).
- 2026-12-12: Added the AI Flow `product` block (`components/messages/aiflow/flowNode/ProductNode.tsx` + `ProductNode.module.css`) registered in `flowNode/types.ts`, `flowNode/index.ts`, `flowNode/NodeTutorials.tsx`, `flowNode/livetest.tsx`, and `aiflow/flow.tsx`. It matches the `text` block's input/output sockets and connection restrictions, opens the shared `SelectProduct` modal via a body portal to choose a store product (`productId`, `title`, `imageUrl`), hydrates missing saved product metadata via `/api/product/getFullProduct`, and appears in the desktop toolbar, mobile menu, Live Test, and tutorial modal.
- 2026-12-06: Fixed broken modal layout on the Instagram redirect invalid-IP/VPN warning (`components/switchAccount/invalidIpModalContent.tsx`): removed the duplicate nested `<div className="popupMini">` wrapper (returning a React fragment instead) so the content renders directly inside the host `<Modal classNamePopup="popupMini">` container instead of creating a second `position: fixed` `.popupMini` over a collapsed outer pill.
- 2026-12-06: Added dismiss/close controls to the Android/non-iOS PWA install prompt banner in `components/website/installPrompt.tsx`: wrapped the Install action in the shared `ButtonContainer` with a localized `cancelButton` (`LanguageKey.close`) calling `onClose` alongside the top-corner close icon button, so mobile Android users can dismiss the prompt and persist `brancy_install_prompt_dismissed_v1` in `localStorage` without being forced to install.
- 2026-12-05: Fixed stale account data persisting after sign-out and sign-in with another phone number without a hard reload (`Ctrl+Shift+R`): added `helper/clientSignOut.ts` (`clearClientAuthState`, `performClientSignOut`) and `stopSignalR()` + session-keyed reconnection in `helper/pushNotif.ts`; updated all sign-out call sites (`components/signout/signOut.tsx`, `legacy-pages/signout/index.tsx`, `components/navbar/instagramerNavbar/navbarHeader.tsx`, `components/notOk/notLogin.tsx`, `legacy-pages/upgrade/index.tsx`, `legacy-pages/user/instagramerLogin/index.tsx`, `context/instaInfoContext.tsx`, `helper/clientFetchApi.ts`) to clear client auth/session caches and perform full `window.location.replace("/")` navigation; reset `InstaProvider` state (`userInfo`, `value`, update refs) on session clear or account change and stopped SignalR in `DirectionProvider` when unauthenticated; updated `components/signIn/verificationForm.tsx` and `components/signIn/directLoginClient.tsx` to clear client auth state and use full navigation after sign-in; and added `export const dynamic = "force-dynamic"` to `app/api/auth/[...nextauth]/route.ts`.
- 2026-12-05: Disabled the checkout Continue button in `components/userPanel/orders/card_adddress.tsx` (used by `/user/orders/cart/[cardId]`) until a default delivery address is selected: derived `defaultAddress` from `addresses.find((x) => x.isDefault)`, kept both mobile and desktop Continue buttons disabled with `disableButton` whenever `!defaultAddress` or logistics are unsupported, uncommented the desktop `disabled` prop, guarded `handleCreateOrder` and keyboard handlers against missing address, rendered address details safely from `defaultAddress`, and reset `notSupportedLogistic` to `false` on successful `GetLogesticPrice` in `legacy-pages/user/orders/cart/[cardId]/index.tsx`.
- 2026-12-03: Replaced build-time `baseAppUrl`/`redirectHostUrl()` config with runtime `APP_DOMAIN` env var support (`helper/apiBaseUrl.ts`, `app/api/runtime-config/route.ts`, `app/layout.tsx`) so a single Docker image can run on different domains (e.g. `brancy.app`, `patran.ir`) via `docker-compose.yml` `environment` without rebuilding.
- 2026-12-03: Fixed MyLink banner overlay misalignment when all bio-link features are disabled (`components/market/myLink/banner.module.css`): changed `.banner` from `height: 100%; min-height: 400px; max-height: 500px` to `height: 400px; flex-shrink: 0` (`height: auto; max-height: 400px` on `<= 768px`) so it matches the `400px`-capped banner image and never stretches overlays outside the image.
- 2026-12-03: Removed the permanent Home (`FeatureType.FeaturesBox`) item from the MyLink menubar in `legacy-pages/market/mylink.tsx`; `Menubar` now renders only when at least one active feature exists and initializes on the first active feature.
- 2026-12-03: Fixed MyLink (`legacy-pages/market/mylink.tsx`) still rendering the Products section and menubar item when Products is disabled in Market Properties (`features.tsx`): `handleFeatureInfo` now checks `mediaLink.products && mediaLink.products.isActive` instead of only `mediaLink.products`.
- 2026-12-03: Made `baseAppUrl` and `redirectHostUrl()` in `helper/apiBaseUrl.ts` configurable via `NEXT_PUBLIC_BASE_APP_URL` (default `brancy.app`) and optional `NEXT_PUBLIC_REDIRECT_HOST_URL` (fallback to `baseAppUrl`), normalizing values with `getHostname`.
- 2026-12-03: Fixed mobile horizontal scrolling in product detail Media step (`notInstanceProduct/5-media.module.css`, `instanceProduct/5-media.module.css`, `5-media.tsx`, `5-mediaInstance.tsx`): removed `touch-action: none` from thumbnail cards, images, overlays, suggested tiles, `.test`, and upload zones; removed conflicting `touch-action: pan-y` on `.Media`; constrained `.Media`, `.Media > div`, `.medialist`, and `.suggestedmedia` with `min-width: 0` / `max-width: 100%`, `flex-shrink: 0` on tiles, `-webkit-overflow-scrolling: touch`, `overscroll-behavior-x: contain`, and `touch-action: pan-x pan-y`; and isolated `touch-action: none` exclusively to the `.draghandle` reorder handle.
- 2026-12-03: Fixed iPhone image uploads in product detail Media step (`components/store/products/productDetail/notInstanceProduct/5-media.tsx`, `components/store/products/productDetail/instanceProduct/5-mediaInstance.tsx`) and `helper/convertHeicToJPEG.ts`: handled uppercase `.HEIC`/`.HEIF` filenames, broader HEIF ftyp brands, and multi-blob `heic2any` outputs; switched file inputs to `accept="image/*"`; aligned image validation with `createpost`/`createstory` (`file.type.startsWith("image/") || file.type.length === 0`) and normalized empty MIME types before `Compressor`; forced `mimeType: "image/jpeg"` with `.jpg` filename on compressed uploads; added HEIC conversion on drag-and-drop; and cleaned up uploading state when `UploadFile` returns an empty `fileName`.
- 2026-12-02: Instance product Variation step (`instanceProduct/3-variationInstance.tsx`) now shows the read-only `product_Properties` heading instead of `product_SetProperties` / `product_SetPropertiesexplain`, localizes the color property title with `LanguageKey.color`, sets `.exitedproperty` cursor to `default`, and displays `product_Nopropertyisset` when the product has no properties (`!hasAnyProperty`).
- 2026-12-02: Removed the Character Sheet Auto/Advanced reference mode switch, type-specific reference slots, and unused styles in `components/ai/CharacterSheet.tsx` and `CharacterSheet.module.css`; reference images are added directly in Settings.
- 2026-12-02: Fixed `GetPostInfo?postId=0` being fired on next/previous product navigation in `legacy-pages/store/products/productDetail.tsx`: removed the redundant direct `getFullProductAndPostInfo`/`getPostInfo` calls in `handleNextProduct` and `handlePreviousProduct` (where `GetNextProduct`/`GetPreviousProduct` return `postId: 0`) so navigation relies on `router.push(?tempId=...)` -> `getShortProduct` (`GetProductByTempId`) which fetches with the real `postId`, and cleared stale `fullproduct`/`postInfo` while loading.
- # 2026-12-02: Instance product Variation step (`instanceProduct/3-variationInstance.tsx`) "Add New Variation" button is now visible and usable like the non-instance step: removed `z-index: -1` from `.addnewvariation` in `instanceProduct/3-Variation.module.css` and enabled the button when the product has any property (title variations, color, or custom variation) instead of only title variations.
- 2026-12-02: Fixed missing React keys on individual bulk-product cards by using their product IDs.
- 2026-12-02: Moved the Character Sheet identity and prompt fields before the subject-type accordion.
- 2026-12-02: Removed the Character Sheet prompt accordion so identity name, description and prompt are always visible.
- 2026-12-02: Moved Character Sheet reference uploads into Settings using the creator's video-style upload tiles and previews, while retaining Advanced category slots and the existing upload/request flow.
- 2026-12-02: Merged Character Sheet Object and Custom into the product-focused Product option, preserving relevant reference slots, migrating saved drafts and sending the existing Product enum; Human remains the default.
- 2026-12-02: Removed the Character Sheet reset-all local draft button, its handler and unused styles; existing draft persistence and individual reference removal remain.
- 2026-12-02: Restyled Character Sheet accordion headers to match the AI creator settings header and folding icon, preserving section labels and native button behavior.
- 2026-12-02: Hid the AI creator settings section when no visible model inputs or enum options exist, including the Character Sheet output-settings accordion.
- 2026-12-02: Synchronized the AI media library history filter with creator media-type card selections, preserving independent history filtering and existing lazy loading.
- 2026-10-29: Corrected inline button-output markup so Edit/Delete are direct `socketwithlabel` children beside `socketLabel`, not inside it. Moved event isolation to the row and adjusted spacing, stable editor height and theme-aware action focus without changing edit/delete behavior.
- 2026-10-29: Replaced duplicate button input/delete rows in AI Flow Quick Reply, Button Group and gallery-item nodes with Edit/Delete controls beside each button-output label. Direct editing reuses InputBox, saves on Enter/blur and cancels on Escape; data and socket labels update in one undoable operation. Deletion cleans the matching connection and retains existing final-button behavior. Prevented Quick Reply/gallery-item socket-ID collisions after deletion/re-addition and corrected replay-induced history-index drift discovered during Undo testing. Adjusted body-height estimates, preserved the existing RTL alignment, and synchronized feature descriptions and knowledge-base documentation.
  > > > > > > > 8700255ea3e19dfbfce79cd722b40b8d4dea22ef
- 2026-12-02: Made `IMaxSize.limitBox` nullable (`ILimitBox | null`) in `models/interfaces.ts` and updated product detail Setting step (`instanceProduct/6-settingInstance.tsx`, `notInstanceProduct/6-setting.tsx`) plus parent save validators (`instanceProductDetail.tsx`, `notInstanceProductDetail.tsx`) so that when `maxSize?.limitBox` is `null`, the Post Box (`Storeorder_postparselbox` / `ParcelPocketDeliveryType.PostBox`) option is omitted from shipping packaging (`deliveryTypes`), any prior `PostBox` selection resets to `NotSet` with `productBox: null`, and nullable `limitBox`/`productBox` accesses are guarded safely.
- 2026-12-01: Prevented `/store/orders` from firing `GetOrdersByStatus`/`GetOrdersByStatuses` requests when switching to the User Panel (or another account) via `SwitchAccount`: `app/(instagramer)/layout.tsx` now passes `onSwitchStart` to `SwitchAccount` and suppresses rendering (and redirects to `/user`) when `session.user.currentIndex === -1` or an account switch is in progress; `app/(instagramer)/store/orders/page.tsx` also returns `null` when `currentIndex === -1`; and `legacy-pages/store/orders.tsx` guards `fetchData()` on `session.user.currentIndex !== -1 && packageStatus(session)` and returns early after redirecting to `/user`.
- 2026-12-01: `OrderDetail-Info.tsx`: removed the Order Information section, the Invoice section is now an itemized bill (sub-invoice rows without per-item settlement status badges + amount total, transaction id) shown open, the Box section shows a `Storeorder_BoxNumber` ("Box No. {{number}}") chip from `box.boxId`, and all info fields (address, invoice metadata, box dimensions/weight) use inline bordered tag chips matching the product tags in `OrderDetail-Content` (full-width wrapping for address/note). Replaced the now-unused `Storeorder_StatusUpdateDATE`/`Storeorder_PackageType` keys with `Storeorder_BoxNumber` in all eight locales. Sections no longer collapse to zero height inside the popup flex container (`flex-shrink: 0`).
- 2026-12-01: Order detail popups now show the full `GetFullOrder` data through the new `components/store/order/popup/OrderDetail-Info.tsx` (+ `.module.css`), which replaces the duplicated expandable userInfo/shortShop tables in `OrderDetail-Content.tsx` with a buyer/shop card and collapsible Order, Address (with map link), Coupon, Invoice (status badge + seller-only sub-invoice breakdown), and Box sections. Added `Storeorder_StatusUpdateDATE` and `Storeorder_PackageType` in all eight locales. Swagger has no response schema for `GetFullOrder`; fields follow `IOrderFullProduct`.
- 2026-12-01: Smart default list (`SpecialPayLoad.ViewShop`) in `iceBreaker.tsx`, `persistentMenu.tsx`, and `specialPayLoad.tsx` now uses new `messagesetting_StoreManagement` ("Store Management") title in all eight locales; `messagesetting_ViewStoreandproductsExplain` reworded to "view store products, view orders, and manage orders". `messagesetting_ViewStoreandproducts` is kept for the `myLink/product.tsx` button.
- 2026-12-01: Media auto-reply editor (`components/messages/popups/editAutoReplyForMedia.tsx`) now offers Connect Product for Feed/Reels posts that are not shop products (`shopMediaProductType !== Instance`), like stories; product posts keep the Product option. `QuickReplyPopup` forwards `setShowProductPopup`/`selectedProduct`, and `postinfo.tsx`/`createpost.tsx` wire a `SelectProduct` modal (post info reloads the saved product). `POST /Instagramer/Post/UpdateAutoReply` accepts `productId` per Swagger.
- 2026-11-30: `SwitchAccount` now shows only each account's own ID (`instagramerIds[currentIndex]` for the header, `instagramerIds[i]` per listed account, `partner.instagramerId` for invitations) instead of joining every session ID.
- 2026-11-30: `SwitchAccount.handleApprovePartner` (`components/switchAccount/switchAccount.tsx`) now performs a direct login after a successful `ApprovePartnerRequest`, navigating to `/directlogin?bearer=<session token>&redirectUrl=/home&instagramerId=<id>`.
- 2026-11-30: Fixed shared `Tooltip` (`components/design/tooltip/tooltip.tsx`) sometimes rendering nothing: the hover timer/click handler reset `tooltipPosition` to `null` while `isVisible` was already `true`, so the position layout effect never reran. Position now resets only when hidden; clicking with `onHover`+`onClick` pins the tooltip instead of toggling it off.
- 2026-11-30: Added optional localized `descriptionEn/Fa/Tr/Ar/Fr/Ru/De/Az` to `IMediaCreatorInput` (`models/interfaces.ts`); `MediaCreator` (`components/ai/mediaCreator.tsx`) shows the current-language description (fallback `descriptionEn`; `gr` locale maps to `descriptionDe`) as a `Tooltip` info icon (hover + click) beside each dynamic input's label (file, enum, range, range-square, number, text) and as native `title` on boolean `CheckBoxButton`s and range-square handles. Swagger does not document the `inputModelTypes` schema; field shape is per user-reported backend change.
- 2026-11-30: Home dashboard (`legacy-pages/home/index.tsx`, `components/homeIndex/ingageInfo.tsx`, `components/homeIndex/pageDetail.tsx`) no longer crashes with "Cannot read properties of undefined (reading 'find')" (reported on installed PWA): failed/partial API responses are not stored as valid data (tiles `items` defaults to `[]`, lists default to `[]`), and all `items.find` calls use optional chaining.
- 2026-11-29: `CreateCouponModal` (`components/store/statistics/createCouponModal.tsx`) now initializes `expireTime` to the calendar's default timestamp (`Date.now() + 3600000`, refreshed when reopening if stale) and displays that formatted date in the expiry button instead of repeating the `storestatistics_couponExpiry` description text.
- 2026-11-29: Fixed `<Loading />` overflow inside `TotalSalesReport` (`components/store/statistics/totalSalesReport.tsx`, `statistics.module.css`) by rendering the expanded body only when `hidePage` is true (`.salesReportBody`) and wrapping `<Loading />` in `.loadingContainer` so its internal `100vh` container is constrained to `100%` of the card height and centered within the card frame.
- 2026-11-29: Localized the `TwoMonth` store statistics card title (`components/store/statistics/twoMonth.tsx`) from hardcoded Persian text to `LanguageKey.storestatistics_salesCampaignLoyalCustomers` across all eight locales (`en`, `fa`, `ar`, `az`, `fr`, `gr`, `ru`, `tr`).
- 2026-11-28: Redesigned `CouponManager` (`components/store/statistics/couponManager.tsx`, `couponManager.module.css`) with native Brancy theme tokens, a modern voucher-card hierarchy (prominent discount badge, monospace code pill with one-click copy feedback, dashed divider, icon-prefixed metadata chips, usage progress bar, accurate Active/Deleted/Expired/Exhausted status pills, and an isolated switch label), and fixed the `Slider` layout override and invalid CSS variables (`--color-green`/`--color-blue`/`--color-red`).
- 2026-11-28: Moved AI UI components from `components/page/ai/` to `components/ai/` and the AI workspace legacy page from `legacy-pages/page/ai/` to `legacy-pages/ai/` to match the top-level `/Ai` route; updated imports in `components/ai/CharacterSheet.tsx`, `components/ai/mediaCreator.tsx`, `legacy-pages/ai/index.tsx`, `app/(instagramer)/Ai/creator/page.tsx`, and `app/dev/characterSheet/page.tsx`, and documented `MODULES/components-ai.md` and `MODULES/legacy-pages-ai.md`.
- 2026-11-28: `MediaCreator` (`components/page/ai/mediaCreator.tsx`, `mediaCreator.module.css`) replaced the top `ToggleButton` media-type selector (Images, Videos, Voices, Character sheet) with a standalone top card (`.mediaTypeCard`) separated from the creator body card (`.creatorCard`) and displaying a responsive radio-card grid (`.mediaTypeGrid` / `.mediaTypeButton`) matching `CharacterSheet`'s subject-type cards (icon box, title, localized short description in all eight locales, and active radio dot).
- 2026-11-28: Added `LogisticType.IRPost_Gateway_Pishtaz` (`3`) to `models/enums.ts` and `helper/specifyLogistic.ts`, added `logesticId` to `IOrderDetail` (populated in `legacy-pages/store/orders.tsx`), and updated `OrderPickup` waybill notices (`Storeorder_WaybillWithoutCollectExplain` / `Storeorder_WaybillWithCollectExplain`) to interpolate the localized carrier name (`Storeorder_Logistic_*`) across all eight locales.
- 2026-11-28: `OrderPickup` (`components/store/order/popup/OrderPickup.tsx`) now shows distinct localized waybill instructions for `PlatformWithoutCollect` (`Storeorder_WaybillWithoutCollectExplain` — drop off parcel at the post office yourself) and `PlatformWithCollect` (`Storeorder_WaybillWithCollectExplain` — wait for the postal vehicle to collect) across all eight locales.
- 2026-11-28: `OrderPickup` (`components/store/order/popup/OrderPickup.tsx`) now calls `GET /Shopper/Order/GetPrintFile?orderId=...` (via new `/api/order/getPrintFile` entry in `helper/apiRouteMap.ts`) for `PlatformWithoutCollect` and `PlatformWithCollect` orders before printing or saving the waybill PDF, resolving the returned relative media path (`IResult<string>`, user-verified backend response) against `getClientMediaBaseUrl()` with loading states and CORS/mobile fallbacks.
- 2026-11-25: Product detail Information step (`instanceProduct/2-informationInstance.tsx`, `notInstanceProduct/2-information.tsx`) no longer crashes when the server returns a malformed `description` JSON; a local `parseDescription` guards `JSON.parse` and falls back to empty description/table/title.
- 2026-11-25: `InputBox` unit label (`.unitLabel`) now sizes to its text (36px min, `clamp(40px, 35%, 80px)` max, 8px inline padding, block display so ellipsis works) instead of a fixed 50px box, so longer units like "Quantity" no longer overflow; `.hasUnit` reserves `clamp(48px, 35%, 88px)`.
- 2026-11-25: Product detail Setting step (`6-settingInstance.tsx`, `6-setting.tsx`) adds an Insurance Yes/No select in the Shipping Size section (PostBox and PostEnvelope). Stored as `insurance` on `IProduct_Setting`, sent in `CreateProductInstance` (`IProduct_CreateInstance.insurance`) and `UpdateSecondaryProductDetails` (`IProduct_SettingUpdate.deliveryInfo.insurance`), and loaded from `GetFullProduct` `secondaryInfo.insurance`. New `Product_Insurance` key in all eight locales. Field not yet present in Swagger.
- 2026-11-25: Character Sheet Identity name (section 03 Write the prompt) is now required; `MediaCreator` gained `extraFieldsAreValid` (default `true`) that gates usage calculation and Create.
- 2026-11-25: AI workspace (`legacy-pages/page/ai/index.tsx`) adds a fourth "Character sheet" creator tab (`MediaTab` `charactersheet`/`createcharactersheet`, query `type=4`) rendering `CharacterSheet` with the shared media tabs, and a fourth "Character sheet" history filter in `MediaLibrary` (`PendingMediaType` `charactersheet`) fetched from `GetImages` with `characterType=-1`. Image history no longer sends `characterType`; `AIImageSuccess` pushes with a non-null `characterType` go to the character-sheet list. Character sheet uses its own model selection and `CreateImage`. `/dev/characterSheet` opens locked to this tab.
- 2026-11-25: Product detail Media step (`instanceProduct/5-mediaInstance.tsx`, `notInstanceProduct/5-media.tsx`) adds a per-media "change cover" action. On save, new uploads are inserted via `InsertProductMedia` (returns the media id), then `Shopper/Product/ChangeThumbnail?productId=&mediaId=` is called with the chosen existing custom media id or the returned id. Added `isCover` to `IMediaInstanceInfo`/`IProduct_Media` and the `/api/product/changeThumbnail` route-map entry.
- 2026-11-25: Product detail Setting step (`instanceProduct/6-settingInstance.tsx`, `notInstanceProduct/6-setting.tsx`) no longer crashes when the server returns `weight: null`; the state defaults `weight` to `0` and the weight inputs render `(weight ?? 0)`.
- 2026-11-23: `redirectInterface`: redirects to `ig.me` from Iran-equivalent countries (`IR` + `IRAN_EXTRA_COUNTRY_CODES`) now show a "turn on your VPN" page (same `data-vpn-block` + `ReloadTimer` mechanism) and redirect automatically once the VPN is on.
  > > > > > > > saeed
- 2026-11-23: `redirectInterface` VPN-block page: `ReloadTimer` no longer calls `location.reload()` blindly every second (Safari showed "The network connection was lost" when the VPN dropped mid-reload and the timer died). It now probes the current URL with `fetch` (no-store), swallows network errors, and reloads only when the response lacks the `data-vpn-block` marker.
  > > > > > > > saeed
- 2026-11-23: `redirectInterface` in-app-browser flow now carries the target in the path: in-app requests to `/redirectInterface?redirectUrl=...` are redirected to `/redirectInterface/<base64url(redirectUrl)>` (new route `app/redirectInterface/[target]/page.tsx`), and that path URL is what the external browser opens, because Instagram iOS "Open in external browser" drops the query string. Shared logic lives in `app/redirectInterface/renderRedirectInterface.tsx`.
- 2026-11-23: `redirectInterface` in-app-browser escape now builds the reopened page query as `redirectUrl=${encodeURIComponent(redirectUrl)}` (strict URI encoding instead of `URLSearchParams` form encoding) so the full target URL survives the Android `intent://` / external-browser handoff.
  > > > > > > > saeed
- 2026-11-14: Feature search (`components/search/featureSearchIndex.ts`) now lists the moved Message sections individually: Quick chat start button, Persistent Direct Menu, and Automatic Reply open `/message/tools`; Advance Settings, Customization, and Phone Numbers open `/message/Properties` (route casing fixed from `/message/properties`). Labels and extra keywords come from the existing locale keys.
- 2026-11-14: Split Message Properties Advance Settings: `messagePanel.tsx` keeps auto-like story replies, automatic reply control, and default direct language; Custom FollowUp Template and Custom Initial Engagement Message moved to the new `components/messages/properties/customization.tsx` card titled `messagesetting_Customization` (added in all eight locales). Handlers and state stay in `legacy-pages/message/Properties.tsx`; no API changes.
- 2026-11-14: Fixed the Smart default popup (`specialPayLoad.tsx`, used by Ice Breaker/Persistent Menu on `/message/tools`) "create AI/Flow" empty-state buttons that pushed to the non-existent `/message/AIAndFlow`; they now open `/Ai/FlowandAgent`. The `responseRules` catalog entry lists both `/message/tools` and `/message/Properties` (follower/initial-engagement templates and language stay in Properties).
- 2026-11-14: Added the `/message/tools` route (`app/(instagramer)/message/tools/page.tsx` -> `legacy-pages/message/tools.tsx`, same message-permission and `PartnerRole.Automatics` guards as Properties). Quick chat start button (Ice Breaker), Persistent Direct Menu, and Automatic Reply (general auto-replies) with their special-payload, edit-auto-reply, and select-product popups moved from `Properties.tsx` to it; Properties now holds only the Message Panel and Phone Numbers. Message tabs are Direct, Comments, Ticket, Tools, Properties (desktop `navbarTabs`, mobile `navbar_mobile`, sidebar `InstagramerRoute.MessageTools`, hamburger active routes); feature search has a `/message/tools` entry and the `responseRules` catalog entry points to `/message/tools`.
- 2026-11-14: Custom Initial Engagement Message text (`initialEngagementTemplate.title` in `messagePanel.tsx`) now accepts up to 200 characters (was 50) and uses the `TextArea` design component instead of `InputBox`; counter shows `/200`.
- 2026-11-14: Removed the AI Flow header private-reply follower warning (`requiresFollowerForPrivateReply` + `!` button next to Save/Back in `aiflow/flow.tsx`) and the `flowProperties_notworking_privateReply` note under "The user must follow page" in `flowNode/settingmodal.tsx`; the new Initial Engagement Message setting makes them unnecessary. Locale keys are left in place but unused.
- 2026-11-14: Added the Custom Initial Engagement Message section to Message settings (`messagePanel.tsx`, below Custom FollowUp Template, same toggle/title/button-text/save UI). Loaded from `GetAutoReplySetting.initialEngagmentTemplate`, toggled via `ToggleInitialEngagmentTemplate?isEnable=`, saved via `UpdateInitialEngagmentTemplate` (`{title, buttonText}`); new route-map entries, `IAutoReplySetting.initialEngagmentTemplate`, `IMessagePanel.initialEngagementTemplate`, `InternalResponseType.SaveInitialEngagementTemplate` (appended at enum end), and `messagesetting_InitialEngagement*` / `InternalNotify_SaveInitialEngagementTemplate` keys in all eight locales.
- 2026-11-14: Message settings custom follow-up template tooltip (`messagesetting_AutoReplyPerFollowtooltip`, all eight locales) now reads: enable this option to set a custom message and button text for the follow-up request.
- 2026-11-11: `redirectInterface` now reads extra Iran-equivalent country codes (previously hard-coded `AZ`) from the server env var `IRAN_EXTRA_COUNTRY_CODES` (comma-separated, e.g. `AZ`). `IR` is always treated as Iran.
- 2026-11-06: Fixed new Direct threads (first message arriving via SignalR) rendering every item as sent by owner. `handleAddMessageHook` now recomputes `sentByOwner` for the fetched `GetThread` items from the hook sender (`DirectItem.UserId` + `DirectItem.SentByOwner`), and the username retry loop is bounded to 10 attempts (previous operator precedence could loop forever) and stops on a failed retry.
- 2026-11-03: Direct incoming-message hook (`handleAddMessageHook` in `directInbox.tsx`) now resolves the replied-to item from the already-loaded thread items first and only calls `GetDirectParentItem` when it is not in the list.
- 2026-11-03: `DotMenu` popup now stays inside the viewport on small screens: after the first render it measures the menu, flips horizontally/vertically when the requested placement would overflow, then clamps to an 8px margin (fixes Direct Reply/React/Download menu going off-screen on mobile).
- 2026-11-01: Fixed Direct chat staying on "Waiting for connection" after the SignalR hub connected (memoized `DirectChatBox` never re-rendered because `ws` keeps the same reference). `directInbox.tsx` now tracks `isHubConnected` state (set on `start()` success, cleared on failure/`onclose`) and passes it as a prop used for the composer/waiting/not-active rendering.
- 2026-11-01: Direct reaction and composer emoji pickers no longer autofocus their search input (`autoFocusSearch={false}`), so opening them on mobile does not open the keyboard.
- 2026-10-31: Payment success page now calls `Instagramer/Account/GetInfo` through the new `refreshAccountInfo` context function (`InstaProvider`) once the session is loaded for a selected account, so a newly purchased package is written into the session. If another account/token update is in flight it retries on the next session change.
- 2026-10-31: Fixed delayed Direct typing indicator after sending a text: `handleSendText` resets the typing throttle so the next keystroke sends `SendTypingOn` immediately instead of waiting up to 8s.
- 2026-10-31: Connected post thumbnails on Flow/AI history cards open `/page/posts/postinfo/{postId}` (keyboard-accessible `role="link"` tiles, not `<button>`, so free-mode slider drag-scrolling still works; clicks ending a drag are ignored).
- 2026-10-31: Direct reactions can use any emoji: `React` opens a reaction picker and `SendReaction` now passes the emoji as a third argument (`null` = heart).
- 2026-10-31: Replied images/videos in Direct no longer show an empty gap under the reply quote (`MediaDetector` `autoHeight`).
- 2026-10-31: Direct replies now work for image, video, and voice messages too: `SendImageMessage`/`SendVideoMessage`/`SendAudioMessage` (and resends) pass `replyTo` as the last argument.
- 2026-10-31: Direct chat now scrolls to the newest message after sending a text, image, video, or voice message, even when the user had scrolled up.
- 2026-10-31: Fixed Direct reply jumps that sometimes did nothing: the whole replied quote is now clickable, and when the target message is not loaded yet the chat fetches older pages (up to 15) before scrolling to it.
- 2026-10-31: Direct messages: added `Reply` to the three-dot menu of all message types (except unsupported/generic). The selected message is highlighted with a cancellable preview above the composer; text messages send `SendTextMessage(igId, text, replyTo)` with the target `itemId` (also kept in `IIsSendingMessage.replyTo` for resends).
  <<<<<<< HEAD
  <<<<<<< HEAD
- 2026-10-23: Updated the Docker base image from `node:22-alpine` to `node:24-alpine` (`Dockerfile`) and synced the environment, configuration, and deployment docs.
- 2026-10-18: Added the `masterflow` block tutorial (`New_Flow_Tutorials_masterflow_*` keys incl. three `connection_*` entries, all eight locales), registered in `NodeTutorials.tsx`.
- # 2026-10-18: Added the AI Flow `masterflow` block (`aiflow/flowNode/MasterFlowNode.tsx`): no output socket, a dropdown of the account's flows from `/api/flow/GetMasterFlows` (up to 10 pages, current flow excluded), selection stored in `data.masterFlowId`/`data.flowTitle`. It accepts input only from button sockets of `quickreply`, `buttongroup`, and `genericitem` (gallery sub block); the `buttongroup` regular `output` is rejected. Toolbar/mobile entries, Live Test message, and `New_Flow_masterflow_block`/`_select`/`_livetest` keys in all eight locales. The touch fallback connection path in `flow.tsx` now also runs `validateConnection`.
  =======
- 2026-10-31: Flow/AI history cards now also show related general auto-replies (`relatedGenerals`) as title tiles in one row below connected post thumbnails (two visible, the rest collapsed into a tappable `+N` button that expands/collapses the full list), using the existing card styling; cards with only general relations no longer show Not connected.
- 2026-10-31: Flow/AI dashboard connected posts now come from `GetRelatedMasterFlows` and `GetRelatedPrompts` (POST arrays of the listed automation IDs) instead of the account-wide `GetPostCards` + `GetPostInfo` scan. Added `IRelatedAutomation`/`IRelatedAutomationMedia` models and route-map entries. `GetPostInfo` remains only in the connection popup for reading a chosen post's current reply.
  > > > > > > > saeed
- 2026-10-28: Restored the original two leading title characters on Flow/AI history-card avatars using the shared `getThumbnailStyle` helper and previous opacity/text-color settings. Normal/search/draft cards use stable title-derived colors instead of position-based SVG icons; sample-template SVGs and post-connection controls are unchanged. TypeScript, focused lint (existing thumbnail image warning only), and 90 rendered scenarios/540 assertions passed for Latin/Persian, single-character and empty titles, reordered cards and template preservation.
- 2026-10-28: Replaced Flow/AI card-level connection menus with a direct native Not connected text button and a connection tile beside already connected posts. Both entry points reuse the existing picker, preserve permission/draft guards, support native keyboard activation and stop propagation without opening the editor. Sorting and backend save/activation behavior are unchanged; feature copy and knowledge-base documentation are synchronized.
- 2026-10-27: Redesigned both Flow/AI tabs as a full-width responsive dashboard with sample-only template carousels, history cards, debounced search, loaded-item sorting/counts, infinite scrolling, full-width editors and preserved draft/deep-link/save workflows. Saved-card three-dot menus retain post connection. Connected post thumbnails/numbers come from a four-at-a-time post-detail scan with explicit loading/access/error states; configuration saves update both old/new cards immediately, including partial activation failures. Added 28 aligned locale keys, optional shared Slider scroll refs/labels and DotMenu trigger customization, and an audit-only catalog entry for the non-actionable sample templates. Native 44px editor Back buttons and viewport-clamped DotMenus preserve keyboard/mobile access. TypeScript, locale checks and synthetic browser scenarios passed; authenticated backend/editor runtime verification remains pending.
- 2026-10-27: Added Connect to a post to saved AI prompt cards in SecondToggle and its search results. Generalized the existing Flow connection popup as `connectAutomationToPost`, retaining Flow compatibility checks while AI saves the chosen prompt ID, preserves keyword matching and permitted private delivery, and supports comment replies without message permission. Shared activation retry and duplicate-submit protection remain intact; AI-specific confirmation/access/retry text exists in all eight locales. TypeScript and 23 synthetic AI/Flow cases pass.
- 2026-10-27: Added Connect to a post on saved Flow cards and search results, reusing the paginated post picker and existing post auto-reply APIs. Confirmation explains replacement/activation, preserves keyword matching and confirmation responses, validates private-reply compatibility and permissions, blocks duplicate saves, and retries failed activation without resaving. Draft cards require saving first. Added all-eight-locale labels and synchronized the feature catalog. Shared post selection now has native keyboard-accessible buttons, empty/error/retry states, de-duplication, and an actually disabled empty selection.
- 2026-10-27: PhoneInput removes a leading `0` from the national-number field when a number is typed or pasted.
- 2026-09-30: Added type-specific Advanced reference slots for Human, Product, Object, Animal, and Custom subjects while preserving the 14-image local limit and general Auto uploader.
- 2026-09-30: Replaced Character Sheet select-based attribute options with the shared DragDrop component, including disabled behavior for locked attributes.
- 2026-09-30: Removed Character Sheet Expand all/Collapse all and Attribute search controls; added per-attribute locks with faded non-editable fields and exact-preservation reference instructions in the local prompt payload.
- 2026-09-30: Removed local Character Sheet presets and replaced them with type-driven local prompt templates applied when an identity type is selected.
- 2026-09-30: Added local Undo and Redo controls for serializable Character Sheet editor state; browser object URLs remain outside history.
- 2026-09-30: Expanded the local Character Sheet prototype with dynamic section numbering, expand/collapse-all controls, local presets, Advanced-attributes filtering/completion/reset controls, and reset-all local draft behavior.
- 2026-09-30: Added local-only Character Sheet prompt fields for negative prompt plus identity/consistency rules, and introduced Readable/JSON prompt preview modes with local copy/download actions.
- 2026-09-30: Added safe browser localStorage draft persistence for serializable Character Sheet state only; reference image files/object URLs remain in memory and are never persisted.
- 2026-09-30: Added an Auto/Advanced mode switch to the local Character Sheet. Auto hides the type-specific identity attributes section, while Advanced renders it and includes the selected mode in the local JSON preview.
- 2026-09-29: Restored the type-specific Visual Identity attribute accordion for Human, Product, Object, Animal, and Custom subjects, including structure, appearance, material, branding, dimension, and distinctive-feature fields in the local JSON preview.
- 2026-09-29: Reworked the local-only Character Sheet at `/dev/characterSheet` from a step wizard into four collapsible sections for subject type, up to 14 browser-local reference images, an editable prepared prompt, and output settings with a live final prompt JSON preview.
  > > > > > > > saeed
- 2026-10-17: Fixed a production crash in Direct messages ("Cannot read properties of undefined (reading 'image')"): `handleLastMessage` in `components/messages/direct/directInbox.tsx` now uses `item.medias?.[0]?.image/video` for Media items with an empty `medias` array; `ChatMedia.tsx` no longer returns before its hooks (rules-of-hooks) and only returns `null` for empty media after all hooks run.
- 2026-10-17: Fixed the AI Flow private-reply follower warning (`requiresFollowerForPrivateReply` in `aiflow/flow.tsx`): when the first block after `node_onmessage` is a `buttongroup` or `generic` (gallery), only a connection from its regular `output` socket counts; button outputs and gallery-item outputs are ignored, so the warning no longer appears when only those are connected.
- 2026-10-17: The custom quick-reply response in `components/messages/popups/editAutoReplyForMedia.tsx` is now limited to 800 UTF-8 bytes (e.g. Persian letters count as two) using `getTextByteLength`/`truncateTextToBytes` from `helper/textByteLength.ts`; the counter shows bytes, typing and clipboard paste are truncated, and the character-based `maxLength` was removed.
- 2026-10-14: The AI Flow `ai` block can no longer be the first block: `validateConnection` in `aiflow/flow.tsx` rejects `onmessage` -> `ai`, and its tutorial lists the limitation (`New_Flow_Tutorials_ai_limitation_3`, all eight locales).
- 2026-10-14: Live Test (`aiflow/flowNode/livetest.tsx`) now handles the `ai` block by posting the localized `New_Flow_ai_livetest` message ("Your AI block is being executed here", all eight locales) and ending that branch, instead of passing through silently.
- 2026-10-14: Renamed the `MediaProductType` member `All` (value `-2`) to `Direct` in `models/enums.ts`; the media auto-reply editor (`components/messages/popups/editAutoReply.tsx`) now uses `MediaProductType.Direct` for that option, so its label reads "Direct".
- 2026-10-13: Removed the default `"hi"` quick-reply response from the initial `autoReply` state in `legacy-pages/page/posts/postinfo.tsx`; it now starts as `null`, matching `createpost.tsx`.
- 2026-10-12: Added the missing `buttongroup` tutorial (`New_Flow_Tutorials_buttongroup_*` keys in all eight locales, registered in `NodeTutorials.tsx`).
- 2026-10-12: Added the AI Flow `ai` block (`aiflow/flowNode/AiNode.tsx`): no output socket, a dropdown of the account's AI prompts loaded from `/api/ai/GetPrompts` (all pages), selection stored in `data.promptId`/`data.promptTitle`; toolbar entries and `New_Flow_ai_block`/`New_Flow_ai_select` keys in all eight locales. Live Test treats it as a pass-through. Added its tutorial (`New_Flow_Tutorials_ai_*` keys) in all eight locales and registered it in `NodeTutorials.tsx`.
- 2026-10-09: Live Test (`aiflow/flowNode/livetest.tsx`) now handles `phonenumbergrabber`: it pauses the flow silently (no prompt message), rejects invalid input with `Notify_InvalidPhoneNumber`, and continues through the block's outputs once a valid number is sent.
- 2026-10-09: Link-block connection validation is now socket-aware: only the `buttongroup` button outputs can connect to Link; its regular `output` cannot.
- 2026-10-09: The `buttongroup` block now also has one regular `output` socket (continues the flow like text/image blocks) in addition to its three button outputs; Live Test resolves button connections by socket id.
- 2026-10-09: Added the AI Flow `imagegallery` block (`aiflow/flowNode/ImageGalleryNode.tsx`): image-only multi-upload with up to `IMAGE_GALLERY_MAX_ITEMS` (7) images stored in `data.images`, thumbnail grid with per-image removal, localized tutorial text stating the limit, toolbar entries, and Live Test support.
- 2026-10-09: Added the AI Flow `buttongroup` block (`aiflow/flowNode/ButtonGroupNode.tsx`): a 640-character message title with at most three button outputs, usable as a source for the Link block; added localized keys in all eight locales, toolbar entries, and Live Test support. Fixed the Phone Number Grabber node wrapper style (`nodeContainer` split from inner `container`) so its header matches other blocks.
- 2026-10-06: Removed the `/page/tools` lottery request to `GetPackageFeatureDetails`; lottery access now uses only `checkPackageFeature`, and selecting a start time no longer shows the package-time-window warning.

<<<<<<< HEAD
<<<<<<< HEAD

- 2026-10-06: Shortened the Flow phone-number export date range by one calendar day at both the picker and API clamp to avoid errors on the oldest selectable day.
- 2026-10-06: Added the Message Properties Flow phone-number Excel export with the shared localized date/time picker and six-calendar-month limit, timezone-aware API request, media download link, and feature-catalog entry.
- 2026-10-06: Moved the phone-number date picker modal to a body portal so the properties grid animation no longer hides it beneath the backdrop.
- 2026-10-06: Replaced the phone-number card's inline date and Excel controls with a compact download icon; the modal's calendar now submits directly through an Export button with duplicate requests disabled.
- 2026-10-06: Replaced the phone-number card's Flow Graph text buttons with compact, labeled redirect-arrow controls for individual flows and the empty state; removed the unrelated statistics graph artwork.
- 2026-10-06: Placed the Flow navigation action beside each Flow name and replaced the font-based arrow with a dedicated external-navigation SVG, without adding a dependency.
- 2026-10-06: Restored Flow phone-number export's `timezoneOffset` query to the browser offset in signed seconds; reverted the unrelated language-helper adjustment.

- 2026-10-01: Prevented the AI page from repeating the `/api/feature/hasFeature` request on browser reload by caching the account-scoped entitlement in `sessionStorage` and deduplicating concurrent initial checks.

- 2026-09-17: Localized all Add Partner access tooltips across the eight supported locales using dedicated `LanguageKey` entries.

- 2026-09-17: Updated Add Partner permissions so Content and Publish remain independent while the Publish control is disabled until Content is enabled.
- 2026-09-17: Filtered Publish from Add Partner create/update payloads when Content is disabled.

- 2026-09-17: Gated media auto-reply Product and Connect Product modes behind `PartnerRole.Products`; partners without the role see `NotAllowedCard` and cannot save those modes.

- 2026-09-15: Gated media auto-reply AI and Flow prompt APIs behind `PartnerRole.Automatics`; partners without the role see `NotAllowed` and do not trigger prompt/flow list, search, pagination, selection, or saved-item enrichment requests.

- 2026-09-14: Fixed the `/user` customer redirect in production by waiting for NextAuth session loading to finish, choosing one destination inside an effect, and using `router.replace` with an `-1` fallback for an unset `currentIndex`.

- 2026-09-15: Updated create-post role denial to preserve the existing create-post popup shell while rendering `NotAllowed` as its content when the partner lacks the `Publish` role.
- 2026-09-15: Updated create-story role denial to preserve the existing create-story popup shell while rendering `NotAllowed` as its content when the partner lacks the `Publish` role.
- 2026-09-15: Guarded create-post and create-story initial query-loading effects so denied role states do not request draft, pre-content, best-time, hashtag, caption-prompt, or publish-limit data.

- 2026-09-13: Fixed forced API sign-out following a server-generated localhost callback in production. Both direct and proxy 401 handlers now await `signOut({ redirect: false })` and navigate to the current origin root with `window.location.replace("/")`. Existing logout eligibility is unchanged; ten synthetic cases pass.

- 2026-09-13: Added selected-account refresh on each client pathname transition, independent of the 20-second throttle. Request/readiness tracking now distinguishes individual navigations, queues the latest route check behind an active request, and restricts package redirects to current-navigation data. Synthetic rapid-navigation, return-navigation, deduplication, and in-flight transition checks pass.

- 2026-09-13: Added a selected-account initialization barrier above dashboard and upgrade client routes. Children mount only after `GetInfo` and session persistence complete; expired protected routes stay gated during upgrade navigation, and failures show the existing error/retry view. Public/customer rendering and middleware behavior are unchanged. Deferred API/session promise tests pass.

- 2026-09-13: Fixed skipped `GetAccountInfo` calls on quick reloads by separating mount-local request tracking from persisted session freshness. Routine token renewal now chains account/title loading with the returned session; partner recovery releases the shared lock. Successful account refresh persists package expiry before redirecting protected Instagramer routes to `/upgrade`. Focused synthetic provider checks pass; live verification remains pending.

- 2026-09-12: Updated `vanishmode` and `vanishmodeexplain` across all eight locales to describe Hidden Mode as showing unanswered messages that were not ignored or hidden.

- 2026-09-12: Image prompt suggestions now load category options from `Instagramer/MediaAi/GetImagePromptCategories`; selecting a category reloads `GetImagePrompts` with that category ID while retaining cursor pagination.

- # 2026-09-11: Fixed the mixed-account package redirect bypass: selected Instagramer accounts with missing or expired packages now reach `/upgrade` even when both `loginByFb` and `loginByInsta` are false. Removed full JWT logging from middleware.
  =======
- AI creator models with a single or incomplete set of range inputs now render standard sliders; the square expansion control remains reserved for complete top/right/bottom/left range sets.

> > > > > > > saeed

- Added the wallet settlement-history view to the payment page. `components/wallet/settle.tsx` uses paginated invoice data, shows awaiting/settled/failed sub-invoices in invoice-style cards, and keeps unsettled balances in the existing card and invoice views.

- Wallet invoice order details now load automatically when the `Order` tab is selected and replace the invoice summary inside the existing invoice popup; back and close return to the invoice summary without a second modal.

- Added mouse and touch drag scrolling to the horizontally scrollable sub-invoice detail rows while preserving vertical touch scrolling.

- Applied shared status styles to sub-invoice history labels: blue for unsettled, purple for awaiting settlement, green for settled, red for failed, and gray for unknown statuses.

- Removed the bank-card financial-status date picker and its date-filtered balance requests. Each card now displays the latest general-balance response.

- Applied the shared `fadeDiv` treatment to the inline bank-card default switch while the corresponding card is inactive.
- Updated the inline wallet settlement button to use `saveButton` when actionable, `disableButton` when unavailable, and the shared `RingLoader` while the settlement request is pending.

- Rendered the four bank-card financial status entries explicitly in `components/wallet/bankCard.tsx` instead of iterating through a local status array; status totals and labels remain unchanged.
- Moved wallet bank-card default-card and settlement controls from the sub-invoice modal into each `BankCard` item, including their API requests, loading states, balance display, and responsive styles; the modal now renders history only.
- Refactored the wallet payment page so `BankCard` owns card/general-balance loading, `Invoices` owns invoice cursor pagination, and `WalletTile` remains a presentation-only balance summary; `payment.tsx` now focuses on composition and modal orchestration.
- Unified the Instagramer wallet under the single `/wallet/payment` tab, moved the balance summary and card financial-status sections into that page, and redirected legacy wallet routes to the canonical payment route.
- Merged wallet general-balance details into each bank-card slider item. Cards now scroll horizontally, and each card displays its four financial statuses and date filter beneath the card; the standalone `GeneralBalance` component was removed.
- Moved the wallet add-card tile and registration form into the first `BankCard` slider item. The form now appears inline beneath the tile and refreshes cards after a successful registration instead of using a modal.
- Merged the remaining add-card API, validation, notification, input, and loading logic into `bankCard.tsx`; the standalone `AddCard` component and stylesheet were removed.
- Wallet cards now place the default card first after the add-card slide and open the slider on that card; users can still navigate freely between all cards.
- Organized wallet modal contents under `components/wallet/modal/` and removed unused demo and legacy wallet components that had no active references.
- 2026-09-12: Updated `vanishmode` and `vanishmodeexplain` across all eight locales to describe Hidden Mode as restoring unanswered messages that were not ignored or hidden.

  > > > > > > > sepehr

- 2026-09-08: Updated the landing-page first-login check to call `PreInstagramer/CheckUserIsNew`; new users go to `/user/instagramerLogin` and existing users go to `/user`.

- 2026-09-08: Fixed the `/metaRedirect` App Router route by removing the trailing space from its directory name; Next.js now registers the expected URL.

- 2026-09-08: Fixed AI image/video SignalR success handling after an AI page remount by accepting unmatched results and preventing duplicate library entries.

- 2026-09-08: Disabled the AI image/video creation action throughout the pending request and guarded the form submit against duplicate creation events.
- 2026-09-08: Connected the AI page's media-creation loading state to `MediaCreator`, covering feature validation and the full create-image/create-video request lifecycle.

- 2026-09-08: Portaled the Instagram login invalid-IP modal to `document.body` so it appears above the login popup and its backdrop.

- 2026-09-08: Matched `/user/instagramerLogin` Instagram connection handling with `SwitchAccount` by using the shared invalid-IP modal for Iranian IPs, continuing after confirmation or timeout, and allowing failed IP lookup to proceed.

- 2026-09-08: Switched `InstaProvider` to the stable App Router instance so notification state updates do not invalidate account-refresh dependencies. Re-enabled the navbar notification handler, retaining deauthorization sign-out/navigation and guarding absent sessions. Focused synthetic tests pass; live AI-notification reload verification remains pending.

- Fixed create-post video cover uploads for iPhone HEIC files by converting the selected file to JPEG before validation, preview, and upload. Cover dimensions are preserved, and failed uploads no longer leave the loading state active.
- Temporarily changed the support control to open only the direct Goftino chat; the blog redirect was removed from the menu.

- Fixed first-load draft/pre-story and draft/pre-post hydration by tracking the loaded query key, so late router query values trigger their API request without a manual reload.

- Added a localized story-video warning for clips shorter than 3 seconds; clips longer than the 60-second maximum keep the existing duration-limit message.

- Fixed create-story scheduling so new stories expose the date/time picker and recommended publish-time buttons, matching create-post instead of always using the default next-day time.

- Fixed create-story image uploads on iOS Safari by uploading the original or HEIC-converted `File` directly, removing dimension-changing compression/cropping, and keeping preview generation separate from upload.

- The AI Flow private-reply follower requirement remains a display-only warning. Saving from the editor or `settingModal` continues through the existing API flow, while the warning visibility reflects the current follower setting and graph state.

- Added a localized AI Flow header warning when an `node_onmessage` connection targets a node with a non-null output while The user must follow the page is disabled; output-less quick-reply nodes do not show the warning.

- Fixed MyLink feature-order mapping so missing backend order items safely default `orderId` to `0`, `isActive` to `false`, and no longer cause runtime or TypeScript failures.

- Auto-reply keyword validation now derives the shared `InputBox` empty danger state from `specificKeywordsList`, rather than only from the draft keyword input value.

- Media auto-reply AI `DragDrop` now keeps the Please select option visible, matching the Flow selector while the selected prompt title remains shown above it.

- Extracted the media quick-reply comment-permission state into the reusable `components/notOk/commentPermissionState.tsx` component and its local stylesheet without changing the IP-check or Instagram redirect behavior.

- Delayed successful AI video thumbnail insertion by one second after its SignalR notification, keeping the generating card visible while the thumbnail URL becomes available.

- Delayed SignalR audio message insertion in DirectInbox by one second so `ChatAudio` does not consume the URL before it is available on the server.

- Added a localized comment-permission empty state to the media quick-reply popup, with an inline SVG and an action to enable Instagram comment access when the session permission is false.

- Added the shared Iranian-IP check to the quick-reply Enable Permission action, opening `InvalidIpModalContent` before continuing to Instagram.

- Localized Instagramer navbar notification titles and dynamic messages across all eight supported locales, including safe handling for malformed notification payloads.

- Updated instance and non-instance product setting inputs to use the shared `InputBox.unit` slot for gram, CM, and envelope quantity labels, removing duplicate local unit wrappers and spacing styles.
- Constrained product-detail media reordering to the horizontal axis in both instance and non-instance editors with a dnd-kit modifier, and added an 8px pointer activation distance to separate drag gestures from thumbnail clicks.
- Converted store product-detail `variationsetting` layouts to responsive CSS grid: four equal columns on wide screens, two columns on medium screens, and one column on narrow screens.
- Updated store product-detail variation price inputs (instance and non-instance) to display the server-provided `PriceType` currency symbol in the shared `InputBox` unit slot via `specifyPriceType`.
- Auto-reply AI and Flow selectors now show their Create Automation actions whenever no prompt or flow is selected, even when the selector lists available options.
- Standardized the desktop store product list as a synchronized six-column grid. Its header now belongs to the scrollable list and remains sticky above product rows, with dedicated widths for PID, stock, price, last modified, and status columns.
- Media auto-reply AI and Flow selectors now use the same unselected-state create-action behavior.
- Fixed media auto-reply AI prompt selection not appearing after post-info reload by merging the saved prompt into the selector options and synchronizing its selected index after async loading.
- Media auto-reply now displays the selected or restored AI prompt title above the selector, matching the Flow editor.
- Media auto-reply now reloads full AI prompt details through `GetPrompt`, so the saved prompt description appears below `DragDrop` after post-info reload.
- Media auto-reply direct response, Flow, Product, and Connect Product modes now show the localized message-permission state with the existing Instagram permission and invalid-IP flow when `messagePermission` is false; same-comment replies remain available.
- Media auto-reply message-delivery modes now hide confirmation-message and must-follow-page options and save both values as `false`; same-comment replies preserve the existing options.
  <<<<<<< HEAD
- # Reused the Instagramer layout's invalid-IP modal for the NotLogin Instagram connection button, replacing its local toast countdown with the shared warning, countdown, Continue, and Close behavior.
- # Fixed the Upgrade page's embedded SwitchAccount Add Account flow by wiring its Iranian-IP callback to the same invalid-IP modal and redirect continuation.
- Standardized all DotMenu consumers on the `placement` prop and removed the duplicate `menuPosition` prop.
- Prevented DotMenu trigger clicks from bubbling into clickable parent cards, avoiding unintended post navigation when opening a menu.
  > > > > > > > sepehr
  > > > > > > > sepehr

<<<<<<< HEAD

<<<<<<< HEAD

- Fixed the account switcher's Instagram redirect by using the runtime host and full browser navigation for external destinations.

- Added the localized automatic Instagram redirect explanation to the invalid-IP account-switch modal.

- Updated the global App Router error page to display the received error message, with a readable fallback when no detail is available.

- Prevented DirectInbox initial-load and pagination failures from crashing the whole route; failed category requests remain local and retain their HTTP status and backend reason in notifications.

- Fixed direct inbox pagination so general and business scroll requests return fetched threads to `useInfiniteScroll`; a non-null `/api/message/GetDirectInbox` `nextMaxId` now allows the next page request, while `null` correctly stops pagination.

- Fixed Last Messages deep links so `/message/direct?threadId=...` selects the matching General or Business conversation after router and inbox data are ready.

- Fixed DirectInbox's initial render when the legacy router query object is temporarily undefined; deep-link lookup now safely waits for the query value.

- Fixed Last Messages deep-link lookup in the App Router/legacy-router bridge by reading `threadId` from the browser URL and tracking `router.asPath` for navigation updates.

- Normalized direct inbox cursors before subsequent `/api/message/GetDirectInbox` requests. Empty, `null`, string `"null"`, and repeated cursors now terminate pagination instead of causing invalid higher-page requests and backend 500 responses.

- Preserved backend error messages in `clientFetchApi` and displayed the HTTP status plus server reason for direct inbox 4xx/5xx responses, including higher-page `/api/message/GetDirectInbox` failures.

- Fixed comment inbox pagination so Post and Story scroll requests return fetched media to `useInfiniteScroll`; a non-null `/api/Comment/GetInbox` `oldestCursor` now loads the next page, while `null` stops pagination.

=======

> > > > > > > sepehr

- Kept both lottery Terms image uploads at the verified publishable Instagram Story canvas size of `1080x1920`.

- استاندارد ابعاد استوری اینستاگرام برای خروجی‌های Terms & Conditions لاتاری روی `1080x1920` قرار گرفت.

=======

<<<<<<< HEAD

- Fixed the Instagramer hamburger menu BioLink active state for all market routes by aligning its active-route list with the actual slash-free App Router paths.

- Fixed Instagramer mobile navbar market-route detection by aligning BioLink route enum values with the actual slash-free App Router paths, so Home, Statistics, MyLink, and Properties all show the BioLink logo.

- Added localized last-30-days labels in parentheses beside the Home PageDetail gender, age, and location section titles across all eight supported locales.

=======

> > > > > > > sepehr

- Converted individual bulk-product adjustment cards to the shared free-mode horizontal slider while preserving each card's existing controls and save behavior.
- Added an accessible collapse interaction to the unified Page Tools `hashtagManager` card. Its header toggles the content and reduces the card row span while closed, with Enter and Space keyboard support.
  > > > > > > > sepehr
- Fixed MyLink mobile horizontal carousels by allowing native horizontal and vertical touch panning on shortcut, FeatureBox, and product scroll containers.
- Updated the MyLink About branding link to show `Brancy.App` on `brancy.app` and `Brancy.Ir` with the Iranian URL on other hosts.

- Updated the MyLink View Store Products action to redirect to `https://{resolved-domain}/{username}/product` using `resolvePublicDomain` for localhost, regional, and app domains.

- Added the missing `LanguageKey.Lottery` entry and translations in all eight locale files for the MyLink lottery popup title.

- Gated AI Prompt Analysis modal opening behind `Instagramer/AI/HasPageAnalysis`; pages without a completed AI analysis now receive a localized internal warning.

- Added a shared localized empty state to the MyLink Terms, Working Hours, and Lottery popups when their content is unavailable, while preserving the selected-lottery no-winners state.

- Added API-backed coupon search with the `query` parameter, loading feedback while results refresh, normal pagination restoration when cleared, and pagination disabled during search.
- Debounced coupon search requests by 400 milliseconds to avoid one server request per typed character.
- Cached the normal coupon list per filter combination so clearing search does not issue a redundant API request.

- Added localized phone visibility details to store statistic coupon cards: present phone numbers, including `0`, show the number and `Private`, while missing numbers show `Public`.

- Added the home profile status slideshow with explicit priorities from `1` (highest) to `10` (lowest), previous/next controls for multiple active states, shopper/influencer and role-upgrade actions, first-login synchronization, and expiring-subscription states. The subscription warning now activates below seven days and displays the remaining-day count. The first-login state includes a live 24-hour countdown and progress bar, and all new copy is localized across the eight supported locales.

- Fixed the main subscription remaining-time calculation so it subtracts the current time from the expiry timestamp and displays `0 days` after expiration instead of the absolute timestamp converted to days.

- Updated MyLink `GetMyLink` mapping to read products and coupons from `shopperInfo`; visible product coupons now render alongside products with discount, usage, expiry, and copy details.
- Corrected MyLink coupon handling to read the server's plural `shopperInfo.productCoupons` field and render every returned item without extra client filtering.
- Fixed the MyLink coupon list being visually empty when its flex container collapsed beside the store button; the list now grows across the available header width.
- Replaced the MyLink coupon-card row with the shared DragDrop selector while retaining coupon metadata and copy feedback for the selected code.

- Localized AI tool parameter placeholders by selecting the matching `completeDescription*` field from the active locale, using German for `gr` and English/legacy description fallbacks when needed.
- Enabled adding AI tools that do not define parameters; tools with required manual parameters retain their existing validation.
- Changed the sender-username mention from an empty-parameter AI tool into a prompt-only action that inserts `[SENDER_USERNAME]` and never enters the selected tools list.
- Disabled the sender-username mention in prompt-analysis mode while keeping it available as a prompt-only action in manual mode, and prevented it from inheriting the selected state of tools with the same enum value.
- Added selected highlighting and accessible removal directly to the existing clickable AI tool options below the prompt in manual and analysis modes, without rendering a separate selected-tool list.
- Localized AI tool option names in the prompt box using each tool's `displayName*` field and the active i18next locale, with German text for `gr` and English/name fallbacks.
- Localized AI tool titles and complete descriptions in the tool settings popup using the model's `displayName*` and `completeDescription*` fields for the active locale.
- Existing AI prompts now restore their selected tools from the `GetPrompt` response, including `toolId` values with nullable parameters.
- Changed AI Prompt Analysis selection to always remain available. It now opens a shared textarea modal, enables Accept only after more than 20 characters are entered, and calls `GetPromptAnalysis` with the accepted text; Close leaves the existing prompt unchanged.
- Moved the Prompt Analysis modal ownership from `aiPromptBox.tsx` to `flowAndAIInBox.tsx`, alongside the other page-level modals, while retaining the child prompt update and API callback behavior.
- Added the localized `promptanalysisplaceholder` text in all eight supported languages, including the 20-character minimum required for analysis.

- Highlighted the currently selected Instagram account in the account switcher and added its accessible `aria-pressed` state.
- Changed Add Account IP handling so Iranian or undetected IPs open a styled localized invalid-IP modal owned by the Instagramer layout, with a warning SVG, shared `CounterDownNotRing` countdown, separate Continue and Close actions, and automatic redirect after ten seconds; dismissing the modal no longer calls the redirect API, while other detected countries continue to the Instagram redirect.
- Extracted the invalid-IP modal body into `invalidIpModalContent.tsx`, leaving modal state and fixed countdown expiry ownership in the Instagramer layout.
- Prevented the upgrade page from reloading package details, reserve prices, and package prices during the session update that starts an account switch; navigation now proceeds without the unnecessary three-request cycle.

- Fixed the Meta direct-login hydration mismatch caused by shuffling loading phrases with `Math.random()` during server and initial client rendering.
- Prevented the Meta direct-login verification API from being called twice when React Strict Mode replays the effect.
- Changed the Meta direct-login flow to show a localized AI-analysis notice after 10 seconds instead of redirecting automatically; navigation now occurs only after the user confirms the notice.
- Replaced the Meta direct-login AI-analysis notice with the `initialSetup` language, theme, and calendar flow; navigation now occurs after setup completion.

- Removed the Store Properties entry from the Instagramer desktop navbar and mobile hamburger menu while keeping `/store/properties` directly accessible.

- Fixed the AI page runtime crash caused by passing the removed `onCreateImage` callback name to `MediaCreator`; the page now passes its existing media-neutral `onCreateMedia` handler.

- Fixed advertise and customer-ad business-hour displays to translate `findDayName` results, replacing raw weekday translation keys with localized labels. The MyLink popup now accepts its backend `weekDay` weekday field, preventing every row from displaying Monday.

- Centralized a one-second media-availability delay after every successful `UploadFile` result so newly uploaded media is not fetched by the browser before the upload server has published it. Migrated direct-message image and video upload popups from local XMLHttpRequests to the shared uploader.

- Refined the store statistics coupon manager presentation with elevated coupon cards, clearer status badges, metadata chips, responsive mobile stacking, and reduced-motion support.
- Fixed create and update coupon cancel buttons submitting their forms by explicitly marking them as non-submit buttons.
- Added memoized create-coupon validation for code, discount percentage, and maximum uses, plus an internal `TimeExpire` notification when expiry is missing or less than one hour ahead.
- Added coupon edit mode: the three-dot action opens the shared modal with existing values, keeps code/discount/phone/max-discount read-only, and saves expiry, max uses, and bio visibility through `Shopper/Coupon/UpdateCoupon` with `couponId`.
- Coupon bio visibility toggles now activate through `Shopper/Coupon/ActivateCoupon` or remove through `Shopper/Coupon/DeleteCoupon`, sending only `couponId`.
- Fixed the coupon edit action bubbling into the collapsible card header, which prevented the edit modal from opening reliably.
- Separated coupon editing into `UpdateCouponModal`; `CreateCouponModal` is create-only, and the Statistics page mounts the update form inside its own shared `Modal`.
- Aligned the coupon manager card width and horizontal spacing with the other cards in the shared statistics grid on desktop and mobile.

- Fixed brush line chart hydration mismatches by using an explicit `en-US` locale for count labels rendered in SVG axes and tooltips.

# Changelog

- Added the localized `Contain` keyword-matching switch to general and media auto-replies, persisted as `isContain` in both save payloads, with all eight locales covered.
- Prevented the Instagramer sidebar and navbar from flashing while the required NextAuth session is loading or redirecting an unauthenticated user.

- Implemented phase two SEO metadata foundations: added localized Open Graph/Twitter cards, app icons, `x-default` hreflang, and reusable JSON-LD for Organization, WebSite, and SoftwareApplication on eight landing routes. Kept FAQ schema, keyword metrics, and backlink acquisition pending until visible reviewed content and external data are available.
- Implemented phases three and four growth/conversion foundations: added 40 static multilingual topic-resource URLs across management, automation, analytics, marketing, and AI clusters; added visible FAQ answers, FAQPage schema, breadcrumbs, related internal links, and landing CTAs; reduced landing image preloads and persistent GPU hints and made the mobile sign-in CTA keyboard-accessible. Field Core Web Vitals and user-test measurement remain pending.
- Implemented phase five local/social discoverability foundations: restored and corrected public Footer links for solutions, legal, FAQ, updates, articles, and follow-up resources; added a source-backed public `llms.txt` and sitemap entry. Google Business, Bing Places, LocalBusiness schema, and official social `sameAs` links remain pending verified business profile inputs.
- Added source-backed LocalBusiness JSON-LD and a clickable phone link to the Iranian/local Footer branch, and added the existing Articles page to the public sitemap.

- Extended phase-one SEO foundations to all eight supported languages with static URL-based landing routes, localized metadata, canonical URLs, hreflang alternates, Open Graph metadata, and sitemap entries. Recorded keyword-intent/topic-cluster and backlink-quality measurement requirements; external metrics and link acquisition remain pending.

- Implemented phase-one SEO foundations: corrected the homepage canonical URL and description, added dynamic `robots.txt` and `sitemap.xml` routes for stable public pages, and excluded private/session-dependent routes plus the noindex feature reference from crawling.

- Added a complete helper reference section to `/dev/systemDesign`, with all helper files listed and safe live examples for pure text, emoji, and object-key utilities. Environment-dependent helpers are documented without triggering network, storage, file, DOM, or real-time side effects.

- Fixed AI Flow web-link validation so invalid non-empty URLs apply the final danger border to the shared `InputBox` and run its shake animation once per invalid blur.
- Added the web-link domain rule requiring HTTP(S) hostnames to end with a non-empty `.XXX` suffix, without restricting which suffix is used.

- Fixed AI Flow connection lag and misalignment during zoom by recalculating measured Socket positions after canvas transforms commit and removing delayed zoom refresh timers.

# Changelog

- Added a pre-editor new automation flow modal with required title validation, follower/snap-grid/panning-boundary settings, JSON import, and Continue/cancel actions.
- New flows now appear in the sidebar as Draft records after Continue and leave Draft status only after a successful manual save.

- Updated both bulk product fixed-amount inputs to use each product's `PriceType` currency through the shared `InputBox` unit slot and `specifyPriceType` renderer.

- Replaced bulk product amount inputs with the shared decimal-aware `InputBox`, preserving in-progress decimal drafts as strings before numeric calculation, keeping amount state independent from percentage steppers, and fading/disabling inactive editors while retaining selectable radio alternatives.

- Expanded the bulk product popup's shared and per-product adjustment controls inline, removing the local `renderEditor` abstraction while preserving the existing save behavior.

- Reorganized the bulk product popup's percentage and amount controls so each radio stays beside its matching input, and moved per-product rendering into a local helper without changing save behavior.

- Removed the obsolete `IconToggleButton` component and migrated its consumers to the shared `ToggleButton` control.
- Replaced the Iran IP `internalNotify` in the Instagram connection dialog with the localized invalid-IP message and a ten-second countdown before redirecting to Instagram; valid non-Iranian IPs now show a localized automatic-redirect toast and use the same ten-second delay.

- Forwarded the incoming `user-agent` header from the local API proxy to the upstream Brancy API.

- Moved generated image and video modal styles into the dedicated `Modal_Generated.module.css` and removed those unused result selectors from `mediaCreator.module.css`.

- Removed unused legacy selectors from the AI generated-media list stylesheet, keeping only styles consumed by the image and video library cards.

- Added line-based bounded auto-resize to the shared TextArea and configured the AI media prompt to show at least five lines, grow with its text to ten lines, then use an internal scrollbar.

- Combined multiple AI creator range inputs into one fixed `250px` square expansion control with a centered fixed `100px` square and independently draggable mouse/touch handles that define one shared hatched frame, including its corners, while preserving the original per-input request values.

- Made AI creator dynamic input fields responsive so wider screens can display more fields in each row.
- Styled the AI creator action button with `saveButton` when enabled and `cancelButton` when disabled.
- Updated the AI creator usage section so the check button and token progress sit side by side on larger screens and stack on mobile.
- Added an AI token balance progress bar based on the account's main and reserve package balances, with a hatched requested-usage segment and numeric total/requested values.
- Moved the AI creator's returned token count beside the usage-check button and removed the duplicate footer display.
- Styled the AI creator usage-check button with the shared `saveButton` class when enabled and `disableButton` when its existing disabled conditions apply.
- Separated the AI creator footer's token-usage check and media-creation actions into two buttons placed on opposite sides; creation remains disabled until a valid usage estimate is available.
- Made AI creator token-usage estimation and media creation independent; the create action no longer requires or waits for a prior estimate and passes zero to the parent feature check when no estimate exists.
- Changed both AI creator enum input variants from native select controls to the shared `optionGrid` button presentation, preserving active selection styling and request validation.
- Restructured `/page/ai` so the media tabs stay at the top, the selected image/video creator appears below them, and the matching generated-media library appears below the creator. Removed the duplicate header Create action and load creator models per media type.
- Merged AI provider selection into the model panel as an expandable tree; selecting a provider reveals its nested model list and selects the provider's first model.
- Removed unused legacy selectors from the AI media creator stylesheet, including the old header, back-link, section-heading, and standalone provider-panel rules.
- Added an animated `down-arrow.svg` indicator to AI provider branches; nested model lists now transition open and closed and respect reduced-motion preferences.
- Moved the AI Image/Video tabs into the creator model panel and kept empty/error creator states inside the settings panel when no model is available.
- Replaced the AI-specific media tab component with the shared `ToggleButton` and removed the obsolete `contentCreatorHeader` files.

- Added a permanent AI knowledge-base rule requiring new UI code to be based on the shared `scss/` styles and reusable `components/design/` components, with documented justification for any design-system exception.
- Updated Market Properties Terms & Conditions to match the Announcement `{ str: string }` API contract, using one controlled 1,500-character `TextArea` instead of a string-array editor.
- Increased the Market Properties Terms & Conditions textarea to a fixed 200px height so it stays stable while editing.

- Standardized Market Properties FeatureBox requests on `/api/bio/*` paths and registered all four Working Hours and Terms endpoints in `apiRouteMap`.

- Fixed Market Properties Terms & Conditions textareas losing focus after every typed character by removing term text from the editor row React key.

- Updated Market Properties Terms & Conditions `lastUpdate` to the current timestamp when saving.
- Added localized calendar-aware `lastUpdate` display to the Market Properties Terms & Conditions editor.

- Added the Market Properties FeatureBox popup with API-backed Working Hours and Terms & Conditions sections, shared toggle navigation, loading state, business-hours editor, styled terms list, and `UpdateWorkingHours` persistence.

- Store properties business-hours summaries now render all seven days and show days missing from the business-hours array as closed.

- Clarified the coupon expiration label in all eight locales to state that the expiration must be at least one hour from the current time.

- Anchored the shared InputBox clear button inside a full-width relative wrapper so it remains centered at the physical right edge in both LTR and RTL layouts.

- Removed the extra InputBox wrapper element. The clear button remains visually overlaid as an accessible sibling because native HTML `input` elements cannot contain children.

- Fixed the shared InputBox empty-danger state so `dangerOnEmpty` activates the existing shake animation in addition to the invalid border.

- Added strict digit-only handling for InputBox numeric modes, Unicode decimal-digit normalization to English digits, and an extensible styled `unit`/`unitStyle` option for values such as `Kg`, `CM`, `MM`, and `$` without adding a wrapper element.

- Extended `/dev/systemDesign` with interactive numeric samples using Persian digits and unit samples for `gram`, `Kg`, `CM`, `MM`, `$`, and `%`, including a custom unit style.

- Updated InputBox so a displayed `unit` occupies the trailing control area and suppresses the clear button.

- Matched the `unitLabel` width to the InputBox unit padding with `clamp(40px, 30%, 60px)` so both regions remain identical responsively.

- Standardized the shared `InputBox` with a responsive fluid base, logical RTL/LTR layout, 16px mobile-safe typography, localized-digit normalization, native disabled/read-only/required behavior, forwarded refs, semantic `variant`/`status` props, keyboard-accessible clear control, and reduced-motion/forced-colors fallbacks while retaining all legacy CSS models.

- Added a password-protected dev-panel choice between the dependency report and a new `/dev/systemDesign` mock component laboratory. The lab uses a responsive bento grid and interactive local samples, including every `InputBox` CSS model and grouped design controls, charts, loaders, menus, drag/drop, modal, AI button, phone input, and text editor.

- Fixed the General settings language radio hydration mismatch by deferring the stored `localStorage` language state until after the English SSR/client-first render.

- چیدمان کارت قابلیت‌ها در موبایل اصلاح شد: دکمه بازکردن در گوشه بالای کارت قرار گرفت و نقش و وضعیت دسترسی روبه‌روی هم نمایش داده می‌شوند.

- مسیر هر قابلیت در پنل جزئیات اکنون همیشه در خطی جدا، داخل بلوک خوانا و با شکست امن متن نمایش داده می‌شود.

- توضیح فارسی قابلیت «انتخاب برنده و قرعه‌کشی» کامل‌تر شد و انتخاب محتوا، تعیین شرط‌ها و زمان، انتشار قوانین یا بنر و پیگیری وضعیت قرعه‌کشی و برنده را روشن می‌کند.

- Added a permanent AI Knowledge Base rule requiring every added, changed, completed, renamed, or removed user-facing option or capability to be synchronized with the active or audit-only `/feature` catalog before implementation work is considered complete.

- ساده‌سازی دوبارهٔ متن فارسی `/feature` با لحن خودمانی و قابل‌فهم برای مخاطب عمومی و نسل زد؛ جمله‌ها کوتاه‌تر شدند و اصطلاحات فنی با توضیح‌های روزمره جایگزین شدند، بدون تغییر در داده یا شناسه‌های فنی.

- بازبینی کامل متن فارسی صفحه `/feature`: واژه‌های انگلیسی غیرضروری در نقش‌ها، دسته‌ها، دسترسی، پیش‌نیازها، محدودیت‌ها، عنوان و شرح قابلیت‌ها، ایده‌های محتوا، شواهد و موارد ممیزی با معادل فارسی یا نوشتار فارسی جایگزین شدند؛ نام‌های برند مانند مای‌لینک، تلگرام و واتساپ به شکل فارسی نمایش داده می‌شوند.

- Added `/feature`, a localized noindex feature knowledge base for the content team. It contains 41 evidence-backed records with role tabs, deferred search, category/access filters, local sorting, expandable source/dependency/access details, responsive RTL/dark-mode presentation, and a separate audit-only section for seeded, local-only, incomplete, or unmapped workflows. Added the structured catalog, nested i18n namespace, and synchronized AI knowledge-base documentation.

- Fixed MyLink shortcut countdown formatting so durations over 24 hours display days, hours, minutes, and seconds instead of an inflated total-hour value.

- Added the shared `resolvePublicDomain` helper for mapping local, `patran.ir`, `brancy.ir`, and `brancy.app` link bases to their public domains.

- Added the localized `biolinkProperties_yourlottery` label for completed lotteries across all eight supported languages.

- Synchronized the eight locale files and `LanguageKey` to 2,971 direct string translation keys. Missing locale entries now exist in every language, using English fallback text or a key-name placeholder when no source translation exists.

## 2026-08-12

- Updated the AI page's initial library load to show the shared full-page `Loading` component until the selected image or video history API completes; the initial request now follows the deep-linked library type.
- Added optional `/page/ai?type=1|2` deep-linking: `type=1` opens the image library and `type=2` opens the video library after the legacy router is ready.
- Hardened generated-video thumbnail fallback so null, empty, or whitespace `imageUrl` values use `/cover-video.svg` in both library cards and the video detail modal.
- Added pending image/video generation cards to `/page/ai`: successful create requests return to the matching library immediately, and each loading card is replaced or removed by its correlated SignalR result.

## 2026-08-10

- Fixed the customer shop reload flash by keeping the shop page on its loading state while NextAuth restores the session, rendering the sign-in landing only after an unauthenticated result, and moving the current-index redirect into an effect.

## 2026-08-11

- Replaced the Market Properties Product popup's selected-thumbnail checkmarks with numeric badges showing the products' one-based saved order.
- Removed the user wallet item from the desktop sidebar and mobile hamburger menu while preserving the user wallet route and feature.
- Repositioned the user sidebar active indicator so ticket and setting align with their menu items after wallet removal.

## 2026-08-09

- Updated the link countdown to show full days for durations longer than 24 hours, using the format `Xd HH:MM:SS` while preserving `HH:MM:SS` for shorter durations.

- Fixed the Instagramer product-detail App Router wrapper by making it a client component, reading `tempId` with `useSearchParams`, and placing the client route content beneath Suspense. This prevents the server build from evaluating client-only session/context code and preserves legacy-page query handling.

- Fixed MyLink shortcut mouse clicks being intercepted by the carousel pointer handler when the shortcut row has no horizontal overflow; pointer dragging now starts only for scrollable rows.

- Fixed Market Properties shortcut actions always receiving `linkId` `1000`: menu options pass their link ID directly, and link-card clicks no longer bubble to the surrounding `pinContainer` handler that resets the selected link.

- Added a styled Market Properties Product popup selector with two radio options: showing the latest 10 products or showing best-selling products.
- Added two localization keys for this Product popup option selector and translated them across all supported locales (`en`, `fa`, `ar`, `fr`, `ru`, `tr`, `gr`, `az`).
- Replaced the Market Properties Product popup radio options with the `SelectProduct`-style thumbnail picker; it loads products with cursor scrolling, caps selection at ten IDs, and posts the selected ID array to `Shopper/Product/UpdateShowInBio`, including an empty array.
- Updated the Market Properties Product popup to load selected products from `Shopper/Product/GetBioProductList` and display selected thumbnails with a large centered check indicator.

- Updated the AI video library cards to render image thumbnails instead of inline playback, using each media `imageUrl` when available and a default `/cover-video.svg` fallback when it is missing.
- Added a generated-video detail modal that mirrors the generated-image modal structure; clicking a video card now opens the popup and plays the video with native controls (including audio) inside the modal.

- Updated the MyLink coupon feedback so `Copied` replaces the coupon code after a successful copy instead of appearing as a separate message.

- Added a static MyLink Products coupon header with a placeholder countdown, `BRANCY20` code, accessible copy action, and temporary copied feedback while the promotion backend contract is pending.

- Updated the MyLink feature menubar for free horizontal scrolling and active-item centering as the visible feature changes.
- Converted MyLink FeatureBox to a free horizontal carousel with native scrolling, mouse/pointer dragging, touch support, no snap points, and drag-click suppression.
- MyLink menubar activation now continues tracking the visible feature during manual page scrolling and smooth menu navigation.
- Stabilized MyLink active-feature detection around a viewport anchor to prevent menu activation from jumping between nearby sections.
- Added a permanent Home item for the MyLink menubar, initialized the page on `FeatureType.FeaturesBox`, and removed Contact's mount-time autofocus that could scroll the page away from the top.

- Preserved line breaks in MyLink last-video titles and descriptions, including text segments rendered alongside clickable links.
- Applied the MyLink last-video text presentation to online-stream titles and descriptions, including preserved line breaks, clickable title links, and consistent responsive line-height.

- Added a free horizontal MyLink shortcut carousel with native touch scrolling and mouse/pointer dragging. Desktop shortcut cards remain capped at 250px, while mobile collections with more than four shortcuts use 200px cards and suppress accidental redirects after dragging.

- Standardized MyLink typography across its CSS modules with shared fluid `clamp()` font tokens, replacing raw pixel sizes and reducing breakpoint-driven jumps between desktop, tablet, and mobile widths.

- Hardened MyLink lifecycle behavior: redirects now run from effects, asynchronous page loading ignores unmounted results, and the mutually exclusive terms, tariff, and business-hours dialogs now use one modal state.
- Optimized MyLink rendering and media controls: feature rendering uses a memoized lookup map, product search/filter/sort work is deferred and memoized, keyboard carousel navigation is RTL-aware, and live-stream global listeners are lifecycle-cleaned.
- Improved authenticated MyLink metadata and accessibility by restoring browser zoom, applying `noindex, nofollow`, adding keyboard focus styles, and honoring reduced-motion preferences for product and live-stream movement.

- Standardized the shared SwitchButton while preserving its existing import path and controlled API: the native checkbox remains keyboard-accessible, accepts standard input and ARIA props, provides a 44px touch target, supports valid switch semantics, RTL thumb direction, disabled/focus-visible states, reduced motion, and forced colors.

- Standardized the shared IncrementStepper while preserving its `data`, `increment`, and `decrement` callback API: it now uses semantic buttons with keyboard support, pointer-captured press-and-hold repetition, stale-value-safe decrement handling, click suppression after a long press, 44px touch targets, fluid sizing, and reduced-motion/forced-colors fallbacks. Optional `disabled`, `className`, accessible-label, and per-direction label props are available.
- Added manual integer entry to IncrementStepper. The new optional `onValueChange`, `min`, and `max` props commit validated values on blur or Enter; all current quantity, lottery, and discount consumers now preserve their existing limits during direct entry.

- Standardized the shared CheckBoxButton while retaining its existing controlled API and import path: the native checkbox is now keyboard-focusable through visual hiding, accepts native ARIA/input attributes, honors `className` and `title`, provides a 44px touch target, and supports visible focus, disabled, reduced-motion, and forced-colors states.

- Standardized the shared TextArea with native textarea props and backward-compatible legacy aliases, reliable RTL/LTR direction, bounded auto-resize, responsive accessible focus styles, reduced-motion/forced-colors support, and a 16px mobile font-size floor that prevents focus zoom.

- Standardized the shared DotMenu with native button/menu semantics, keyboard navigation, focus restoration, Escape and outside-pointer close behavior, responsive touch targets and viewport-bounded menu sizing, RTL-aware placement, reduced-motion/forced-colors support, stable option keys, and option-style rendering. The existing `data`, `handleClickOnIcon`, and `menuPosition` props remain backward compatible alongside `options`, `onOptionSelect`, and `placement`.

- Fixed customer shop, product-detail, and saved-product cards for nullable product titles and discount prices, including safe regular-price fallbacks and string product ID comparison.
- Added missing CSS-module state selectors used by the customer shop filters and navigation.

- Market Properties no longer shows the edit-options three-dot control on the Products feature card.

## 2026-08-06

- Cleaned the MyLink product module by removing unused visibility state, legacy markup styles, and obsolete search/coupon CSS.
- Converted MyLink product cards to a free horizontal carousel with touch scrolling, mouse/pointer drag support, no wrapping or snap points, and protection against opening a product link after dragging.
- Made MyLink product cards responsive with smaller mobile widths, square thumbnails, and two-line ellipsis truncation for long product names.
- Added responsive MyLink product controls: Best Sellers and Best Discounts sorting toggles, a flex-growing product/PID search field, and a Show All Products reset button that stacks on small screens.
- Fixed AI media-creator range inputs by allowing fractional steps; backend ranges such as `0` through `0.8` no longer lock at zero because of HTML's default step of `1`. Input types and bounds remain normalized before rendering.

## 2026-08-07

- Improved the shared FlexibleToggleButton with native button semantics, `aria-pressed`, optional group labeling, disabled support, keyboard focus styling, responsive touch targets, RTL-aware unread indicators, reduced-motion support, and forced-colors fallback.
- Added a shared animated active indicator to FlexibleToggleButton that glides to the selected option while preserving the existing controlled API.
- Standardized FlexibleToggleButton CSS module class names and removed the render-time warning/empty render restriction for option counts outside the former 2-to-4 range; an empty options list still renders nothing.

- Fixed Domain Manager default and destination links for usernames containing `.`, `_`, `-`, or Persian kashida (`ـ`) by using the path format `baseShortUrl/username` instead of an invalid username subdomain.
- Removed the unnecessary `www.` prefix from Domain Manager domain displays.
- Prevented duplicate default-domain display for usernames such as `brancy_demo`.

- Fixed the custom-domain Request button remaining on `RingLoader` during React Strict Mode development cleanup/setup cycles.
- Domain Manager now sends valid custom-domain requests directly to `Instagramer/Bio/UpdateCustomDomain`; the initial request no longer waits for or is blocked by a client-side CustomDomain feature check.
- بهینه‌سازی Domain Manager: حذف state و handlerهای بدون مصرف، محاسبه حافظه‌ای اعتبارسنجی و لینک‌ها، پشتیبانی Enter و کنترل‌های native برای دسترسی‌پذیری، لغو درخواست‌های API و cleanup کامل منابع، اصلاح copy دامنه سفارشی و Tariff، حذف consoleهای اضافی، و اصلاح robots/description/zoom صفحه Properties.
- Modal تأیید درخواست دامنه حذف شد و درخواست معتبر مستقیماً ارسال می‌شود.
- قوانین Custom Domain به فهرست HTML تبدیل شدند و نمایش آن‌ها به انتخاب رادیوی Custom Domain محدود شد.
- اصلاح شد: Domain Manager اکنون فقط برای usernameهای دارای `.` از لینک `baseShortUrl/username` استفاده می‌کند؛ usernameهای دارای `_` یا `-` دوباره به شکل `username.baseShortUrl` نمایش داده می‌شوند.

## 2026-08-04

- Added radio controls for choosing the default or custom domain section; inactive panel content is rendered with the shared faded state.
- Gated the public destination-links section by the selected domain type; custom-domain links now appear only after final activation and use the accepted custom-domain URI.
- Unified the pending custom-domain connection and verification UI into one name-server stage; the single Connect action remains responsible for both sequential API calls.
- Added a development-only symbolic `مرحله بعدی (تست)` control to advance custom-domain UI state through DNS completion and activation without backend calls.
- Corrected the pending custom-domain retry UI so the DNS message appears only in the name-server stage and the Connect button shows a loader throughout both sequential API calls before restarting the cooldown on failure.
- Added the Persian custom-domain confirmation and pending workflow: requests now require responsibility and provider-delay acknowledgement, pending domains support cancellation and five-minute DNS retry cooldowns, Connect calls connect and verify sequentially, failed propagation is explained inline, and active domains show Settings ticket guidance.

- Stabilized the user home dashboard responsive layout by removing fixed grid row spans and percentage heights without definite parents, anchoring upgrade decorations to their card, constraining narrow-viewport text, and adding reduced-motion support.
- Replaced user home clickable `div` elements with keyboard-accessible controls, removed nested interactive markup, moved redirects and data loading into effects, and ensured loading ends on API failure or unmount.
- Fixed the landing pricing slider's maximum-update-depth runtime error by removing bidirectional slider synchronization and deriving tooltip placement directly from the controlled slider value.
- Standardized global scrollbar behavior across Chromium and Firefox with native `scrollbar-width`/`scrollbar-color` support and a single WebKit refinement.
- Added stable scrollbar gutter reservation, restored visible keyboard focus outlines, and prevented root-level horizontal overflow from affecting layout.
- Replaced cross-browser-sensitive modal and landing-page `100vw` sizing with container-relative sizing, removed the landing feature modal's fixed 900px minimum width, and added small-viewport height fallbacks.
- Replaced unsupported landing header anchor positioning with fixed centering and added a Browserslist target for Chrome, Edge, and Firefox validation.
- Added a 5px transparent inset around Chromium and Edge scrollbar thumbs; Firefox retains its native thin scrollbar fallback because its standard scrollbar API does not support thumb insets.

## 2026-08-02

- Hardened custom-domain normalization and validation in the market domain manager, including lowercase URL cleanup, domain/label length limits, label/TLD checks, reserved-domain blocking, and a one-shot shake on invalid request attempts; pending requests now replace the form with a three-step progress indicator and DNS cooldown is displayed inside the disabled verification button until Connect becomes available.
- Added a shopping-bag SVG badge beside the Page post number when `shopMediaProductType` is `ShopMediaProductType.Instance`.
- Prevented hover-driven Comment Inbox settings-modal renders from repeating the Auto Reply prompt and flow API requests by memoizing the selected media auto-reply configuration.

## 2026-08-01

- Fixed `useInfiniteScroll` retry loops after empty or duplicate-only pages; product and lottery-post picker callbacks now retain the terminal `hasMore` state.

## 2026-07-30

- Replaced the unused order-detail status icon with an accessible back action that closes the detail modal and returns to the invoice popup.
- Added accessible icon-only close controls to the wallet invoice, bank-card sub-invoice, and order-detail popup headers.
- Made the shared wallet sub-invoice table fluid on desktop modal widths and retained its horizontal-scroll layout below 680px.
- Added an accessible SVG order-details action to the sub-invoice popup header; it retrieves the selected invoice through `/api/wallet/getInvoice` and opens its read-only order-detail modal.
- Added a read-only wallet invoice order-detail popup that requests `/api/order/GetFullOrder` with `invoiceId`, `userId`, and the current language, then renders the shared store order-detail presentation without order actions.
- Replaced the bank-card sub-invoice popup's global masonry-card dependency with a local responsive card and horizontally scrollable transaction table.
- Fixed the sub-invoice popup's collapsed content by replacing its inherited 10px-row masonry container with a flex wrapper that grows with the table.
- Added duplicate-safe cursor pagination to sub-invoice history through `/api/wallet/getSubInvoices`, `nextMaxId`, and `useInfiniteScroll`.
- Cached sub-invoice history by bank-card number in the payment page so reopening a popup reuses its loaded pages without repeating the initial API request.
- Prevented a redundant `GetSubInvoices` call on popup close by unmounting its child before the modal exit animation receives an empty card number.
- Connected the Instagramer payment page invoice-history request to a responsive invoice card section after the bank-card collection, with status/type labels and loading/empty states.
- Added `useInfiniteScroll` pagination to the invoice-history section, loading later `/api/wallet/getInvoices` pages from the backend cursor and preserving unique invoice IDs.
- Refined invoice history into responsive financial cards with status accents, a prominent amount, and a structured invoice-details footer.

## 2026-07-29

- Moved all `InstallPrompt` inline presentation styles, including Share/Add Home Screen SVG styles and RTL-specific layout rules, into `components/website/installPrompt.module.css`.
- Updated the dependency audit page at `app/dev/test.tsx` to cover all 50 direct packages from `package.json` (41 runtime and 9 development dependencies).
- Added the missing `@next/third-parties` and `emoji-picker-react` entries, refreshed package counts and the report date, and corrected stale Quill/pako recommendations.

## 2026-07-28

- Removed the duplicate local content-size tooltip from the legacy create-post page and cleaned up its unused reducer state and CSS.
- Hardened phone verification against duplicate Login requests by routing WebOTP and manual completion through one in-flight-guarded submit path.
- Normalized Persian and Arabic-Indic OTP digits across typing, paste, and WebOTP; added ref-based focus navigation, arrow keys, paste focus, accessible input state, `finally` loading cleanup, and animation cleanup on unmount while preserving incorrect-code shake and input reset behavior.
- Refined OTP state updates with functional setters and memoized validation, added typed WebOTP/autofill handling, select-on-focus, first-input focus after errors, timer/error ARIA links, stable duration constants, and `router.replace` success navigation; removed unused verification props.
- Replaced Unicode country flag emojis in setting activity-history cards and partner phone details with the matching SVG assets from `public/Flag`.
- Rendered the shared Tooltip through `document.body` with viewport-fixed trigger-relative positioning and scroll/resize tracking so ancestor stacking contexts cannot clip it.
- Rendered the PhoneInput country dropdown through `document.body` with viewport-fixed positioning and scroll/resize tracking so ancestor stacking contexts cannot clip it.
- Kept portalled dropdown option clicks from being mistaken for outside clicks.

## 2026-07-27

- Added a dependency-free local phone input package with local SVG flags, two-input country/number layout, search, preferred/recent suggestions, digit normalization, formatting, validation, RTL, accessibility, and structured phone outputs.
- Updated phone input consumers to use each selected country's `placeholder` metadata instead of hard-coded phone-number placeholder text.
- Replaced country phone masks' dot placeholders with underscores and normalized phone values before validation so typed numbers are handled like pasted numbers.
- Fixed phone country auto-detection priority and synchronized the dial code after IP-based country detection.
- Enabled the application-owned `/api/user/ip` endpoint as the default client-side IP detection source for PhoneInput.
- Updated the phone country selector to replace the flag with a warning icon for empty, unknown, or incomplete dial codes.
- Migrated landing sign-in, sign-in verification, and partner creation away from the legacy phone-input dependency.
- Added an RTL-aware `Back to creations` link from the image creator to `/page/ai`.
- Replaced the AI landing cards with a responsive Image/Video segmented workspace and feature-aware create actions.
- Registered `Instagramer/MediaAi/GetImages`, added its typed `items`/`nextMaxId` response, and load successful image history with `mediaCreationStatus=2`.
- Added cursor-based infinite scrolling, deduplication, shared metadata summaries, and full generated-image detail modals to the AI image library.
- Registered `Instagramer/MediaAi/GetVideos` and added a paginated video library with native playback, metadata cards, loading/empty states, and cursor-based infinite scrolling.
- Connected video creation submissions to `Instagramer/MediaAi/CreateVideo` while retaining the shared creator payload and client-context query.
- Updated `MediaCreator` for media-neutral submit props, video-specific labels and states, and correct video creator retry behavior.
- Rendered generated-image JSON metadata as a responsive key/value grid with readable camel-case labels and a safe plain-text fallback.
- Reworked image creator selection around the full provider/model hierarchy with responsive provider cards, logos, model counts, atomic model selection, and provider-aware form resets.
- Excluded providers with no available models from the image creator picker so an unusable provider cannot replace the workspace with an empty state.
- Replaced the generated-image modal's full-image link with a blob-backed `Download image` action using the resolved media URL.

## 2026-07-26

- Added responsive `GeneratedImageModal` content for successful AI image generation notifications with image preview, prompt, metadata, creator/model details, identifiers, and a full-image link; the creation page owns its shared `Modal` wrapper and visibility state.
- Fixed `CreateImage` request/notification matching by passing the newly generated `clientContext` directly to the request and using it for SignalR response correlation.
- Added the `InputType` backend enum and image creator DTO contracts to the centralized models.
- Registered `/api/mediaai/GetImageCreators` and connected the authenticated image creation page to its backend response.
- Added a responsive image creator workspace with provider/model selection, localized dynamic option titles, prompt limits, and controls for text, enum, number, range, boolean, image-array, and video-array inputs.
- Connected reference image and video selection to `UploadFile`, added upload progress, and store only successful response `fileName` values in the dynamic input arrays.
- Added media thumbnails from upload `showUrl` responses and a localized `ExceedPermittedUploadMedia` warning when a selection exceeds the model's `maxArrayLength`.
- Registered `GetImageUsage`, added its typed POST payload with JSON-stringified media arrays, and introduced a two-stage action that shows token usage before offering `Create image`.

## 2026-07-25

- Fixed the Instagramer sidebar Page logo active color on `/page/ai` so it stays synchronized with the active indicator.
- Fixed the mobile Page and desktop Content Creator navbar logos on `/page/ai` after direct reloads.
- Added desktop and mobile Instagramer navbar search controls for discovering dashboard capabilities.
- Added a multilingual internal route index with Persian/Arabic normalization and aliases such as lottery, winner picker, and قرعه کشی mapped to `/page/tools`.
- Added keyboard support for submitting the first result, closing with Escape, and navigating through focusable results.
- Moved mobile search out of the route tabs and into its own collapsible hamburger-menu section alongside notifications and profile, with results rendered inside that section.
- Extended feature search across all eight configured locales by indexing translated parent-section labels and making Unicode matching accent-insensitive.
- Added multilingual image-creation and video-creation aliases that resolve internal AI capability searches such as `ایجاد عکس` to `/page/ai`.

## 2026-07-23

- Simplified inline bank-card registration: the submit action activates at 16 digits, invalid backend responses show localized feedback below the input, and the form no longer renders the extra hint/cancel/loading labels.
- Added 16 new backend `ResponseType` notification mappings and localized their messages in all eight supported languages.
- Updated the wallet summary balance to total every general-balance entry with `SubInvoiceStatus.None` instead of using only the first match.
- Added a Persian start-date filter that refreshes `/api/wallet/getGenerallBallance` through the current time.
- Replaced the general-balance transaction table with responsive per-card summaries for unsettled, awaiting settlement, settled, and failed totals.
- Connected the bank-card registration form to `/Business/Wallet/AddCardNumber` and reloads all registered cards after a successful response.

## 2026-07-21

- Added a simple client timer that reloads the blocked IR/AZ-only redirect page every second.
- Connected the wallet statistics `ChartDay` to monthly data from `/api/wallet/getBallanceHistory` and registered its backend route mapping.

## 2026-07-20

- Updated the legacy Instagramer payment page to load wallet bank cards through `clientFetchApi` and display each card as a responsive standalone tile.
- Moved the bank-card add action into a distinct toolbar and responsive form outside the card collection.
- Revised the wallet card layout to remove the enclosing panel and use a centered, card-sized add tile in the bank-card grid.

=======

## 2026-07-21

- Added a simple client timer that reloads the blocked IR/AZ-only redirect page every second.
- Connected the wallet statistics `ChartDay` to monthly data from `/api/wallet/getBallanceHistory` and registered its backend route mapping.

## 2026-07-20

- Added a responsive bulk product price and discount modal for selected store products, with shared and individual edit modes, percentage and fixed-amount values, price increase/decrease controls, existing price/discount visibility, localized copy, backend persistence, and list refresh after save.
- Updated both shared and individual bulk-product editors to use isolated percentage/amount radio groups that switch between the percentage stepper and fixed-amount input.
- Updated bulk product editor switching to collapse the inactive editor to zero height and animate the active editor's return to the layout.
- Updated the legacy Instagramer payment page to load wallet bank cards through `clientFetchApi` and display each card as a responsive standalone tile.
- Moved the bank-card add action into a distinct toolbar and responsive form outside the card collection.
- Revised the wallet card layout to remove the enclosing panel and use a centered, card-sized add tile in the bank-card grid.
  > > > > > > > fa1690d501349a13f10de01b52613d1aef728d56

## 2026-07-19

- Initialized `.ai-memory/` AI Knowledge Base.
- Added project, architecture, API, auth, security, localization, configuration, deployment, and module documentation.
- Added `.github/copilot-instructions.md` to require future assistants to load the knowledge base first.
- Added a reusable SVG brush line chart for date/count statistics and used it in the store total sales statistics card.
- Extended the brush chart to auto-switch between year, month, and day aggregation based on zoom range, and refreshed demo store statistics data to show the transitions.
- Fixed hover bucket selection so the mouse guide line and tooltip use the same displayed coordinates as aggregated series.
- Kept the main line path intact while applying the brush selection as the visible x-domain, matching Apex brush chart behavior.
- Added smooth path redraw animations and animated brush selection movement for chart updates.
- Added transparent per-guide hover zones so tooltips activate across each guide's surrounding interval.
- Updated total sales statistics counters to show the latest report month and separate month-over-month income and sales rates with directional icons.
- Updated total sales statistics month labels and month-over-month comparison keys to honor the user's configured Gregorian, Shamsi, Hijri, or Hindi calendar.
- Reworked the store statistics report into a buyer CRM table ranked by aggregated purchase count and amount, with the latest purchase time.
- Fixed brush chart sizing during route navigation by measuring after the initial layout paint, retrying on the next animation frame, and retaining `ResizeObserver` updates for later layout changes.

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

- 2026-10-27: Added project-scoped, pinned, documentation-only Patran Swagger MCP configuration and Copilot API-contract verification instructions. Reviewed SmartBear and community alternatives before selecting `@emreyc/swagger-mcp@0.2.1`; unignored only the shareable editor configuration and documented startup, security, cache, and missing-response-schema limitations. Fresh-process stdio initialization, nine-tool discovery, three endpoint searches/details, and related schemas passed; actual Patran MCP tools were then invoked successfully in the active Copilot session. No operational API or business-logic changes.
