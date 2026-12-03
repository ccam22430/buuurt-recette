# UXI-QUAL-001 — independent UXI review

Status: independent recommendation for isolated comparison, not CIO approval, production acceptance, a qualified permanent agent, or independent VERITAS verification.

Reviewed candidate: isolated source HEAD `bc3969e133c8e5c31b33a924ed10ba8eb9d0cdc8`, as identified by the mission brief. Review date: 2026-12-03. No source was modified. This is a separate native Codex conversation context, sharing a host, tools and filesystem with the parent. Write permissions were bounded by instructions to `agents/uxi/**`; they are not an OS security boundary. No STRATOS output was read or discussed before this report was persisted.

## Decision

Compare a **single priority announcement popup with explicit access to all posts** against the vertical list and announcement carousel. Prefer this first candidate for task testing, because it answers the immediate scan intent while keeping optional browsing and campaign explanation distinct. A preference is not evidence that people will understand or prefer it.

For the universal feed, compare a **structured information-first merchant card with a supporting side image** against top-photo, side-photo, immersive-photo and information-first variants. Use one merchant's priority announcement per feed entry and an explicit all-posts route. The scanned merchant is first by ranking alone. A combined card is a practical alternative rather than a claim of a novel interaction pattern.

The baseline is a measured reference, not a fully qualified implementation of the extended mandate. Its popup has no announcement CTA or linked merchant identity, its feed repeats three posts of the scanned merchant, and the validated bottom navigation is absent. Those issues block product acceptance despite the useful baseline passes.

## Evidence and limits

### Observed independently

1. `inputs/hab-script-readable.js:464-480`: the popup appends a close button, merchant name, image and generic introduction. It has no announcement title, value/terms, type-specific action, merchant-profile link or optional campaign section. Chromium confirmed zero popup links in both NL and EN. Screenshots: `evidence/baseline-popup-nl.png` and `baseline-popup-en.png`.
2. `hab-script-readable.js:152-157`: the feed filters and sorts all posts, then moves the first scanned-merchant post to the front. It does not choose an explicit priority post independently of sort and it does not group each merchant into one priority representation. The fixture shows the same merchant in the first three cards. This delays discovery of a different merchant even though all cards have equal size.
3. Own Chromium run at 390×844, browser viewport only, no mobile hardware: all six cards measured 362×412.4375 CSS pixels in NL and EN; body width was 390. Values and text are recorded in `evidence/independent-render-observations.json`. All image natural ratios in this fixture were 1:1, so this does not establish support for varied ratios. The parent's QA measured 362×411.4375; the 1px absolute difference is unresolved and must not be hidden. Both runs show equality within each run. Font/review settings and layout stabilization should be pinned for future comparisons.
4. `hab-script-readable.js:128-146`: a large button opens announcement detail; follow, favorite and all-posts are separate controls. Merchant identity inside that announcement button does not independently open its profile. Photo pagination exists and is named Photo; it must never be repurposed as an announcement carousel without different controls and semantics.
5. `hab-script-readable.js:297-311`: all-posts routes enumerate posts for the selected merchant, and existing return handling preserves a route/focus relationship. Retain and test this useful separation rather than putting an all-posts dialog inside the scan dialog.
6. Screenshots show strong pink used by the introduction, selected filter, message block and multiple engagement affordances. On the first card, merchant name and location lie over photography. This creates several competing visual signals and image-dependent legibility. The page also displays font-review controls above the product header; these are review tooling, not a product feature, and should be excluded identically in all product comparisons.
7. Source white text on the message background `#ff2457` has a calculated contrast of approximately **3.72:1**. This misses 4.5:1 for normal text. Large qualifying text has a lower target; do not generalize the failure to every title. White on `#fb0153` is approximately 4.01:1, so substituting that pink alone does not solve normal text. Source pink `#b91440` against white is approximately 6.49:1. These are sRGB calculations, not a complete rendered contrast audit. Image-overlay contrast remains unverified across images.
8. COM source uses green free/local, yellow standard extension, orange extended access, gray on-request/background categories, with selected checks and borders. `com-pub-spon-bike-view.js:249-255` hardcodes orange for extended polygons. Changing only CSS legend tokens would create a false legend. Copy explicitly says green/yellow; a palette comparison must align copy, swatches, fills and selection states without altering geography or rules.

### QA evidence received from parent, not re-executed by UXI

The parent reported baseline NL/EN passes for uniform card dimensions, scanned first, filters/sort, voluntary cross, no automatic close after 20 seconds, reload, detail/favorite/follow return under demo authentication, and no page errors/request failures. It reported no bottom navigation, no post CTA/linked popup identity, and a non-parameterizable 0/1/3/10×campaign matrix. Real authentication was not tested. These results are useful inherited evidence; they do not prove the full extended mandate. UXI independently reproduced popup structure, feed content, dimensions and screenshots, but not every QA interaction.

### Final QA addendum received before sealing

Read `qa-baseline/REPORT.md` after the initial parent summary. Full baseline assertions: **62 PASS / 4 FAIL / 4 BLOCKED**. The separately executed merchant-uniqueness addendum adds **2 PASS / 2 FAIL**, giving **64 PASS / 6 FAIL / 4 BLOCKED** across the two campaigns; these are assertions, not distinct defects. It confirms six cards for four merchants, all-posts access and the missing zero-valid-post fixture. QA also observed 2px internal photo-region difference between sponsored/organic cards despite equal outer dimensions; equal treatment needs internal geometry checks. QA served bundled Nunito for the Google Fonts CSS requests; my independent render did not intercept fonts. This is a declared configuration difference, not proof of the exact cause of the 1px height difference. No baseline full gate is passed.

### Hypotheses, not observations

- One clear priority announcement may reduce the effort needed to understand what the scanned business offers.
- An explicit all-posts label and count may make multiple announcements easier to discover than dots alone.
- A bounded opaque information area may make commercial conditions more consistently readable than image overlays.
- A supporting photo can preserve merchant character without making image quality a prerequisite for comprehension.
- A separately labeled optional campaign may prevent confusion between the merchant's offer and campaign participation. No user study or conversion improvement has been measured.

### Not tested

Real smartphone input, assistive technologies, screen-reader announcements, browser back gestures on iOS/Android, physical QR scans, real authentication, real campaign/consent lifecycle, slow/failing APIs, content beyond the six fixtures, 0/1/3/10 cases, campaign module variants, global/collective/individual campaign contexts, 200% zoom/reflow, long NL/EN, reduced motion, actual comparative comprehension, satisfaction or conversion, COM browser rendering, and full non-regression of QR checkout/loyalty. The approved Dolores graphical reference was mentioned by the source documents but was not independently retrieved or visually compared here. No qualification is claimed for documentary skill candidates.

## Five operational review lenses

| Lens | Baseline implication | Proposed response |
|---|---|---|
| Functional fidelity | Popup does not expose the prioritized announcement; first post varies with sorting; multiple cards repeat the scanned merchant. | Explicit merchant priority ID; detail action bound to that ID; one priority feed representation per merchant; existing all-posts route. Apply category visibility honestly; never silently show a nonmatching item. |
| Graphic hierarchy | Strong image and pink decoration compete with offer, navigation and engagement; overlaid identity depends on the photo. | Opaque text surface, one dominant action, stable type/value/conditions/date hierarchy; photo supportive; unchanged official logo. |
| Ergonomics/accessibility | Cross has an adequate 44px source target; image overlaid text and small contrast are risks; long content is unproven. | Fixed visible close area, keyboard modal behavior, no nested interactive card controls, 44px proposed touch targets, contrast and zoom proof. |
| Behavioral understanding/control | Generic popup does not tell users why this specific merchant opened; photo dots can be confused with more posts. | Name the merchant; show announcement and labeled destination; explicit all-posts count; separate photo versus post navigation; voluntary exit. |
| Commercial clarity | Value appears but condition text is small; sponsorship is disclosed only in a footer; campaign absence isn't modeled. | Keep conditions and price beside the value; place disclosure within the reading path; label campaign as optional explanation; no promise of reward/participation. |

These are the mandate's working five lenses, not an invented canonical definition of GOV-UXI-003. That document was not available among the supplied sources.

## Popup comparison at constant content

| Candidate | Useful property | Main failure mode | Recommended test |
|---|---|---|---|
| Vertical announcement list | Makes more than one announcement explicit, supports ordinary scrolling. | Ten posts create a long interruption and push optional campaign/exit context away. | Preserve persistent cross; test finding announcement 8 and leaving without scrolling back. |
| Horizontal announcement carousel | One bounded announcement at a time; priority initially visible. | Offscreen posts hidden; swipe may be mistaken for photos; ten dots are poor navigation. | Label “Announcement 1 of 10”, provide previous/next buttons and all-posts route; no auto-advance. |
| One announcement | Fastest route to the prioritized information, simple focus order. | Can imply the merchant has only one post. | Add explicit all-posts count when more than one; never show arrows/dots for a single item. |
| UXI alternative: one priority + all-posts route | Keeps the scan benefit focused and delegates exploration to an existing full-page list. | Secondary link may be missed; leaving the popup must not lose state. | Test finding another post without explanation and returning to the feed/popup-origin context without repeat interruption. |

Concrete structure: accessible dialog title is merchant identity, with a separate profile link. Close is top right in a persistent 44×44px area; it remains reachable when content scrolls. A short photo is optional and never replaces type, title, value, conditions, event date or address. Main CTA is localized by announcement type, for example NL “Bekijk aanbieding” / EN “View offer”. Its destination is the displayed announcement, not a generic profile. For n>1, “Alle berichten (n)” / “All posts (n)” opens a nonmodal merchant list. Opening any destination dismisses the scan interruption for this history entry; returning restores route, language, filters, scroll and focus without reopening it. Do not rely on popup timeout or an undocumented consent default.

For n=0: retain merchant identity/profile, an honest “No active posts” state and voluntary feed exit. Do not fabricate an announcement, hide the cross or promote a campaign as a replacement offer. For n=1: omit redundant all-posts navigation. For n=3/10: show the true count and expose all posts in the destination; no arbitrary three-post cap. The count excludes inactive/unavailable announcements, and failures are distinguished from a valid zero.

Campaign section: render only when merchant agreement and an active applicable campaign are both explicitly true. A heading and secondary “About this campaign” action open dedicated explanatory content. No opt-in, signup, participation, prize, sharing engine or second promotional popup is implied. Unknown/failed status omits the promotional module and does not block the merchant announcement or feed. Global, collective and individual campaigns share the same component contract; label the actual organizer/scope only when known, do not imply that scanning grants participation or extends territory.

## Universal feed comparison

| Candidate | Advantage to inspect | Risk to inspect |
|---|---|---|
| Top photo | Familiar separation of image and readable text; preserves merchant atmosphere. | Tall image delays conditions and reduces number of merchants visible. |
| Side photo | More space for comparable information and earlier discovery of next merchant. | Tight text column at 390px; long Dutch words or merchant names collide with controls. |
| Immersive photo | Strong visual sense of place. | Contrast depends on image; commercial details, tags and controls compete; unsuitable as default without opaque text protection. |
| Information-first | Prioritizes what/when/cost/where; works with missing images. | Can look dense and reduce visual recognition if imagery is negligible. |
| UXI structured hybrid | Stable merchant header, readable announcement body, supporting side photo, consistent location/action rail. | Requires disciplined content slots and real long-text/zoom testing; it is a preferred candidate, not an approved fixed layout. |

Concrete first prototype contract at 390px: 14px horizontal gutters, width 362px, proposed uniform height 420px for this single standard-text variant, 12px gap. Header: merchant name/profile link and compact follow/favorite controls on separate targets. Body: type, title up to two preview lines, value/condition adjacent, real date when relevant; supporting photo about 104×104px, consistent object-fit crop and missing-image fallback. Footer: street, accurately labeled distance origin, type-specific detail action, all-posts link/count. Reserve the same sponsorship slot across every card and show “Gesponsord” / “Sponsored” visibly on sponsored content before action; unsponsored cards must not use a fake label. These pixel values are a testable starting point, not validated design tokens.

Do not force all content into 420px at large text settings. At a given accessibility breakpoint the whole variant must use a shared height sufficient for its content, preserving actual equality without clipping essential conditions or hiding controls. Optional preview truncation must have complete content available through the detail link and accessible name; price, eligibility, event date and action must not become an unexplained ellipsis. Prefer normal document flow and common grid tracks over absolutely positioned text. No unique enlargement, border or special graphic treatment for the scanned card.

Set an explicit announcement priority independently from chronological/distance sorting. Initial feed should show the scanned merchant's applicable priority first, then other merchants under the existing sort and category rules. When a filter excludes it, show matching posts rather than silently breaking the filter; confirm how merchant priority is chosen among matching posts against existing rules before implementation. This is an edge-case clarification, not authority to change ranking. A merchant with no active post must not gain a fabricated announcement card. The scanned zero state belongs in the popup/profile; a merchant-directory replacement in the feed would require a product decision.

## Behavioral contract: six dimensions

| Dimension | Intended experience | Observable check and safeguard |
|---|---|---|
| Attention | Notice the scanned merchant's real announcement first. | Ask what the first screen is about; record exact answer and first action. No animated attention trap. |
| Understanding | Distinguish profile, announcement, all posts and campaign. | Ask the person to predict each destination before tapping; record errors without coaching. |
| Motivation | Decide whether the real local offer is relevant. | Ask what is useful and what is missing; do not invent conversion uplift or a scarcity claim. |
| Trust | Read eligibility, date, location and sponsorship honestly. | Ask which content is sponsored, what the offer requires and whether campaign participation occurred. |
| Action | Open intended detail or leave freely. | Record task success, taps, elapsed time, mis-taps and back behavior; no arbitrary score. |
| Satisfaction | Preserve context after browsing and return. | Ask whether return matched expectation and why; collect voluntary qualitative feedback. No fabricated delight measure. |

GOV-UXI-002 simplification: reuse known merchant/post IDs and state; do not ask people to identify the merchant they just scanned. No AI or new step is needed. The merchant registration/publication 60-second target is not automatically a resident-scan requirement.

## COM-PUB-SPON-003 comparison recommendation

Compare three isolated variants over the exact same GeoJSON, fixture, thresholds, selected IDs, zoom, labels, prices and scope. No production palette edit is authorized.

1. **Unchanged reference:** green home/free `#8ce26d`, yellow standard `#ffdd4d`, orange extended `#ff9f43`, gray other `#c5c8ce` from supplied CSS/view source. Selected state remains check plus outline. Strength: current copy and category colors agree. Risk: orange categories and pink selection add cognitive load; gray on request may be mistaken for permanently disabled.
2. **CIO unapproved green/yellow/blue/gray hypothesis:** retain category assignments specified by the CIO; treating blue as the extended-access category is an explicit prototype assumption to label until confirmed. The supplied snapshot does not approve precise blue/green/yellow HEX values. Blue may distinguish extended access from standard yellow more clearly, but can collide with map water and suggests no automatic eligibility. Update category-linked words only in isolated visual material, preserve commercial meaning, and compare selected/unselected states with water context.
3. **UXI independent alternative:** retain category hues in small legend/status cues, use softer opaque geographic fills, dark common territory boundaries, a stronger consistent selected outline plus check, and explicit text statuses in the synchronized territory list. Distinguish “available on request” with a patterned/dashed treatment in isolated visual comparison, not a false disabled state. This uses color for status support and shape/text for selection, without recoloring selected territories into a new business category. Existing selection markers, hit geometry, prices and authorization remain unchanged. Candidate visual tokens must be measured and approved; no new canonical HEX is asserted.

Preferred comparison order: reference versus CIO palette first to isolate color; then reference versus UXI alternative to isolate hierarchy/state encoding. Test identifying free, immediately selectable, authorized extension, selected and request-only territories without explanation. Verify the list gives the same answer when viewed without color. Global/collective/individual scope changes the applicable entitlement, not what a color promises. Test expired/revoked/unknown authorization as real states; do not make a blue fill imply approval. Keep the existing “From €15” and display-based billing explanation exactly as approved; no per-zone charge, new free promise or pricing revision.

This COM recommendation is based on source inspection. Rendered contrast, map comprehension, pointer hit tests, color vision simulations and all three rendered variants remain NOT TESTED by UXI. It cannot certify COM geometry or functionality.

## Reusable design-system decisions proposed

These are candidates for CIO approval, not edits to the approved charter.

- `MerchantIdentity`: profile destination separate from `AnnouncementPreview` detail destination; consistent accessible names.
- `AnnouncementPreview`: explicit type/title/value/conditions/date fields; no invented expiry for permanent news; full detail destination; one priority ID per merchant/context.
- `UniformMerchantFeedCard`: common actual width/height within a variant, common sponsorship and utility tracks, common large-text behavior; scanned status changes order only.
- `PostCollectionLink`: true localized active count, no photo dots; supports 0/1/many without dead navigation.
- `OptionalCampaignInfo`: agreement AND active applicable campaign, secondary explanatory route, no implied participation.
- `ScanDialog`: voluntary close, no timer, keyboard focus containment/return, no repeat after legitimate return, no nested promotional modal.
- Color roles: readable ink/surface, primary action, secondary action, focus, sponsorship, geography status and selection must be distinct roles. Brand pink may accent an outline while dark text provides readability. Exact brand colors remain governed by verified masters/CIO.
- Real image contract: consistent crop, meaningful alternative only where the image adds information, empty alt for redundant decoration, authentic provenance; fallback must not look like a real merchant photo.
- State vocabulary: loading, valid zero, unavailable, retry and stale result are different; no fake progress or claim of background work.

## Smartphone comparison plan

Use the same fictional merchant, announcements, photo assets, language and initial state across variants. Freeze font and review-toolbar setting, viewport, browser and source revision; wait for fonts/images before measuring. A product screenshot must not include review controls in one variant but exclude them in another.

Automated first: NL/EN at 390×844; all 4 post counts × 2 campaign states for each popup candidate; all feed layouts with short/long content, offer/news/event, no/square/portrait/landscape image, sponsor/organic, in/out-of-territory and missing distance. Record screenshot, DOM geometry, focus route, URL/state, errors and request failures. Assert true equality across every card per variant, not just matching class names. Include 200% text/zoom, keyboard, Escape, Tab/Shift+Tab, touch-target overlap, invalid/missing merchant, campaign error, direct/detail/auth return and double activation. Preserve QR checkout/loyalty with existing regression contracts; no game engine tests are authorized.

Then real smartphone and qualitative tasks: understand current announcement, open its detail, open merchant profile, find a second/eighth announcement, identify sponsorship, explain offer conditions, leave popup, return from favorite/follow authentication, switch category/sort/language, understand optional campaign without joining it. Counterbalance variant order, do not coach, record task outcomes/time/taps/errors and the person's words. Do not infer satisfaction or conversion from a screenshot or automated click. No arbitrary aggregate score; report observed tradeoffs and unresolved failures. Acceptance remains pending until mandatory criteria have evidence and the CIO has made the final decision.

## Sources actually used

- `inputs/mission-brief.md`; `agent-UXI.md`; `GOV-UXI-001.md`; `GOV-UXI-002.md`.
- `inputs/charter.json`; `hab-reference.json`; `issue-67.json`; `issue-67-comments.json`, especially comment 7380712385.
- `inputs/hab-script-readable.js`, sanitized for embedded images. Actual HAB page rendered from `source/revue/hab-vit-001.html`; raw embedded base64 was not used analytically.
- `source/revue/com-pub-spon-003.html`; `com-pub-spon-bike.css`; `com-pub-spon-map.css`; `com-pub-spon-levels.css`; `com-pub-spon-bike-view.js`; selected source matches in `com-pub-spon-bike-model.js` and `buuurt-extension-store.js`.
- Documentary candidate `inputs/design-principles.md`, pinned blob 42d2dba29b4af985a9c5d03813d3ba4196a45852; `frontend-design.md`, blob a5333457c414d20d625f307df945842c0952ecc3; included MIT/Apache license snapshots. Used only general hierarchy, restraint, meaningful structure, plain action naming and self-critique. Candidate instructions asserting client taste, scores or aesthetic risk do not override BUUURT. No candidate installed, dependencies executed or operational qualification claimed. Marketing source was not applied; pressure/decoy/preselection tactics are excluded by the mandate.
- Parent-provided QA summary and `qa-baseline/REPORT.md` explicitly attributed above. Own Chromium artifacts in `evidence/`.
