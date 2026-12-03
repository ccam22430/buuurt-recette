# UXI-QUAL-001 — STRATOS independent mission review

Status: independent desk analysis completed; preferred configuration is a test recommendation, not CIO approval or a user-validated result. Written before access to UXI conclusions. No source changes, installation, external publication, paid service, or production activity.

## Authority and evidence

This reviewer was actually spawned as a native Codex conversation context on the same host with inherited tools/model. Separation is procedural, not an OS/security boundary or independent VERITAS qualification. No dedicated STRATOS.md was found in the registry inspected by the coordinating agent; no STRATOS plugin or branch was established. This limited role comes from charter sections 8–9 and the CIO mission: audience, benefit, message, hypothesis, indicator. It conveys no new business authority or permanent agent qualification.

Sources read:

- `inputs/mission-brief.md` in full: bounded contract, five operational lenses and constraints.
- `inputs/charter.json`, content sections 1–9, especially six behavioral dimensions and experimental status.
- `inputs/issue-67.json`, issue body; `inputs/issue-67-comments.json`, comments 7378025988, 7378087906 and latest 7380712385: expanded comparison mandate.
- `inputs/hab-reference.json`, full content: 3 December decision and clarification supersede enlarged historical feature block.
- `inputs/ccfd.json`, priority announcements V0.25–V0.30; QR caisse rectification; demo sponsorship scenario; HAB extension addenda; COM territorial and final consolidation decisions.
- `inputs/hab-script-readable.js`, sanitized baseline script, especially data creation, `markup`, `renderFeed`, routes and final welcome construction; `source/revue/hab-vit-001.html` relevant CSS/markup, read without embedded image data.
- `source/revue/com-pub-spon-003.html`; relevant `com-pub-spon-bike-view.js`, `com-pub-spon-bike.css`, `buuurt-radius.js` excerpts.
- `inputs/marketing-psychology.md`: untrusted documentary candidate, version 2.0.3; no skill installation/invocation. General task clarity, opportunity cost and curse-of-knowledge ideas are useful hypotheses. Reject its opt-out/preselection suggestion, decoy effect, pressure, fictitious urgency, invented social proof, reciprocal obligation and loss-based coercion. No claim that generic behavioral effects guarantee a BUUURT outcome.

GOV-UXI-003 was not found in inspected supplied evidence. Five lenses below operationalize the mandate; they are not a newly invented canonical policy.

## Observations versus testing

**Observed in source:** welcome contains shop name, image and a general neighborhood-discovery sentence. It has a voluntary 44px-minimum close button, native dialog and dismissed-state persistence. It contains no post-specific benefit, typed announcement CTA, clickable merchant identity or optional campaign route. Baseline `renderFeed` renders every data row, including three posts from the same scanned shop. It pins the first matching shop after filtering rather than resolving one effective priority announcement per merchant. Filtering can therefore select a different post as its apparent representative. This is a material mismatch with CCFD's separation of representative announcement and merchant rank; a uniform card measurement alone does not resolve it. Baseline has photo paging controls, which must not be mistaken for an announcement carousel.

**Parent-reported actual QA**, source `bc3969e133c8e5c31b33a924ed10ba8eb9d0cdc8`, first NL/EN runs at 390×844: six cards each 362×411.4375 CSSpx; scanned first; filter/sort; voluntary cross and no automatic close after 20 seconds; reload; detail/favorite/follow returns under demo authentication PASS; no pageerror/requestfail. This reviewer did not execute those tests or inspect their raw logs. QA also reports absent bottom navigation and inability to parameterize 0/1/3/10 posts plus campaign. This is a measured comparison reference, not a fully qualified final product.

**Final QA tally supplied by parent after the first results:** 62 PASS, 4 FAIL, 4 BLOCKED; exact source reported clean. Detailed final failure/block breakdown was not supplied to this reviewer. Those counts do not remove the gaps described above; qualification remains partial.

**NOT TESTED:** human comprehension, real login/authorization, actual campaigns/consent enforcement, real scan/camera, low connectivity, Safari/Android hardware, assistive technology, screen-reader announcements, contrast across images, long text and text zoom, 0/1/3/10 data states, cross-territory comprehension, COM visual alternatives and changes in behavior. No conversion effect, task-success rate or traffic gain has been measured.

## Audience, value and honest message

Primary audience: a resident/visitor who intentionally scanned a physical storefront, on a phone, possibly outside, one hand available, no account assumed. Immediate job: understand this shop's current concrete announcement, decide whether to inspect it, and continue discovering nearby shops freely. Secondary audience: the merchant who chose a valid representative post and expects the scan to identify their shop without swallowing neighborhood discovery.

Benefit: one useful local piece of information, with exact conditions and a short route to more. Proposed NL message frame: `Bekijk wat deze winkel te bieden heeft.` EN: `Discover what this shop has to offer.` Prefer the actual announcement title and condition over repeating a generic brand sentence. Example fixture only: NL `€25 korting` / `Bij besteding vanaf €100`; EN `€25 off` / `On purchases of €100 or more`. Label fixture data as fictional in the prototype shell. Never imply that a scan redeems an offer, starts participation, grants loyalty credit, or enrolls the visitor.

Four independent destinations remain legible: merchant identity → merchant profile; selected announcement or its typed CTA → that exact detail; campaign action → dedicated explanation page; cross or explicit discovery action → universal feed. Closing is not rejection or loss. Back restores origin, selection and scroll without resurrecting the welcome or opening another promotional dialog.

## Popup comparison at constant content

| Composition | Potential benefit | Trust / effort / understanding risk | 0 / 1 / 3 / 10 behavior |
|---|---|---|---|
| Vertical full-announcement list | Direct overview and familiar reading; titles discoverable without gesture learning | Multiple full offers turn a scan into a long browsing task; optional module and close may be buried; competing primary actions | 0 honest identity/empty state; 1 no list chrome; 3 scroll with fixed accessible close; 10 very long dialog, avoid rendering it as default |
| Horizontal announcement carousel | One bounded announcement at a time; visually direct selected benefit | Hidden offers, swipe discoverability and possible photo-vs-post ambiguity; controls must change title, type, terms and CTA destination, not just photo | 0 no controls; 1 no controls/count; 3 explicit `1 of 3`, next/previous and keyboard; 10 `1 of 10`, no dots-only navigation or auto-advance |
| Single effective priority announcement | Clearest merchant promise and lowest initial decision effort; respects representative-post rule | Other posts may be overlooked if access is vague; cannot imply it is the only offer | 0 no fabricated post, merchant profile still accessible; 1 single post; 3/10 exact secondary `View all posts (n)` to existing merchant posts view |
| Independent alternative: priority summary with compact title index | Exposes breadth without repeated large photos; deliberate selection within one dialog | More interaction and visual choices; count/index may compete with the main offer | Show priority first; optional explicit `Other posts (n)` reveals text rows in the same dialog, no nested popup; 10 rows require bounded scrolling, selection updates entire summary |

**Preferred test configuration after baseline QA:** single effective priority announcement with a small honest photo, merchant-profile link, title/type/price or condition/date, one typed CTA and an exact all-posts count link. Use a restrained optional campaign row below the commercial action. The index alternative deserves a comparison when residents actively need several offers; it is not automatically superior. Do not select a carousel because a photo-carousel component already exists.

At 390×844, close remains visible during internal scroll; the focused dialog never extends beyond visual viewport/safe areas. CTA must remain reachable without dismissing the modal or precise swipes. Use a candidate 44×44 CSSpx target for close and controls. Show actual count, not decorative dots. No automatic slide, timer, forced signup, campaign opt-in or disabled exit. Load failure leaves the close, merchant identity and neighborhood continuation available.

## Universal feed comparison

All variants contain the same merchants, their same effective priority announcements, the same sponsorship metadata, conditions and action destinations. Within each variant, every card has equal measured outer width AND height, including scanned, sponsored, image-missing and cross-territory cases. Compare first at one common card envelope to isolate composition; a second explicitly labeled experiment may compare different envelopes across variants. Equal size is not permission to hide essential conditions or shrink long NL text illegibly. At zoom, reflow content and expand every card using the same rule rather than clipping.

| Composition | Opportunity | Limitation / decision signal |
|---|---|---|
| Top photo | Familiar image-to-title reading and good product illustration | Large photo delays price/type/date/address and next merchant; testing must check practical task discovery |
| Side photo | More factual content above fold; practical for varied images | Narrow text column makes long Dutch titles wrap; photo must not compress condition or disclosure |
| Immersive photo | Strong visual attention and atmosphere | Most fragile contrast, crop and text/photo competition; baseline graphics do not prove comprehension or accessibility |
| Information first | Price, offer conditions and event dates visible before imagery; predictable missing-image state | May lose product recognition; no evidence yet that factual density improves voluntary discovery |
| Independent alternative: information-first card with a supporting thumbnail and reserved factual rows | Keeps a concrete offer primary while retaining local/shop recognition; photo is supporting content | Requires careful content budget and common space for conditional fields; this is the preferred challenger, not an established winner |

**Preferred challenger:** merchant identity and disclosed sponsorship at top; type + concrete title; price AND condition/event date; small supporting image with an image-free fallback; street/locality and reliable distance with explicit reference; typed detail CTA; favorite/follow as separate labeled controls; secondary all-posts link. Reserve disclosure space uniformly so sponsored cards cannot grow. A sponsored cross-territory card states sponsored status, outside-current-territory status and actual location before detail opens; do not display a fabricated distance. No change to eligibility, insertion frequency, price or billing. Positions 2 and 5 are illustrative only.

Scanned shop's effective priority announcement comes first by rank, with the same treatment and geometry. Do not repeat all its posts in the universal feed as a substitute for its representative announcement. If no active valid representative exists, omit that shop from the announcement feed and preserve access to its profile/search. The popup may honestly say no active post. Resolution must handle scheduled priority → valid default → absent; exact unresolved fallback rules require explicit technical specification rather than random or first-row selection. Preserve category families, sort, favorites, follow, authentication return, approved navigation, checkout QR and loyalty.

Test square, 16:9 and portrait source images; use crop-safe subject positioning or contain where information would be lost. Never crop an image containing the only price/conditions as a substitute for text. Long title, street, translated CTA and cross-territory label are shared fixtures across all compositions. Fixture stress lengths are test inputs, not new business limits.

## Five review lenses and six behavioral dimensions

| Operational lens | Concrete question / hypothesis | Evidence to collect |
|---|---|---|
| Functional fidelity | Does the merchant-selected valid priority remain representative, with distinct routes and preserved returns? | Data IDs, route targets, count/expiration/schedule fixtures, regression checks |
| Graphic hierarchy | Is the real benefit first, with one dominant action and clear supporting facts? | First interpretation in participant's own words, screenshot reading order; no arbitrary aesthetic score |
| Ergonomics/accessibility | Can users close, read conditions and activate intended target with touch/keyboard/zoom? | Mis-taps, focus trace, clipping, target geometry, contrast measurements, screen reader review |
| Understanding/control | Can users distinguish post, merchant, campaign and neighborhood, and predict each action? | Expected destination before tapping, recoveries, unsolicited help and mistaken participation belief |
| Commercial clarity | Can users state real price, threshold/date/location and sponsorship without opening detail? | Exact factual recall, missing conditions, local-vs-sponsored misconceptions |

Six dimensions from charter, explicitly mapped: **attention** = first noticed useful content; **understanding** = correct benefit and destination explanation; **motivation** = stated relevance and voluntary next action; **trust** = honest conditions/source/sponsorship and freedom to leave; **action** = successful chosen task with observed effort; **satisfaction** = perceived usefulness/control and willingness to return. No claim that engagement alone proves benefit. Favor voluntary comprehension and appropriate exit as legitimate outcomes.

## Minimal reusable extension study

Study a presentation/content slot, not a game engine. Retain permanent storefront QR → existing merchant context → one welcome resolver. A minimal declarative record could carry version, scope (`global`, `collective`, `individual`), target merchant/territory IDs, active interval/timezone, merchant agreement reference/status, localized title/body, approved asset reference and one allowlisted internal explanatory route. Reuse existing merchant profile/post/detail/return components. No custom scripts, arbitrary HTML, remote executable plugins, forms, payment, rewards, participation state or new data collection.

Global applies across eligible consenting storefronts; collective applies to an explicit neighborhood/merchant set; individual applies to one merchant. None may silently override merchant refusal, commercial priority, QR checkout or loyalty. Overlap resolution is a **proposal**: at most one optional module per welcome; use an explicit configured choice, otherwise fail closed and expose no campaign rather than random priority. Individual-over-global precedence is not validated and must not be invented. Revoked consent, inactive/expired record, missing locale, missing asset or unavailable destination removes/falls back safely; core post and exit still work. A dedicated explanatory page never auto-enrolls. It may show future concept copy clearly as a nonfunctional demonstration.

Minimal first implementation candidate, only after gates: extend an existing display component with typed configuration + deterministic eligibility resolver + dedicated explanatory route + tests. Backend scheduling engines, analytics, participation, content editors, multi-module orchestration and games remain deferred. Cost/effort estimate cannot be responsibly numeric without dependency and permission audit; current source is mostly static/demo state and does not prove a reusable campaign backend. Reuse read-only configuration before adding services. Required study tests: all three scopes; overlaps; consent denied/revoked; dates/timezones; no module; inactive module; hostile link/content; unavailable page; no extra popup; cashier/loyalty nonregression.

## COM-PUB-SPON-003 visual comparison

Reference authority is the CCFD final consolidation at `b4fe46626f77a97c7bac6df786f5722c0977150a`, not a new geographical design. Actual source HTML preserves full-width yellow/pink selection control, 48px height, `.875em` text, icon and position; map view uses `extended` fill `#ff9f43`. This review has not visually or functionally requalified COM.

Prepare three isolated renderings of the **same frozen geometry/state**, selected set, zoom/center, official names, authorized portions/overlaps, data, price strings and controls:

1. Unchanged reference, including green/free, yellow/standard, orange/authorized extension, gray/request and selected rose/white-check markers. Keep small R1 markers and map stable.
2. CIO green/yellow/blue/gray hypothesis, explicitly **unapproved**. Blue's exact semantic mapping is not specified in issue #67. If prototyped as blue replacing authorized-extension orange, label this as a test interpretation; preserve `extended` IDs/rights and all prices, do not imply a new product tier, and obtain CIO clarification before adoption. Keep selection a separate rose/check state. Do not recolor yellow selection control or change its validated labels as a side effect.
3. Independent alternative: preserve reference status hues and selection treatment; reduce competing large chromatic surfaces where possible, strengthen neutral official boundary/text contrast and add concise textual status labels in legend/list, with equal visual prominence for free and paid choices. Any fill tint change is an isolated visual hypothesis. No enlarging portions, markers or neighborhoods; no automatic map pan; no new surcharge or eligibility inference. Avoid patterns that could look like new territory/overlap boundaries.

Commercial task: identify the free area, selectable paid extension, authorized extended portion, unapproved/request area and selected set; state what determines price and predict next step. Preserve actual price copy (`From €15` in inspected reference) and actual pricing computation verbatim; source snapshot includes orange pricing-related text but this review authorizes no tariff correction. Color confusion is assessed by task interpretation and contrast/color-vision checks, not aesthetic preference alone. Select/deselect-all-yellow and individual selection, orange overlaps, budget/back/draft and 48px control remain regression invariants.

## Smartphone comparison protocol — proposed, not executed

Use local isolated prototypes, same dataset/order/translations and no production/customer analytics. Recruit consenting participants representative of residents, including NL and EN speakers, varied digital confidence and accessibility needs. Recruitment size and any numerical decision thresholds are to be agreed from practical constraints before running; no sample or metrics is invented here. Low traffic favors qualitative observation before statistical A/B testing.

Counterbalance popup and feed variant order; include realistic outdoor/mobile reading where safe. Do not explain navigation before first task. Ask: what is offered and by whom; inspect that offer; find shop information and other posts; close and find another relevant merchant; identify a sponsored outside-territory post; save/follow and return; inspect campaign explanation without joining; repeat with no posts and no module. Separate observed task outcomes from moderator interpretations. Include long NL titles/addresses, EN, missing image/date/price, invalid/expired post, 0/1/3/10 posts × module absent/present. Review all combinations mechanically; human sessions can target balanced representative combinations instead of fatiguing every participant with all states.

Measure real task completion, destination prediction, errors/mis-taps, backtracking/help, time to meaningful comprehension, abandonment/voluntary exit, and participant-reported usefulness, confidence and control. Report raw counts and uncertainty with actual sample, not invented conversion uplift. Ask a neutral factual question before preference. Record whether a sponsored label/condition was missed. Favor a candidate only if it preserves functional/accessibility gates and reduces material misunderstanding/effort in actual observations; mixed evidence remains mixed.

Run automated 390×844 NL/EN routes, geometry and overflow/focus checks plus real iOS Safari/Android Chrome, zoom, keyboard and screen-reader testing where available. Baseline demo auth cannot substitute for real auth testing. No actual game, prize, participation, payment or data collection is part of the prototype. Final visual decision remains CIO's.
