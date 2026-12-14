# components/store

## Purpose

Component module for store UI and feature concerns.

## Business Purpose

Supports Brancy store workflows or shared UI.

## Responsibilities

Owns the folder/module concerns described by its file tree and exports.

## Architecture

Follows existing Next/React/TypeScript project conventions.

## Folder Structure

components/store/.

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

## Recent UI Notes

- The desktop product list renders its table header inside the same scroll container as the product rows. The header remains sticky at the top, and both header and rows use the same seven-column grid on wide viewports (flexible product details, PID, stock, price, last modified, status, and a Post shortcut column that navigates to `/page/posts/postinfo/${postId}` via `next/navigation` `useRouter` without triggering the row link), collapsing cleanly to a matching six-column grid (`minmax(175px, 1fr) 38px 78px 68px 135px 38px`, `min-width: 588px`) at `<= 950px` where both `.headerproductid` and `.productid` are hidden and PID renders inline via `.productidlite`. The mobile product list (`ProductListMobile`) exposes the same Post shortcut button beside the product title when `postId` is present.
- The selected-products edit action opens a bulk price and discount manager. It loads full products through `/api/product/GetFullProductList`, displays selected counts, product thumbnails, PID values, current price ranges, and existing discount ranges, and supports shared or per-product adjustments in percentage or fixed-amount modes. Both scopes use percentage/amount radio controls; the percentage option shows `IncrementStepper`, while the amount option shows a numeric input. Price adjustments support increase/decrease. Saving maps every product variant back to `IProduct_CreateSubProduct`, preserves stock, variation values, discount limits, and inactive variant IDs, then posts each product to `/api/product/CreateSubProducts` and refreshes the list.
- Individual bulk-product cards use the product ID as their React key, matching the per-product adjustment state.
- Bulk product fixed amounts use the shared decimal-aware `InputBox`. Percentage stepper values and amount values are independent, and each inactive editor is disabled and receives the shared `fadeDiv` treatment while its radio alternative remains selectable.
- Bulk product amount inputs display each product's `PriceType` currency through the shared `InputBox` unit slot and `specifyPriceType` renderer; the shared editor uses the first selected product's currency.
- Store product detail variation price inputs (instance and non-instance) now render each product's `PriceType` currency in the shared `InputBox` unit slot via `specifyPriceType`, while keeping the existing formatted/raw edit flow.
- Instance product detail Variation step (`instanceProduct/3-variationInstance.tsx`) displays the read-only `product_Properties` heading (without `product_SetProperties` / `product_SetPropertiesexplain`), renders the localized property cards (`customVariation`, `color`, `titleVariation`) when `hasAnyProperty` is true, and displays `product_Nopropertyisset` when no properties are set.
- Store product detail setting inputs (instance and non-instance) render gram, CM, and envelope quantity labels through the shared `InputBox.unit` slot rather than local `subinput` wrappers.
- Product detail Setting step (`instanceProduct/6-settingInstance.tsx`, `notInstanceProduct/6-setting.tsx`) and parent validators (`instanceProductDetail.tsx`, `notInstanceProductDetail.tsx`) treat `IMaxSize.limitBox` and `IProduct_Setting.productBox` as nullable: when `maxSize?.limitBox` is `null`, the Post Box (`Storeorder_postparselbox`) shipping packaging option is omitted from `deliveryTypes`, any existing `PostBox` delivery type falls back to `NotSet` with `productBox: null`, and box dimension/weight checks guard against `null`.
- The bulk product editor keeps the percentage radio and its stepper together, the amount radio and its numeric input together, and renders the complete shared and individual editor controls inline in the popup file.
- The bulk product modal collapses the inactive shared or individual editor to zero height, removing its padding and border while animating the active editor back into the layout.
- The individual bulk-product cards render through the shared `Slider` in free horizontal mode. Each `productCard` remains an independently editable card inside a `SliderSlide`, preserving its adjustment state while adding touch, trackpad, and pointer-drag navigation.
- Product-detail media sortable lists in both instance and non-instance editors use a local dnd-kit horizontal-axis modifier, so sortable transforms cannot move items vertically. Pointer dragging starts after an 8px distance threshold to avoid treating ordinary clicks as reorder gestures. Horizontal touch scrolling is enabled across `.medialist` and `.suggestedmedia` (`touch-action: pan-x pan-y`, `-webkit-overflow-scrolling: touch`, `overscroll-behavior-x: contain`, `flex-shrink: 0` on thumbnails, `min-width: 0` on flex ancestors), with `touch-action: none` restricted exclusively to the `.draghandle` reorder grip.
- Product-detail media uploaders (`instanceProduct/5-mediaInstance.tsx`, `notInstanceProduct/5-media.tsx`) accept `image/*`, convert HEIC/HEIF via `convertHeicToJpeg` for both file selection and drag-and-drop, accept empty iOS MIME types (`file.type.length === 0`) by normalizing before `Compressor`, force JPEG compression (`mimeType: "image/jpeg"`) with a `.jpg` filename, and revert/remove the temporary uploading item when `UploadFile` returns an empty `fileName`.
- Product-detail media (Media step) has a per-item "change cover" action (`/cover.svg`). Only one item can be cover (`isCover` on `IMediaInstanceInfo` / `IProduct_Media`); clicking again clears it and falls back to the Instagram post thumbnail tile. Neither editor renders a separate cover-preview tile because the Instagram post thumbnail tile and each media tile directly display cover selection state. Both editors (`instanceProduct/5-mediaInstance.tsx` and `notInstanceProduct/5-media.tsx`) share the same layout and styling: the fixed Instagram post thumbnail tile (with `/cover.svg` selection button, `/icon-view.svg` large-image popup, `/instagram.svg` badge, and localized `Cover` tag when active), followed by `coverdivider` and the horizontal sortable media list, with rounded tinted `.thumbnailmediasetting`/`.suggestedthumbnailsetting` overlays. The change-cover button sits in the top overlay row (`thumbnailmediatop`, beside the media-type icon) so the bottom action row (view/replace/delete) never overflows the thumbnail. The eye button in each media item's bottom row toggles `isHidden` (icon switches between `/icon-view.svg` and `/hide.svg`); it is not a preview. Hidden media fades only the picture, not the overlay, because `fadeDiv` disables pointer events. Hidden media cannot be cover. Hiding the current cover clears `isCover`. In the instance editor, that also re-selects the Instagram post thumbnail, so save sends ChangeThumbnail with null `mediaId`. In the create editor, the cover falls back to the original post cover. Instance editor: not shown for new uploads (same rule as the order-number toggle). Create editor: shown for Instagram children too; replace/delete stay limited to non-default media. Selection styling (both editors' `5-media.module.css`): the chosen tile gets a dark-blue border (`coverselected`), its cover button turns dark blue (`coverbtnactive`, otherwise brightened `coverbtn`), and a localized `Cover` tag (`covertag`) appears in its info row. In the instance editor the current cover is read from `GetFullProduct` → `shortProduct.thumbnailMediaUrl`. On load, the visible, non-suggested custom media whose `thumbnailMediaUrl` or `mediaUrl` equals that URL is pre-marked `isCover`. If none matches, the post thumbnail is pre-selected. Exactly one cover is always selected: deselecting a media cover falls back to the post thumbnail. Save calls ChangeThumbnail only when the selection differs from that initial cover. The Instagram post thumbnail (`postInfo.thumbnailMediaUrl`) is shown as a separate selectable tile. Choosing it calls ChangeThumbnail with `mediaId` omitted (null). Eligible items: instance editor = saved custom media (`customMedia.id > 0`, not suggested) or newly uploaded media; create (non-instance) editor = newly uploaded media only. On save, new uploads go through `POST Shopper/Product/InsertProductMedia` (response `value` = new media id, confirmed by user; Swagger has no response schema). Then, if a cover was chosen, `GET Shopper/Product/ChangeThumbnail?productId=&mediaId=` is called with the existing `customMedia.id` or the id returned by InsertProductMedia. ChangeThumbnail is not in Swagger; path/params were supplied by the user and the GET method is assumed.
- The order pickup popup (`components/store/order/popup/OrderPickup.tsx`) for `PlatformWithoutCollect` and `PlatformWithCollect` orders now fetches the waybill PDF path from `GET /Shopper/Order/GetPrintFile?orderId=...` via `/api/order/getPrintFile`, resolves the returned relative path (`IResult<string>`) with `getClientMediaBaseUrl()`, caches the URL per `orderId`, and then runs Print (same-origin blob print with direct-URL fallback and mobile new-tab handling) or Save (blob download with media `/download` fallback). Its attention notice renders `Storeorder_WaybillWithoutCollectExplain` for `PlatformWithoutCollect` and `Storeorder_WaybillWithCollectExplain` for `PlatformWithCollect`, interpolating the localized carrier name from `orderDetail.logesticId` (`IRPost_Pishtaz`, `IRPost_Special`, `IRPost_Tipax`, `IRPost_Gateway_Pishtaz`, or default) in all eight locales.
- The order send popup now includes a collapsible shipment details section that renders `parcelInfo.logs` as a vertical timeline beneath the tracking code row.
- The shared order-detail content (`components/store/order/popup/OrderDetail-Content.tsx`, reused by every seller order popup, the user-panel order popups, and the wallet order-detail popup) renders the product list and then `OrderDetail-Info.tsx` (`OrderDetail-Info.module.css`). That component shows the buyer (`order.userInfo`, with phone copy) or shop (`order.shortShop`) card and collapsible `<details>` sections built from `GetFullOrder`: Address (subject chip, receiver, postal code, country code, state/city, full address, note, Google Maps link when latitude/longitude are non-zero), Coupon (`productCoupon`, rendered only when it is a non-empty string), Invoice (open by default; id, created time, `successTransactionId`, phone, `InvoiceStatus` badge, and an itemized bill of `subInvoices` with `SubInvoiceItemType` labels — items only in the seller session, `currentIndex !== -1` — ending in the invoice `amount` total), and Box (`Storeorder_BoxNumber` chip from `box.boxId`, length/width/height and weight in grams). There is no separate Order section; order id is shown in the popup header. Swagger documents no response schema for `GET /Shopper/Order/GetFullOrder`; the UI follows the existing `IOrderFullProduct` type.
- The store total sales statistics card now renders a brush-style multi-line chart from `ISaleShortMonth` data, with adaptive year/month/day grouping driven by the selected range, and derives total sales/income counters from the same data instead of placeholder values.
- The total sales statistics counters show the latest available report month, use the latest daily record from the previous month in the user's configured calendar for comparison, and render separate month-over-month rates with directional inline SVG icons. Calendar changes from `localStorage["calendar"]`, the `brancy:calendar-changed` event, or the browser `storage` event update the month label and comparison grouping. Missing or zero comparison values render `--`.
- The total sales report card is a buyer CRM table. Its `IBuyerPurchaseReport` rows are aggregated by buyer and contain buyer profile details, total purchase count, total purchase amount, and the latest purchase timestamp. Rows no longer open an individual sale detail popup.
- The store Statistics page owns all coupon API calls and server state: loading through `Shopper/Coupon/GetCoupon`, creation through `Shopper/Coupon/CreateCoupon`, visibility activation through `Shopper/Coupon/ActivateCoupon`, visibility removal through `Shopper/Coupon/DeleteCoupon`, and expiry/max-use updates through `Shopper/Coupon/UpdateCoupon`. The activation and removal requests send only `couponId` as a query parameter. Coupon loading sends `isActive`, `isPrivate`, and `nextMaxId` as query parameters; the endpoint returns the existing `IUserCoupon[]` array, and the last coupon ID becomes the next cursor. Pages append unique results through the shared slider's `onReachEnd` callback; changing either filter resets the loaded list and cursor. `CouponManager` is presentation-only and renders one information-dense coupon per slider slide through `itemsPerSlide={1}`. It receives coupon data, loading/updating state, filter state, the reach-end callback, and action callbacks. The separate `CreateCouponModal` owns only its local form and shared `Modal`, submitting its request model through an `onCreate` callback. Coupon expiry uses the shared `components/dateAndTime/SetTimeAndDate` calendar and time picker.
- The coupon three-dot action opens a separate `UpdateCouponModal` through the page-level shared `Modal`. Code, discount, phone number, and max discount are read-only; expiry, max uses, and bio visibility remain editable. Save calls `Shopper/Coupon/UpdateCoupon` with `couponId`, `expireTime`, `maxCount`, and `showInBio` query parameters, then reloads the coupon list.
- The coupon edit action stops click and keyboard-event propagation so it does not also toggle the collapsible statistics-card header. `CreateCouponModal` remains create-only.
- Cancel buttons in the create and update coupon forms explicitly use `type="button"`, so closing or returning from the form does not trigger coupon API submission.
- The create coupon form memoizes required-field validation for the coupon code, discount percentage, and maximum uses. Its expiry field initializes to the calendar's default date (`Date.now() + 3600000`, refreshed on modal open if stale) and displays the formatted default date in the date button instead of repeating the expiry description placeholder; submission still blocks creation with `InternalResponseType.TimeExpire` if expiry is invalid.
- Create and update coupon forms use the structured settings-page layout: each field has a `headertext` label and `headerparent` input wrapper, while submit actions are grouped in `ButtonContainer`.
- `CouponManager` uses the shared `useHideDiv` statistics-card behavior: clicking its header collapses or expands loading, empty, coupon-list content, and actions while updating the grid row span. The header has no coupon-count badge; while collapsed only its title remains visible. The Add Coupon action stops header click propagation while expanded, so opening the modal does not collapse the card.
- `CouponManager` renders each coupon in a modern voucher-style card using native Brancy theme tokens (`--color-white`, `--background-root`, `--box-border`, `--color-dark-blue*`, `--color-light-green*`, `--color-light-red*`, `--color-dark-yellow*`) with a prominent discount percentage badge, monospace coupon code pill with one-click copy (`handleCopyLink`) and confirmation feedback, top-corner edit button, dashed voucher divider, icon-prefixed audience/expiry/max-discount metadata chips, a usage progress bar, accurate localized status badges (`Active`, `Deleted`, `Expired`, `Used up`), and an isolated `<label>` around the Active switch so clicking the status badge never toggles the switch. The shared `Slider` keeps its native flex layout without a grid override.
- `CouponManager` fills its statistics-grid cell at `100%` width without the extra horizontal margins used by its previous standalone layout, matching the sibling statistics cards on desktop and mobile.
- Coupon cards show a present phone number, including `0`, with a `Private` tag; coupons without a phone number show a `Public` tag.
- Coupon statistics support API-backed search through the `query` parameter on `Shopper/Coupon/GetCoupon`. Search changes clear the current results and show the loading state until the response arrives; clearing the query restores normal results and pagination, while pagination is disabled during search.
- Coupon search input is debounced by 400 milliseconds, so rapid typing does not issue one API request per character.
- The previously loaded normal coupon list is cached per active/private filter combination, so leaving search restores it without an extra API request; coupon mutations invalidate or update the cached state.
- The `TwoMonth` store statistics card (`components/store/statistics/twoMonth.tsx`) displays its "Sales Campaign (Loyal Customers)" heading through `LanguageKey.storestatistics_salesCampaignLoyalCustomers` across all eight locales.
- The `TotalSalesReport` store statistics card (`components/store/statistics/totalSalesReport.tsx`, `statistics.module.css`) renders its expanded body inside `.salesReportBody` (`flex: 1; min-height: 0;`) and wraps `<Loading />` in `.loadingContainer` (overriding `Loading`'s `100vh` card height to `100%` with `overflow: hidden`), keeping the loader centered inside the card frame without overflowing.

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

components/store/.

## Related Modules

Parent module: `components`.

## Known Issues

No confirmed module-specific issue recorded at initialization.

## Technical Debt

Needs deeper per-feature enrichment during future work.

## Future Improvements

Add examples, endpoint schemas, and diagrams when this module is changed.

## Last Updated

2026-11-25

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
