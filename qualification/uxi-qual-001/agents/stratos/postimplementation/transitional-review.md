# STRATOS postimplementation review — transitional candidate

Status: review for study only, not production GO, user validation or full prototype PASS. Parent notified targeted producer corrections are pending. Any changed audited file invalidates this exact-version opinion. Independent sealed reports were not modified.

## Exact audited files

SHA-256 at start AND end of successful targeted browser run (unchanged):

- app.js: c9ac130406b416c91c928dbd19db607a8eb1289e2fb8a6311edcd33dbc0a2ee4
- data.js: 4125aa6afe5880a6962604aadfa50da00f6c0f5eadb8c2ad8b7b12ebe298f413
- style.css: 142886d2a2a518533a646eff38d31bc260a08d443c75d89a8b5549cce3b9a723
- hab.html: 077ffc25df02fe92a2245f6a8985d0816501417a56df33908313ed14a81165db
- serve.mjs: f3d6054dc911ca43fed1292d1f8e6cd9e1d4468c0e4ecaad79356d36aba0c19c

Reproducible script: `audit.mjs`; raw results: `observations.json`; screenshots in this directory. All writes remain here. Actual Chromium via Playwright, 390×844, mobile/touch emulation, NL/EN, bundled font. First script attempt stopped at ambiguous Home locator (two valid Home links); corrected only the audit script to target bottom navigation and reran successfully. This was an audit-script error, not a product failure.

## Executed observations

- Four targeted configurations: single+structured and index+information-first, each NL/EN, ten scanned-shop posts, agreed active campaign. Both reach `#detail/m1-p8` using their respective actual interfaces. This proves route availability, not human discoverability.
- Five universal-feed representatives: m1-p1 through m5-p1; m6 correctly excluded because neither configured scheduled nor default choice is valid/available. Each card measured 362×420 with no card scroll overflow in these fixtures, both languages. Exact snapshot has no page errors on these routes.
- Source explicitly resolves representative choices before merchant category filtering. m5's invalid priority falls back to its valid default. No arbitrary first valid post substitutes for m6's missing choice.
- NL/EN zero-post-plus-eligible-module configurations display an honest no-active-posts state and open separate campaign explanation. Profile remains accessible; no fabricated post CTA. Campaign copy says scanning does not start participation; no game, prize or actual opt-in is implemented.
- Source campaign eligibility is module AND consent AND active. This targeted run executes the all-true case; independent matrix QA is responsible for other truth-table states. The three global/collective/individual options currently demonstrate labels, not real entitlement-resolution capability.
- Reload after explicit Food filtering retains only m2-p1 and visibly states that restored filter excludes scanned merchant. The welcome does not reopen. This is measured reload behavior, not a test of a genuinely new scan. The prototype does not establish a separate new-scan lifecycle, so initial scan/stale-filter precedence remains an explicit unresolved boundary; do not misreport the reload as a new physical QR scan.

## Commercial and hierarchy assessment

Single popup is a concrete improvement over generic baseline: merchant-profile identity, actual offer, €25 and €100 threshold together, one-per-person/noncombination terms, real fixture validity, address and exact typed CTA. Count is ten and all ten are available. Local fictional DEMO strip remains on the page, though modal presentation visually occludes part of underlying page labeling; product claims must remain explicitly demo in shared study instructions.

Inspected NL single screenshot shows merchant, benefit, conditions, CTA, all-posts, exit and secondary campaign in the same viewport. Index screenshot shows ten fully expanded title buttons above the selected offer; the offer begins near the bottom and conditions/CTA are initially outside the visible viewport. This observed ordering undermines immediate benefit salience. It is not proof that humans prefer single. If index is retained unchanged, explain this tradeoff in the study; a collapsed secondary title index or summary-before-index is a plausible targeted improvement but no edit was made by STRATOS.

The eighth title route works in both candidates. In single it is found on a merchant page that shows all posts; in index it changes the complete selected summary and exact CTA destination. Keyboard selection/focus announcement was not comprehensively reviewed. Route reachability must not be reported as a successful participant task.

Supporting thumbnail structured and tiny-photo information-first both expose facts on an opaque surface. Both preserve essential facts on the inspected cards; no actual long-NL stress fixture or zoom audit was executed by STRATOS, so 420px is supported only for these standard text fixtures. Underlying all-merchants fixture reuses atelier/repair copy across unrelated shop categories; acceptable for technical layout stress only if clearly labeled. For meaningful commercial comparisons, use coherent per-merchant offers identical across variants, or explicitly constrain conclusions to hierarchy rather than real relevance.

## Defects/limits sent immediately to parent

1. Missing announcement-type filter. Transitional controls support merchant category and sort only. Required offer/news/event family is absent; preserving both filter families remains a condition. Parent confirmed and requested producer correction with mixed fixtures.
2. Sort timestamps are identical across each merchant's p1 in this snapshot; date sort can execute without demonstrating meaningful reordering. Parent requested differentiated timestamps.
3. Restored filter precedence/new independent scan needs explicit lifecycle/rule; visible note makes override candid but does not validate it.
4. Index10 puts the commercial summary after a long title list. Prefer single as first study candidate; retain index as challenger or improve its order explicitly before freeze.
5. No permanent-news fixture yet. The rule permits permanent news; it does not prohibit dated news. Parent requested a permanent case. Do not treat every news date as an inherent defect.

## Recommendation and outstanding evidence

Proceed toward a comparative study after targeted corrections, freeze and exact-version recheck; do not conclude full conformance from this transitional sample. Preserve single+structured and index+information-first as distinct alternatives, but compare composition dimensions independently where possible rather than attributing popup/feed bundle effects to one element.

NOT TESTED: actual people/comprehension/motivation/satisfaction/conversion, real authentication, physical QR or new-scan lifecycle, physical iOS/Android, screen readers, zoom/long-NL/ratios/errors across all variants, full truth table, outside-territory sponsorship, original checkout/loyalty regression, production data or backend. Checkout and loyalty routes here are explicit placeholder demonstrations, not proof of preserved application functionality. COM rendering and geometry/blue semantics were not audited in this targeted HAB run. Separate matrix QA must be attributed and read at its exact revision, not absorbed into STRATOS claims.
