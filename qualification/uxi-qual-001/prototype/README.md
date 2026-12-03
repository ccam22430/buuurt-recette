# HAB-VIT comparative prototype — UXI-QUAL-001

This isolated prototype implements four scan-popup and five feed-layout hypotheses using deterministic fictional content. It is not a validated final design or production change. Read the laboratory at `index.html`; product UI starts at `hab.html`. `com.html` is a separate comparison supplied by the coordinating agent.

## Run locally

From this directory: `node serve.mjs`. The server prints a loopback URL and binds exclusively to `127.0.0.1`. Set `PORT` to a free local port if needed; otherwise the OS chooses one. No dependencies, third-party scripts, external requests or deployment are required. The server exports `startServer(port)` and returns `{server, origin}`. For the COM/source comparison, use the coordinating agent's separate benchmark server as described in its documentation.

Example product URL: `/hab.html?lang=nl&popup=single&feed=side&posts=3&module=1&consent=1&active=1`.

The full machine-readable hook, route, fixture and parameter contract is `contract.json`.

## Behavior and comparison controls

- Popup candidates: vertical full announcement list; user-driven announcement carousel with previous/next, count and touch swipe; single priority announcement plus all posts; title-index alternative with selected summary first and a collapsible title list; selection closes the index and focuses/reveals the matching announcement CTA. A carousel changes the announcement, never merely its image. No timer, autoplay, backdrop dismissal or forced registration.
- Feed candidates: top image, side image, immersive image with opaque text areas, information first, and a distinct structured-rails alternative with a small image. All use identical merchant/post data. Every visible card in a variant shares a measured outer height (minimum proposed 420px, expanded together if necessary) and equal width. Essential conditions, price, type, date and address remain in normal flow.
- The first eligible scanned merchant is ranked first. Representatives are resolved **before** filtering: valid programmed priority, then valid explicitly chosen default, otherwise absent. Separate merchant-category and announcement-type (Offer/News/Event) filters apply after resolution and both persist. Type fixtures are diverse, m2 news is ongoing/permanent, and recency order differs from distance order. Filtering can exclude the scanned merchant; a visible note explains preservation of that restored filter. There is no silent filter override or fallback to another matching announcement.
- `posts=0|1|3|10` controls the scanned merchant's real active demo posts. Zero produces an honest empty popup and no scanned-merchant feed card. Merchant profile lists all active valid posts, including posts not chosen as representatives.
- Fixture m5 has an invalid inactive programmed priority and valid explicitly chosen default. Fixture m6 has an active announcement but neither valid programmed priority nor chosen default; it is available through the shop directory, not the universal feed. Initial feed has five merchants (four for zero scanned posts). Sponsored m2/m5 initially occupy positions 2/5 as examples; disclosure remains attached when filtering or sorting. This defines no commercial frequency.
- Merchant identity, selected announcement, all posts, campaign explanation and close have distinct destinations. Campaign explanation appears only when module, merchant agreement and active campaign are all true, including the zero-post case. No game, prize, enrollment, account creation or collection exists.
- Demo sign-in is explicitly labeled, asks for no data, and resumes a favorite/follow action. Cancel retains the current state. Favorites and follow can be toggled. Navigation provides Home, Shops, Favorites and Account. The QR checkout and loyalty routes preserve local navigation only: no camera, redemption, payment, real loyalty points or complete production non-regression is claimed.
- Voluntary dismissal, filters, sort, selected announcement, demo authentication, favorites/follows and recovered errors are stored only in sessionStorage. Language changes and reload preserve dismissal. A fresh comparison from the laboratory resets that scenario. Native browser Back and visible Back buttons return between local routes; route focus returns to the main route container rather than the exact originating card (documented keyboard continuity limit); no scan popup reappears after a route action.
- `state=error` simulates an actual local failure state. Retry restores the deterministic fixture without pretending to contact an API. Error recovery persists through reload.

## Assets and accessibility

`assets/logo.jpg` is byte-for-byte decoded from the source `.static-logo` embedded JPEG; it was not redrawn. Its SHA-256 is `55712d56345788281f368b52a8831ad2ada5e0f380284492a78aae63e6e76028`. Nunito and its OFL license come from source bundled font assets. Category JPEG demo images come from source bundled merchant visuals. No external font or image fetch is used.

Native dialogs provide modal focus containment; Escape is a voluntary dismissal. Explicit focus rings, semantic headings/buttons, at least 44px intended controls, reduced-motion support, descriptive action labels and dark brand text on white/white on `#a30136` are implemented. Photos are decorative in these synthetic cards. This does not constitute a complete accessibility audit or assistive-technology test.

## Validation and limits

`node validate.mjs` executes real assertions for 0/1/3/10 counts, unique representatives, invalid-priority fallback, missing-default omission, loopback binding, HTTP assets and byte-identical logo extraction. It does not claim browser validation. `node --check app.js` and `node --check serve.mjs` check syntax. Browser evidence is recorded separately by the independent QA context; do not infer PASS from implementation alone.

Real smartphone input, screen readers, large text/zoom, Safari, physical QR scans, production authentication, live campaign lifecycle, API errors and comparative human understanding/satisfaction remain outside these local checks. The UXI and STRATOS recommendations are hypotheses. No conversion effect or study outcome is fabricated.

Source and mission references read: `../inputs/mission-brief.md`, both `../agents/uxi/independent-report.md` and `../agents/stratos/independent-report.md`, source `revue/hab-vit-001.html`, bundled source assets. Source and GitHub remain untouched by this producer.
