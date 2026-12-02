- Add component coverage confirming individual bulk-product cards render without key warnings and retain their identity when reordered.
- Add component coverage confirming Character Sheet identity and prompt fields remain visible regardless of saved accordion states and appear before the subject-type selector.
- Verify Character Sheet reference uploads in Settings with an authenticated backend, including Auto/Advanced slots, capacity, model changes, previews, removals and submitted values; add durable component/browser coverage.
- Verify Character Sheet Product, Human and Animal generation with an authenticated backend, including legacy Object/Custom draft migration and product-oriented reference slots; add durable component coverage.
- Verify Character Sheet accordion headers and folding icons in RTL/LTR, mobile, forced colors and reduced-motion modes; add component coverage for keyboard toggling and restored open states.
- Add component/browser coverage for AI creator settings visibility when switching models with no inputs, only externally supplied inputs, empty enums, and visible options, including Character Sheet.
- Add component/browser coverage for AI creator media-type selection synchronizing the history filter, including all four types, independent history filtering, and lazy history loading.
- Add durable browser/component coverage for inline button-output Edit/Delete controls across Quick Reply, Button Group and gallery items: direct sibling placement beside (not inside) `socketLabel`, Enter/blur commit, Escape cancel, IME, empty/20/40-character values, delete/add socket-ID uniqueness, connection cleanup, Undo/Redo, final-button semantics, and mobile RTL/zoom alignment.
- Ask the backend to document `Shopper/Product/ChangeThumbnail` (method, `productId`/`mediaId` params, response) and the `InsertProductMedia` response (media id) in Swagger; verify the product-detail change-cover flow (instance and create) against an authenticated backend, including GET vs POST for ChangeThumbnail.
- Verify title-initial avatars visually in both Flow/AI tabs, including Persian/Latin names, single-character names, drafts, search results, reordered cards, RTL and dark mode. Template SVG icons must remain unchanged.
- Verify native Not connected text buttons and connection tiles beside existing thumbnails with an authenticated account in both Flow/AI normal/search lists: pointer/Enter/Space activation, no editor opening, draft/access blocking, RTL/mobile and adding multiple posts. Sorting must remain unchanged after removing card-level connection menus.
- Verify the redesigned Flow/AI dashboard with an authenticated backend, especially related-automation responses (including `GetRelatedPrompts`, whose response shape is assumed identical to `GetRelatedMasterFlows`), story relations that are not yet displayed, whether `relatedGenerals[].id` matches `IGeneralAutoReply.id` (number vs string), replacement thumbnail movement, activation-only retry, account changes, searched cursor pages, drafts, saved-flow deep links, mobile RTL and dark mode. Ask the backend to document the `GetRelatedMasterFlows`/`GetRelatedPrompts` response schema in Swagger. Template previews remain non-actionable samples until a real template contract is supplied; replace sample badges and metadata only with verified data.
- Verify Flow/AI-card post connections against an authenticated backend, including desktop/mobile RTL, normal/search cards in both toggles, incompatible Flows, permission-denied partners, AI comment replies without message permission, permitted private delivery, keyword preservation, replacement confirmation, and partial activation failure/retry. TypeScript and 23 AI/Flow synthetic cases currently pass; add durable component/browser coverage when a UI test harness is introduced.
- Add component coverage confirming Character Sheet Undo/Redo restores serializable editor state without persisting or mutating reference object URLs when a UI test harness is introduced.

- Add component/browser coverage for Character Sheet dynamic section numbering with hidden Advanced attributes and per-attribute locking when a UI test harness is introduced.
- Add component coverage for Character Sheet type-driven prompt templates, including expected prompt field changes for each identity type and no API/network requests when a UI test harness is introduced.
- Add component coverage confirming locked attributes become non-editable and appear in the final local prompt payload with exact-preservation reference instructions when a UI test harness is introduced.
- Add component coverage for Character Sheet prompt preview Readable/JSON mode switching, copy/download actions, and safe localStorage draft persistence/restore excluding reference image object URLs when a UI test harness is introduced.
- Add component coverage confirming Character Sheet Auto mode hides the identity attributes accordion, Advanced mode renders it, and the selected mode is included in the local JSON preview when a UI test harness is introduced.
- Confirm backend support for the AI Flow `buttongroup` (`data.title`, `data.buttons`, regular `output` plus `buttonOutputs`), `imagegallery` (`data.images`, up to `IMAGE_GALLERY_MAX_ITEMS`), and `ai` (`data.promptId`, `data.promptTitle`, no outputs) node types.
- Confirm backend support for the AI Flow `masterflow` node type (`data.masterFlowId`, `data.flowTitle`, no outputs, reached only from button sockets).
- Decide whether the `ai` block should load prompts incrementally (scroll/`useInfiniteScroll`) instead of the current 10-page one-pass fetch, and implement AI replies in Live Test; optionally add a connections list to the `ai` and `buttongroup` tutorials.
- Verify in the browser that the estimated heights from `getButtonGroupNodeHeight` and `getImageGalleryNodeHeight` align connection lines with the output sockets, and add component coverage for the button limit, 640-character title limit, and 7-image limit when a UI test harness is introduced.

- Add component/browser coverage for the phone-number download icon and modal's direct Export action (localized date/time, six-month boundary plus one calendar day at both picker and request clamp), omitted `masterFlowId`, timezone offset, download link, duplicate-request guard, and failure notification when a UI test harness is available.

- Add component/browser coverage confirming AI video history pagination triggers when the initial video result does not fill the workspace and appends the next cursor page when a UI test harness is introduced.

- Add component coverage confirming Ice Breaker deletion sends `UpdateIceBreaker` the filtered button list and removes the selected item from persisted state when a UI test harness is introduced.

- Add component/browser coverage confirming the localized automatic-reply Flow Graph action navigates to `/Ai/FlowandAgent` with the selected `masterFlowId` as `id`.

- Add component coverage confirming the Live media auto-reply editor hides the must-follow-page option for AI and Flow modes.

- Add component/browser coverage confirming Persistent Menu and Ice Breaker Flow Graph actions navigate with their selected `masterFlowId` query.

- Add component/browser coverage confirming the special-payload selected Flow action uses the localized Flow Graph label and `masterFlowId` query.

- Add component/browser coverage for `/Ai/FlowandAgent?id=...`, including matching `masterFlowId` selection, unmatched IDs leaving the normal list open, missing IDs, and the subsequent `GetMasterFlow` request when a UI test harness is introduced.

- Add component coverage confirming the smart default View Store and Products option appears for Shop and VShoper sessions and is absent for all other business types.

- Verify live AI image/video notifications on multiple authenticated routes after the provider router fix: no document reload, no notification-triggered account request, and notifications remain visible. Add durable React/browser regression coverage for unchanged session state after the 20-second account-check threshold and near token expiry; current validation uses synthetic hook/handler harnesses.

- Add component coverage for the AI Flow private-reply warning and `settingModal` Save flow, including output-bearing and output-less `node_onmessage` targets, more-than-three-node validation, follower-setting changes immediately before Save, localized Tooltip text, and confirmation that Save still sends the request when the warning is visible when a UI test harness is introduced.

- Add component/browser coverage confirming the Instagram account switcher highlights only `session.user.currentIndex`, updates after switching, and preserves keyboard activation when a UI test harness is introduced.
- Add component/browser coverage for the Add Account and NotLogin Instagram connection IP checks, including the localized Iranian-IP modal in the layout and Upgrade page, ten-second Continue/timeout redirect, redirect behavior for other countries, and redirect fallback when the IP lookup fails.

- Add component coverage confirming advertise and customer-ad business-hour views translate all seven `findDayName` results in each supported locale when a UI test harness is introduced.

- Add component/browser coverage for the Market Properties FeatureBox API loading, Working Hours editor tab, single-text Terms & Conditions editor, empty responses, API failures, payload shape `{ str: string }`, and mobile/RTL presentation when a UI test harness is introduced.
- Extend Market Properties FeatureBox coverage to confirm the Terms & Conditions textarea focus remains stable while typing and its 1,500-character limit is enforced when a UI test harness is introduced.

# TODO

- Add component coverage confirming `/page/tools` checks lottery access through `checkPackageFeature`, makes no `GetPackageFeatureDetails` request, opens the feature-unavailable state when entitlement is false, and saves a selected start time without the package-time-window warning when a UI test harness is introduced.

- Add component coverage for general and media auto-reply `isContain` defaults, toggle behavior, change detection, and save payloads when a UI test harness is introduced.
- Add component/browser coverage confirming the AI page reuses the account-scoped `hasFeature` result after reload and deduplicates concurrent initial creator checks when a UI test harness is introduced.

<<<<<<< HEAD

- Add component coverage confirming the AI library offers only Images and Videos, requests only `GetImages` or `GetVideos` for the selected filter, and loads each history once when a UI test harness is introduced.
- Add component coverage confirming malformed, non-finite, and out-of-range AI media `createdTime` values keep their history rows visible, avoid ISO serialization errors, and show the localized Not available fallback when a UI test harness is introduced.

=======

- Add a route smoke test confirming the Dev Panel Character Sheet button navigates to `/dev/characterSheet` and that the AI creator exposes Image, Video, Voice, and Character sheet tabs and history filters when a UI test harness is introduced.
- Verify with the backend that `thumbnailUrl` values from the Character sheet picker are accepted in `referenceImages` (uploaded files send `UploadFile` file names), and whether `GetImages` returns only character sheets when `characterType=-1`.
- Verify Character Sheet `CreateImage` end-to-end with an authenticated session (reference upload into ImageArray input, `characterType`/`characterName`/`characterDescription`, prompt-length limits).
  > > > > > > > sepehr
- Add component/browser coverage confirming the constrained AI `MediaLibrary` requests the next image and video cursors when its internal list reaches the end, including independent cursors and duplicate prevention, when a UI test harness is introduced.
- Add component coverage for the AI generated-media helper, including localized null/boolean metadata values, invalid JSON fallback, shared timestamp output, and image/video modal close ownership when a UI test harness is introduced.
- Add component coverage confirming the image prompt suggestions category buttons select All Categories and load prompts for the selected category when a UI test harness is introduced.
- Add component/browser coverage confirming the selected image prompt preview opens the fullscreen overlay and closes through the close button, backdrop, and Escape key when a UI test harness is introduced.
- Add component coverage confirming image prompt detail shows ten newline-delimited lines initially, renders JSON keys/values and markdown placeholders with syntax styles, toggles the complete prompt with localized Show more/Show less controls, returns to the list through Back without closing the shared modal, and preserves copy/Use in prompt actions when a UI test harness is introduced.
- Add component coverage confirming initial AI history loading renders the shared loader and pending cards render a non-interactive loader without invoking AI prompt behavior when a UI test harness is introduced.

- Add component coverage confirming each AI model row shows its localized, de-duplicated input-feature titles in the `IDgray` label and keeps the full list available through its tooltip when a UI test harness is introduced.
- Add component coverage confirming the AI model modal Features toggle animates all feature-label groups, updates `aria-expanded`, and disables hidden labels when a UI test harness is introduced.
- Add component coverage confirming the AI model modal Table toggle switches the active model list between card and semantic table views while preserving model selection when a UI test harness is introduced.
- Add component coverage confirming AI model table headers sort category, name, price, cost, and feature labels in both directions and support keyboard activation when a UI test harness is introduced.
- Add component coverage confirming AI model category buttons show unique categories and filter card view, while table view remains unfiltered and model selection callbacks stay intact when a UI test harness is introduced.
- Add component/browser coverage confirming normal AI creator loading keeps the shared loader, while an unavailable AI feature renders the inline `NotFeature` state without mounting a feature modal when a UI test harness is introduced.
- Add component coverage confirming an accepted AI media request resets the prompt and dynamic inputs, removes the token estimate, enables another submit, and keeps the matching pending library card until SignalR completion when a UI test harness is introduced.

- Add component/browser coverage confirming the Upgrade close button navigates to `/home` through mouse, Enter, and Space activation without duplicate navigation when a UI test harness is introduced.

- Add component coverage confirming the home dashboard upgrade slideshow displays the direct AI feature count, preserves zero as a valid value, shows the localized upgrade fallback for unavailable data, displays remaining subscription days, and preserves pagination keyboard access when a UI test harness is introduced.
- Add component coverage confirming the separate home dashboard statistics slideshow renders stories, likes, reach, and unread comments in the specified color order and keeps story links independent from tile activation when a UI test harness is introduced.
- Add component/browser coverage confirming home slideshow Arrow, Home, End, reduced-motion, story-link labeling, and private-route noindex behavior when a UI test harness is introduced.

- Add component/browser coverage for opening and closing the home smart page-analysis modal with mouse, keyboard, backdrop, and missing-summary states when a UI test harness is introduced.

- Add browser coverage confirming `/Ai` redirects to `/Ai/creator`, both AI child tabs render their legacy workspaces, and the old `/page/ai` and `/message/AIAndFlow` routes are no longer registered when a UI test harness is introduced.

- Add component/browser coverage for opening and closing the Instagramer sidebar Support chat, including RTL positioning, keyboard activation, coexistence with the global support control, and mobile visibility when a UI test harness is introduced.

- Add component coverage confirming the four specified AI Range keys render the square expansion control, `IntRange` renders an integer-step slider, `AudioArray` accepts and previews audio, and single, incomplete, or differently named ranges render standard sliders when a UI test harness is introduced.

- Add component coverage for settlement-history filtering, cursor pagination, duplicate sub-invoice IDs, status labels, loading/empty states, and responsive detail scrolling when a UI test harness is introduced.

- Add component coverage confirming selecting the `Order` tab automatically loads order details inside the existing invoice popup, returns to the invoice summary through Back/Close, and does not mount a second modal when a UI test harness is introduced.
- Extend invoice order-tab coverage to confirm users without `PartnerRole.Orders` see `NotAllowedCard` and do not request invoice/order details.

- Add browser coverage confirming `/wallet` and legacy wallet routes redirect to `/wallet/payment`, and that the unified payment page renders balance summary, defaults to the default bank-card slide while allowing free navigation, supports inline add-card registration, latest per-card financial statuses, and invoices when a UI test harness is introduced.
- Add component coverage for inline bank-card registration, including 16-digit submit activation, invalid-card feedback below the input, notification handling, and card refresh after successful registration when a UI test harness is introduced.
- Add component coverage for inline bank-card default selection and settlement actions, including disabled/loading states, balance-based settlement eligibility, API notifications, and prevention of card-history navigation when controls are clicked.
- Add component coverage confirming the inactive bank-card default switch receives the shared `fadeDiv` treatment when a UI test harness is introduced.
- Add a route smoke check for the public `/metaRedirect` path so accidental whitespace in App Router directory names is detected before development.

- Add iOS Safari browser coverage for create-story image selection, direct `File` upload, HEIC conversion, upload progress, and preservation of the selected image dimensions when a UI test harness is introduced.

- Add iOS Safari browser coverage for create-post video cover selection, HEIC-to-JPEG conversion, dimension validation, upload progress, failed-upload cleanup, and preservation of the selected image dimensions when a UI test harness is introduced.

- Add component coverage for the quick-reply comment-permission state, including localized text, SVG rendering, redirect action, and authorized editor rendering when a UI test harness is introduced.
- Add component coverage confirming the auto-reply keyword input remains invalid while `specificKeywordsList` is empty, including when a draft keyword is typed.
- Add component coverage for media auto-reply message-permission states across direct response, Flow, Product, and Connect Product modes, including same-comment availability and invalid-IP redirect behavior when a UI test harness is introduced.
- Add component coverage confirming DirectInbox delays SignalR audio insertion by one second while non-audio messages are inserted immediately when a UI test harness is introduced.

- Add component coverage confirming product-detail setting inputs render gram, CM, and envelope quantity labels through the shared `InputBox.unit` slot in both instance and non-instance editors when a UI test harness is introduced.

- Add reviewed, visible multilingual FAQ content and FAQPage schema to the public FAQ route; do not generate structured data for hidden or fallback-only answers.
- Replace English fallback topic copy for `ar`, `fr`, `ru`, `tr`, `gr`, and `az` with native-reviewed translations, then validate each route's language, intent, and FAQ schema in Search Console.
- Run Lighthouse/PageSpeed and real-user Core Web Vitals measurement on localized landing and resource routes; run Playwright user-flow tests for CTA, sign-in, keyboard, mobile, RTL, and reduced-motion behavior.
- Provide verified public business identity data and official profile URLs, then create/verify Google Business Profile and Bing Places listings, add NAP-consistent LocalBusiness schema, and add only confirmed profiles to `sameAs`.

- Build and maintain the external eight-language keyword map with primary/secondary terms, intent, topic cluster, target URL, difficulty, volume, CTR potential, cannibalization review, and PSEO priority.
- Audit backlink quality by locale: topical relevance, authority, referring-domain diversity, anchor distribution, editorial context, dofollow/nofollow balance, unlinked mentions, competitor gaps, broken links, velocity, and toxic-link risk.

- Verify the production `robots.txt` and `sitemap.xml` in Google Search Console and Bing Webmaster after deployment; add reviewed hreflang and public marketing routes when their canonical localized URL strategy is finalized.

- Add browser coverage for the `/dev/systemDesign` helper reference, including complete helper-card coverage, safe live-example output, RTL/mobile layout, and confirmation that environment-dependent helpers are not invoked.

<<<<<<< HEAD

- Add component/browser coverage confirming all Instagramer market routes select the BioLink mobile navbar logo when a UI test harness is introduced.

- Add component coverage for direct inbox general/business cursor pagination, including a non-null `nextMaxId`, fetched-page append, duplicate-page handling, and terminal `null` cursor behavior when a UI test harness is introduced.
- Add component/browser coverage confirming a Last Messages `threadId` deep link selects the matching General or Business conversation after inbox loading when a UI test harness is introduced.

- # Add component coverage for comment inbox Post/Story cursor pagination, including non-null `oldestCursor`, media append, duplicate-page handling, and terminal `null` cursor behavior when a UI test harness is introduced.
- Add component coverage confirming the auto-reply AI and Flow Create Automation actions appear with populated unselected DragDrop lists and remain hidden after selecting or retaining an existing prompt/flow when a UI test harness is introduced.
- Extend the auto-reply Create Automation action coverage to `EditAutoReplyForMedia` and its retained media prompt/flow state when a UI test harness is introduced.
- Add component coverage for the `EditAutoReplyForMedia` 800-byte quick-reply limit (Persian typing and paste truncation, byte counter) when a UI test harness is introduced.

- Add browser coverage for AI Flow zooming and panning, confirming SVG connection paths remain aligned with Socket DOM positions across wheel zoom, toolbar zoom, reset, RTL, and mobile viewports when a UI test harness is introduced.

- Add component/browser coverage for the new-flow settings modal, including title validation, Continue/cancel behavior, setting propagation, JSON import validation, RTL labels, and mobile overflow when a UI test harness is introduced.
- Add component/browser coverage for new-flow Draft list insertion, initial Save availability, draft replacement after a successful API save, and draft retention after a failed save when a UI test harness is introduced.
  > > > > > > > sepehr

<<<<<<< HEAD

- # Add component coverage confirming lottery Terms & Conditions output files passed to `saveTermsAndCondition` use `1080x1920` canvases when a UI test harness is introduced.
- Add component coverage for decimal bulk-product amount entry, localized unit display, independent amount/percentage values, inactive-editor `fadeDiv`/disabled states, and radio switching when a UI test harness is introduced.
- Add browser coverage for individual bulk-product slider touch/pointer dragging, RTL direction, responsive card widths, and preserving focused editor state when a UI test harness is introduced.
- Add browser coverage for product-detail media horizontal-only sorting in instance and non-instance editors, including vertical movement rejection, keyboard sorting, pointer activation distance, RTL, and mobile overflow when a UI test harness is introduced.

  > > > > > > > sepehr

- Add component/browser coverage for the `/page/tools` `hashtagManager` toggle and collapse interaction, including selected-view mounting, hidden content and row-span changes, saved-list callbacks, trend/search loading, keyboard activation, RTL labels, and mobile layout when a UI test harness is introduced.

- Add component coverage for AI tool parameter description selection across supported locales, including German `gr`, French English fallback, missing localized values, and legacy `description` fallback when a UI test harness is introduced.
- Add component/browser coverage for the AI Prompt Analysis modal, including always-enabled radio selection, 20-character Accept validation, Close preserving the existing prompt, accepted-text propagation, and `GetPromptAnalysis` request behavior when a UI test harness is introduced.
- Add component coverage for the AI Prompt Analysis availability gate, including `HasPageAnalysis` true/false responses, request failures, modal suppression, and the localized warning when a UI test harness is introduced.
- Add component coverage confirming the sender-username mention inserts `[SENDER_USERNAME]` into the manual prompt, closes the popup, never calls or inherits state from selected tools, and is non-focusable and disabled in analysis mode.

## Pending Documentation Tasks

- Add component coverage confirming the Meta direct-login initial loading phrases hydrate without text mismatches and its verification request is sent only once when React Strict Mode replays effects.
- Add component/browser coverage for the AI workspace order: shared ToggleButton Image/Video tabs inside the model panel, matching creator loading after tab changes, empty/error state placement in the settings panel, creator submission, and the corresponding library below the creator when a UI test harness is introduced.
- Add component/browser coverage for the local-only Visual Identity editor: confirm it never invokes media creator/API paths, exposes the correct type-specific attribute fields, includes attribute values in the JSON preview, revokes reference object URLs, and remains usable in mobile and RTL layouts.
- Add browser coverage for the AI workspace responsive layout at `840px`, confirming the capped history column and flexible creator column above the breakpoint, then creator-first full-width stacking below it.
- Add component/browser coverage confirming the AI model trigger opens `AiModelList`, lists all creators/models, updates the visible selection, closes after selection, and remains usable on mobile and RTL layouts when a UI test harness is introduced.

- Add an automated review check for new UI code that detects avoidable duplication of shared `scss/` tokens/styles and `components/design/` controls when a suitable analysis tool is introduced.
- Add integration coverage for `UploadFile` success paths to confirm media URLs are released after one second, errors are not delayed, progress callbacks are preserved, and direct-message image/video send flows use the shared uploader when a test harness is introduced.

- Add component/browser coverage for InputBox legacy models and semantic variants, RTL/LTR direction, physical-right clear-button placement, localized digits, native clear keyboard behavior, disabled/read-only states, mobile zoom prevention, forced colors, reduced motion, and responsive overflow across Chrome, Edge, Firefox, iOS Safari, and Android Chrome when a UI test harness is introduced.

- Add browser coverage for the protected `/dev` destination chooser and `/dev/systemDesign` component-state interactions, including all `InputBox` models, RTL/mobile layout, portal components, charts, drag/drop, and modal behavior when a UI test harness is introduced.

- For every future feature or option change, check and update the matching active or audit-only record in `/feature`; keep this rule enforced in implementation reviews.
- Add browser/component coverage for `/feature` deferred search, role/category/access filtering, sort direction, expand/collapse ARIA state, translated search matching, audit-only separation, desktop/mobile layout, RTL, dark mode, and no-horizontal-overflow checks when a persistent UI test harness is introduced.
- Add component/browser coverage for store coupon loading, `isActive`/`isPrivate` filtering, `nextMaxId` pagination, duplicate prevention, creation validation, API errors, `showInBio` updates, and mobile/RTL presentation when a UI test harness is introduced.

- Add browser coverage confirming the user wallet item is absent from desktop and mobile user navigation while the direct user wallet route remains available when a UI test harness is introduced.

- Add browser coverage confirming the General settings language controls hydrate without text mismatch and then reflect the stored language when a UI test harness is introduced.

- Add component/browser coverage confirming brush line chart SVG axis and tooltip count labels hydrate identically across locale settings when a UI test harness is introduced.

- Add unit coverage for link countdown formatting below 24 hours, at the 24-hour boundary, and across multiple days when a test harness is introduced.

- Add component/browser coverage for the Market Properties Product popup, including product loading, cursor pagination, ten-item selection limit, ordered numeric selection badges, empty-array save, API failure handling, and keyboard thumbnail activation when a UI test harness is introduced.

- Add component/browser coverage for SwitchButton keyboard focus and Space activation, controlled checked state, accessible labels, valid/invalid role handling, disabled state, RTL thumb direction, 44px touch target, reduced motion, forced colors, and mobile/desktop viewport sizing when a UI test harness is introduced.
- Add component/browser coverage for IncrementStepper click, keyboard activation, press-and-hold click suppression, direct-entry Enter/blur/Escape behavior, min/max clamping, zero-value decrement feedback, disabled state, forced colors, reduced motion, RTL placement, and mobile/desktop viewport sizing when a UI test harness is introduced.
- Add component/browser coverage for CheckBoxButton keyboard focus and Space activation, controlled checked/disabled states, ARIA labels, touch targets, reduced motion, forced colors, RTL labels, and mobile viewport layouts when a UI test harness is introduced.
- Add component/browser coverage for TextArea controlled and uncontrolled values, RTL/LTR direction, pixel- and line-bounded auto-resize including the AI prompt's five-to-ten-line range, Escape handling, forced colors, reduced motion, and focus behavior at iOS Safari and Android Chrome mobile viewport sizes when a UI test harness is introduced.
- Add component/browser coverage for DotMenu keyboard navigation, focus restoration, Escape/outside-pointer close behavior across the body-level portal, fixed viewport placement, long localized labels, RTL placement, reduced motion, forced colors, and narrow viewports when a UI test harness is introduced.
- Add browser coverage for MyLink product carousel touch scrolling, pointer dragging, horizontal-only overflow, and drag-click suppression when a UI test harness is introduced.
- Add component coverage confirming store business-hours summaries render all seven weekdays and mark missing backend days as closed when a UI test harness is introduced.
- Add browser coverage for MyLink FeatureBox free-mode scrolling, pointer dragging, horizontal-only overflow, responsive sizing, and drag-click suppression when a UI test harness is introduced.
- Add browser coverage for MyLink shortcut-link mobile horizontal scrolling, pointer dragging, conditional 200px sizing for more than four links, and drag-click suppression when a UI test harness is introduced.
- Add component coverage for MyLink shortcut countdown day/hour/minute/second formatting when a UI test harness is introduced.
- Add browser coverage for MyLink feature-menubar free scrolling and centering the active item after section changes when a UI test harness is introduced.
- Add browser coverage confirming MyLink opens on the Home/FeatureBox section and Contact and Map mounting does not change the initial scroll position when a UI test harness is introduced.
- Add component coverage for MyLink product filtering, search reset, and desktop/mobile product-header layout when a UI test harness is introduced.
- Add component/browser coverage for MyLink coupon countdown rendering, copy-button keyboard activation, Clipboard API success/failure feedback, and responsive coupon layout when a UI test harness is introduced.
- Add browser coverage for MyLink media lifecycle cleanup, instance-isolated player/radio controls, reduced-motion behavior, and carousel Left/Right/Home/End keyboard navigation when a UI test harness is introduced.
- Add component coverage confirming MyLink last-video title and description line breaks remain visible alongside clickable links when a UI test harness is introduced.
- Add component coverage confirming MyLink online-stream title and description line breaks remain visible alongside clickable links when a UI test harness is introduced.
- Add visual regression coverage for MyLink fluid typography at desktop, tablet, and mobile viewport widths when a UI test harness is introduced.
- Add Playwright coverage for Chrome, Edge, and Firefox at desktop and mobile viewport sizes, including scrollbar width, horizontal overflow, landing modals, and fixed headers.
- Add browser interaction coverage for landing pricing slider changes, keyboard navigation, plan-card selection, and protection against repeated state updates.
- Add component/browser coverage for FlexibleToggleButton keyboard activation, `aria-pressed`, disabled state, long localized labels, RTL layout, reduced motion, forced colors, and mobile/desktop touch targets when a UI test harness is introduced.
- Replace remaining feature-level `overflow-y: scroll`, `100vw`, and WebKit-only layout rules after visual regression coverage is available.

- Keep `app/dev/test.tsx` package counts and classifications synchronized with `package.json` after dependency changes; verify removal candidates with `npm ls`, `npm audit`, and a production build.
- Enrich module docs when touching each feature area.
- Add endpoint-specific request and response examples from backend contracts.
- Document exact environment variable names from deployment manifests without exposing secret values.
- Add testing strategy once test tooling exists.
- Add component coverage for customer shop product cards with null titles and discount prices when a UI test harness is introduced.
- Add component/browser coverage confirming both AI enum input variants render as `optionGrid` buttons, expose the active option, and retain required-input validation when a UI test harness is introduced.
- Add component coverage confirming the AI media creator's inline dynamic-input branches preserve upload previews, range dragging, and required-input validation when a UI test harness is introduced.
- Add component/browser coverage for the AI creator square range control, including independent edge dragging with mouse/touch, maximum clamping, RTL layout, and preservation of per-edge request keys when a UI test harness is introduced.
- Add component/browser coverage confirming the AI creator footer keeps usage estimation and media creation as independent actions, permits creation before an estimate, and stacks both actions on narrow viewports when a UI test harness is introduced.
- Add component coverage confirming the AI creator's Create image/Create video button submits its form and invokes the page callback when prompt and required inputs are valid.
- Add component coverage confirming the AI creator usage button changes to the token progress panel after a successful estimate and returns when prompt or dynamic inputs invalidate the estimate.
- Add component coverage confirming the sub-invoice popup header action calls `/api/wallet/getInvoice` with the selected invoice ID and opens order details on success when a UI test harness is introduced.
- Add integration coverage for invoice-history cursor pagination, duplicate invoice IDs, and exhausted `nextMaxId` responses when test infrastructure is introduced.
- Add integration coverage for sub-invoice popup cursor pagination, duplicate IDs, exhausted `nextMaxId`, and the mobile table overflow behavior when test infrastructure is introduced.
- Add component coverage confirming that reopening a cached bank-card sub-invoice popup makes no initial API request when a UI test harness is introduced.
- Add component coverage for switching bank-card sub-invoice History/Setting tabs and successful or rejected default-card requests when a UI test harness is introduced.
- Add component coverage confirming that a sub-invoice popup close animation cannot send a request with an empty card number when a UI test harness is introduced.
- Add an automated locale-alignment check for `LanguageKey.Notify_*` response notification keys when test infrastructure is introduced.
- Replace key-name placeholders added by `scripts/sync-i18n-keys.cjs` with reviewed translations in `fa`, `ar`, `fr`, `ru`, `tr`, `gr`, and `az`.
- Add unit coverage for feature-search normalization, all-locale keyword groups, translated-key enrichment, and route matching, plus browser coverage for desktop/mobile popup interaction, when test infrastructure is introduced.
- Add integration coverage for image-generation payloads, upload limits, `clientContext` notification correlation, and successful result-modal rendering when test infrastructure is introduced.
- Add component/browser coverage for pending image/video generation cards, immediate return to the matching library, concurrent `clientContext` replacement, and failure-card removal when a UI test harness is introduced.
- Add integration coverage for `GetImages` status filtering, `nextMaxId` pagination, duplicate prevention, empty responses, and failed history requests when test infrastructure is introduced.
- Add integration coverage for `GetVideos` status filtering, `nextMaxId` pagination, duplicate prevention, empty responses, and failed history requests when test infrastructure is introduced.
- Add component/browser coverage for AI video-library thumbnail behavior, including `imageUrl` fallback to `/cover-video.svg`, card-click modal opening, and in-modal video playback controls/audio when a UI test harness is introduced.
- Add component coverage for country search, dial-code selection, controlled E.164 values, formatting, and keyboard navigation when a UI test harness is introduced.
- Extend PhoneInput component coverage to verify a single leading `0` is removed on typed and pasted national numbers while later zeroes remain unchanged when a UI test harness is introduced.
- Add component coverage for the PhoneInput portalled dropdown, including viewport positioning, scroll/resize updates, and option clicks outside the component root when a UI test harness is introduced.
- Add component coverage for the Tooltip portal, directional viewport positioning, scroll/resize updates, and click-outside behavior when a UI test harness is introduced.
- Add component/browser coverage for OTP verification, including one-request submission under WebOTP/manual overlap, repeated Enter/click protection, Persian/Arabic-Indic paste, incorrect-code shake and reset, timer expiry, and unmount cleanup when a UI test harness is introduced.
- Add component coverage for custom-domain normalization, RFC-style label/length validation, reserved-domain rejection, and one-shot invalid-input shake when a UI test harness is introduced.
- Add component coverage for direct custom-domain submission, cancellation, sequential connect/verify calls, DNS retry cooldown, and active-domain guidance when a UI test harness is introduced.
- Add focused coverage for multi-digit autofill, select-on-focus behavior, first-input focus after errors, ARIA timer/error relationships, and history replacement after successful verification when a UI test harness is introduced.
- Add component coverage confirming Comment Inbox hover renders do not re-fetch Auto Reply prompts or flows while the selected media configuration is unchanged when a UI test harness is introduced.
- Add component coverage for the Page post-grid product badge when `shopMediaProductType` is `ShopMediaProductType.Instance` once a UI test harness is introduced.
- Add component coverage for Domain Manager request cancellation, unmount cleanup, Enter submission, custom-domain copy URLs, destination-link mapping, and keyboard-accessible controls when a UI test harness is introduced.

## Technical Debt Ideas

- Audit hard-coded external keys/secrets.
- Validate `next lint` compatibility with Next 16.
- Add integration coverage for country-gated external redirects when test infrastructure is introduced.
- Consider separating generated PWA artifacts from hand-maintained assets.

## Recent Review Notes

-- Verified after desktop reloads that the sidebar Page SVG uses the active dark-blue color and inactive items remain gray on `/page/ai`.
-- Verified the mobile Page logo at 390x844 and desktop Content Creator logo at 1440x900 after direct reloads of `/page/ai`; no follow-up task remains for this issue.

- Validate bulk product price and discount saves against the live backend, including products with multiple active/inactive variants and discount expiry/count limits; the frontend uses the existing `/api/product/CreateSubProducts` update contract because no atomic bulk-update endpoint is mapped.
- No new follow-up TODOs were identified for the brush line chart implementation on 2026-07-19.
- The brush line chart navigation-rendering fix was validated at the component/type level on 2026-07-20; browser coverage for route transitions remains desirable once UI test tooling is available.
- Validate the total sales statistics month comparison against a live API response, especially when the response contains multiple daily records per month and a non-Gregorian configured calendar.
- Confirm the live store statistics endpoint returns `IBuyerPurchaseReport` rows, or update the adapter when the backend CRM response is available.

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

- Patran Swagger MCP onboarding: fresh-process protocol tests and actual Copilot tool calls passed on 2026-10-27. On a teammate's machine or after changing the Copilot host, confirm startup/trust and tool availability using `CONFIGURATIONS.md`; a full VS Code close/reopen was not tested here. Restart the server after backend schema changes because the specification cache lasts for the process lifetime.
