# UXI / STRATOS confrontation — UXI response

Status: post-seal analytical confrontation; no independent report, acceptance JSON or seal was modified. No prototype or user test result is asserted here. Read after the parent explicitly opened confrontation: STRATOS `independent-report.md` and `acceptance-criteria.json`; targeted CCFD V0.25–V0.30 passages were additionally read to resolve the representative-announcement rule. Procedural independence on a shared filesystem remains the limit.

## Agreements that survive comparison

Both reviewers favor testing one effective priority announcement in the popup, with an explicit merchant-profile destination and an exact all-posts link, before selecting a more elaborate composition. Neither claims that this candidate has won a user comparison. Both reject selecting a horizontal announcement carousel merely because the baseline already has a photo carousel.

Both prefer a readable information-led feed with a supporting thumbnail as a challenger. The apparent difference between “side photo”, “information first” and “structured rails” is partly vocabulary: all can be built with the same readable text and thumbnail. The experimental difference must be explicit, or the comparison would consist of near-identical options carrying different labels.

Both agree that each merchant has one effective representative announcement; the scanned merchant ranks first without enlargement. All other posts remain reachable separately. Equal outer geometry is necessary but does not establish common internal photo geometry, readable content or compliance with representative-post selection. Sponsorship and outside-territory context must be understandable without opening detail, with no fabricated distance.

The baseline is useful measured evidence but fails full functional acceptance. Popup destination/content omissions, absent validated bottom navigation and repeated merchant cards are existing defects. Parent QA final report plus uniqueness addendum totals 64 PASS / 6 FAIL / 4 BLOCKED; STRATOS's earlier 62/4/4 refers to the first campaign, not a contradictory test. Real authentication, actual mobile devices and comparative comprehension remain untested. Neither reviewer provides a permanent agent or skill qualification.

## Real differences and corrections

### Representative selection and categories

My independent report left category-versus-priority behavior unresolved and mentioned the possibility of choosing among matching posts. The additional CCFD reading narrows this: V0.26 says the priority announcement represents the merchant wherever displayed; V0.30 specifies next currently valid scheduled priority, otherwise the chosen valid default, otherwise absence from the announcement feed. A filter must not silently substitute another ordinary announcement to keep that merchant visible. The immutable report records the original uncertainty; this confrontation supersedes that uncertain implementation suggestion.

STRATOS FEED-04 also needs an explicit distinction: a new storefront scan versus a user deliberately selecting a filter after dismissal. A stale restored category must not accidentally defeat the new scan's required initial priority, but silently ignoring a displayed category is also misleading. The comparison can start fresh on “All” with the scanned representative first; it must label that prototype initial-state choice and avoid turning it into an approved product rule. Before product implementation, record the existing authoritative restoration rule or obtain a narrow decision for genuinely unresolved behavior. Representative selection remains fixed; neither reviewer can invent a category-based fallback.

### Side / structured versus information first

The UXI 104×104 side image and 420px envelope are tentative prototype values, not evidence-backed limits. At 362px card width, a 104px image plus padding/gap leaves a narrow adjacent text column. Long Dutch merchant names, titles, threshold conditions and an outside-territory label can consume several extra lines. Fixed rails can produce excess blank space for short offers while still clipping long ones. Strong factual hierarchy is more important than preserving my thumbnail geometry.

The shared challenger should place essential title, price/condition and event date in a full-width text track, then use a supporting thumbnail only where it does not compress those facts. The dedicated “side” hypothesis should retain its image-and-text column composition so the tradeoff is observable. The dedicated “information-first” hypothesis should place the relevant facts before the image in reading order. The structured challenger should keep a stable identity/disclosure header and location/action footer but allow its middle tracks to reflow. If it becomes indistinguishable from information-first, present that as convergence and remove an artificial claim of superiority.

At default settings, compare the same 420px outer envelope to isolate composition. If essential text or controls do not fit, that candidate fails the stress case; do not lower text size or conceal eligibility/date to pass. At large text settings, every card in the chosen variant can expand under the same shared rule, preserving actual equality without losing content. A later density experiment may compare different common envelopes, clearly labeled as a second experiment.

### Popup single versus title index, including ten posts

There is no disagreement about the initial preferred candidate: both choose single priority plus all-posts access. STRATOS supplies a useful stronger challenger: an expandable compact title index inside the existing dialog, with no nested promotional popup. My all-posts route has lower initial visual complexity but can hide breadth and adds a route transition when the task is specifically “find announcement eight”. An index may reduce that transition while adding a new selection model and more modal scroll/focus management.

At ten announcements with long Dutch titles, a ten-row index is no longer compact. It can displace the current announcement CTA, compete with the merchant identity and make the optional campaign hard to find. Selecting a row must update the entire announcement, type, value, condition, date, photo and destination atomically; changing the title alone is a defect. The index must not quietly substitute an old CTA while content changes. A full-height list of ten complete announcements has an even larger browsing burden. A ten-item carousel adds repeated stepping and still needs an overview route; dots alone do not solve it.

Counterargument to my preference: a person who scans to browse multiple offers may reasonably prefer seeing other titles immediately. Therefore test both “understand the priority offer and leave” and “find the eighth relevant post”. Record destination prediction, route changes, scroll distance, errors, focus behavior and actual time. Do not privilege the single candidate just because its first screenshot is calmer. “All posts (10)” must count all ten; an index called “Other posts” must correctly say nine when one is already displayed.

### Zero announcements with an eligible campaign module

Both reports allow an honest no-post state; neither authorizes fabricating a commercial announcement. A legitimate active agreed campaign is not automatically invalid solely because the merchant has zero active posts, but it must remain a separate explanatory row after the honest empty state and merchant identity. No offer CTA, prize claim or “participation started” text may be synthesized. The main operational escape remains profile/feed. This is a proposed presentation for the explicitly requested 0-post/module-present test, not authority to launch a campaign or infer its eligibility from scanning.

If campaign availability fails or is unknown, fail closed for the campaign row while retaining merchant identity, zero state and exit. Unknown posts are an error state, not “no posts”. An unavailable campaign destination must not leave a dead link. STRATOS's at-most-one-module and fail-closed unresolved overlap rules are sensible bounded proposals; scope priority, backend scheduling and campaign authoring are not validated implementation commitments.

### COM: pattern versus unchanged geographic meaning

Both reviewers agree that the CIO blue mapping is unapproved and ambiguous. Blue replacing orange authorized extension is only a labeled test interpretation; it must not imply a new product tier, approval, fee or geography. Water context can confuse blue territory fills, and changing a legend token without the hardcoded extended fill produces a false legend.

There is a real difference: my independent alternative suggested a patterned/dashed request-only treatment; STRATOS cautions that patterns may look like new territory/overlap boundaries. I accept that objection for the first comparison. Do not adopt a new map hatching/dash grammar before testing it against existing portion and overlap semantics. Start with unchanged reference status hues, clearer text/list status, neutral label contrast and the existing selected check/outline. Any softened fill remains a separate visual hypothesis. Do not alter marker or hit geometry to improve color comprehension.

Do not recolor the validated full-width 48px yellow bulk-selection control as a side effect of a blue map experiment. Its label, icon, position and selection behavior remain invariants. Likewise, the existing orange portions and authorization rules must remain the same data even when a test fill changes. No change to “From €15”, display-based billing, selected IDs, geographical definitions or budget/back persistence is authorized.

## Conditions before a CIO recommendation

1. Audit the exact isolated prototype revision and its fictional/unapproved labels. Confirm content/asset/route equivalence across variants and a pinned typography configuration; product review controls must not differ between screenshots.
2. Execute all 0/1/3/10×campaign-absent/present cases in NL/EN at 390×844, with long text and non-square/missing images. Check popup/list/CTA selection, no nested modal, keyboard containment and reachable exit. Explicitly include zero-post/module-present and error-versus-zero distinctions.
3. Measure every card's actual outer dimensions and inspect internal tracks, disclosure, price/condition, dates and control overlap. Default-envelope equality cannot excuse clipping. Exercise large text/zoom and normal reading order.
4. Assert one valid scheduled/default representative per merchant, no category-based substitution, zero-valid-post exclusion and all-posts route completeness. Keep new-scan restoration decisions visible and unresolved where authority is absent.
5. Re-run existing regression contracts, including navigation, demo auth return and QR checkout/loyalty. Label real authentication and real campaigns blocked until actually available; a local demonstration must not be presented as backend proof.
6. Render the three COM visual variants over a frozen geometry/selection/price oracle before choosing a palette. Resolve blue's actual meaning before adoption. If actual map renderings cannot be produced, classify COM as documentary only rather than a completed visual comparison.
7. Prefer a candidate technically only after mandatory functional/accessibility failures are resolved. Report an ergonomic/commercial hypothesis separately until real participant tasks measure comprehension and control. No automated test establishes human understanding, delight, satisfaction or conversion.
8. Submit actual candidate screenshots, test evidence, residual limits and the remaining product/aesthetic decisions to the CIO. Prototype readiness is not final product acceptance, deployment or permanent UXI/STRATOS qualification.

## Joint direction proposed to the parent

Keep single-priority-plus-all-posts and the compact index as genuine contenders, with ten-post long-NL stress cases allowed to defeat either. Use a structured information-led feed challenger whose thumbnail cannot constrain essential facts, and keep the pure side and pure information-first experiments distinct enough to compare. For COM, preserve selection and status meaning first; compare color only after labels and hardcoded fills agree. These conclusions are analytical agreement with explicit corrections, not results from an invented user study.
