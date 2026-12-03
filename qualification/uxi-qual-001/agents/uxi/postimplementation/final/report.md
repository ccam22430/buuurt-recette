# UXI postimplementation opinion — frozen HAB prototype

**Opinion: suitable for an evidence-backed CIO comparison of isolated candidates, subject to the separate QA matrix results and the residual limits below. Not final product acceptance, human validation, deployment approval or agent/skill qualification.** No new functional blocker was observed in the targeted final cases after the two reported defects were corrected.

Version: producer manifest ID `01fe6f8493a590cd268b46d9f7bf7daacc38814a6f137f28fc6041d436404d63`. Every declared file, including assets, was independently hashed and matched the manifest (`manifest-verification.json`). Runtime SHA-256 values were stable before and after the final campaign:

| File | SHA-256 |
|---|---|
| app.js | `5886af5a7d107d11f7b4b154c18b828107af94a0f61f07054b3cd333b8ced0ea` |
| data.js | `4bd27e0904a5e0b0144236a7607d3ee7ac289ff3a4f30385290d50f7fb83b179` |
| style.css | `357f57fd3bf577fbb1de5b8b4d77d012aa4146dfe301187770347094c1bb2d49` |
| hab.html | `077ffc25df02fe92a2245f6a8985d0816501417a56df33908313ed14a81165db` |
| serve.mjs | `f3d6054dc911ca43fed1292d1f8e6cd9e1d4468c0e4ecaad79356d36aba0c19c` |

This opinion is invalid for later runtime/content changes until proportionate recheck. The earlier campaign and its evidence remain in the parent directory; they were not overwritten. Independent preimplementation reports/seals were not changed. UXI wrote only its own output directory. Review separation remains procedural on a shared host.

## Executed scope

Native headless Chromium, existing Playwright, 390×844, local bundled Nunito, isolated contexts, mobile/touch emulation. The prototype's existing `startServer()` served files on loopback and was closed after execution. `audit.mjs` and `routes.mjs` reproduce this final expert campaign.

Seven native configurations: single+structured NL/EN with 10 posts, single+side NL with 10, index+information-first NL/EN with 10, single+structured NL/EN with 0. Each enabled an agreed active explanatory module. Final checks targeted reported corrections, measured card geometry, filters/sort, keyboard routes, zero/module behavior and destinations. Distinct QA owns the full 64-case matrix; this report does not appropriate or predict its results.

Three additional long-NL stress observations modified only rendered DOM in existing isolated sessions, then triggered the prototype's normal equalization routine. No prototype file, imported data module, backend or business limit was changed. These are **synthetic browser stress inputs**, clearly separate from the native candidate data and from human observation.

## Measured results

### Corrected index

The initial ten-post index placed the announcement action below the visible dialog and kept focus on the selected row. The final index now starts with the priority summary, keeps a collapsed native details/summary selector beneath it, and returns focus to the selected announcement CTA after choosing a row.

- NL selection 8: focused `#scan-post-cta`, correct ID `m1-p8`, CTA y418.47–462.47 inside dialog y46.05–797.95.
- EN selection 8: focused CTA `m1-p8`, y386.75–430.75 inside dialog y31.88–812.13.
- Actual CTA clicks navigate to `#detail/m1-p8` and the matching localized heading in both languages; the scan dialog closes.

This resolves the reported selection-feedback defect for these two cases. It does not prove that ten long titles are pleasant to browse. An expanded index still requires modal scrolling, and the difference between selecting locally and opening all posts needs human understanding tests.

### Corrected filters and representatives

The final prototype exposes a distinct post-type filter alongside the merchant-category and sort controls. Selecting News produces only merchant `m2` in both languages. It does not replace scanned merchant `m1`'s offer with another news post from its ten-post collection. This is the correct separation of representative resolution and filtering for this fixture.

Distance order with ten posts: `m1,m2,m3,m4,m5`; recent order: `m1,m3,m5,m2,m4`. The scanned eligible representative remains first, and the other representatives actually reorder. The fixture contains different representative types and a permanent-news description without invented end date. No proof of a real calendar/timezone scheduler is implied by these static eligibility choices.

### Geometry, readable surfaces and controls

- Every native measured card was **362×420 CSSpx** in all seven cases. Ten scanned posts produce one scanned representative, rather than ten feed cards. Zero scanned posts exclude that merchant from the announcement feed.
- No default-size horizontal document overflow in the seven cases. No page errors during the executed paths.
- Native feed links/buttons measured at least 44×44px in the recorded cases. Profile identity, selected announcement and zero-post campaign actions measured 44px tall and 284–316px wide in route checks. This is bounded target geometry, not certification of every overlap/zoom state.
- Source color calculation against white: primary `#a30136` ≈8.03:1, secondary `#6b1636` ≈11.71:1, body `#231f24` ≈16.24:1, sponsorship text `#735521` ≈6.88:1, popup support `#64565e` ≈6.92:1. These ordinary opaque text pairs satisfy the 4.5:1 target. Full rendered-state contrast, disabled/focus states and other feed variants are not certified by these calculations.
- Twelve successive Tab presses per case did not focus an actual background control. At a native modal wrap the DOM activeElement can temporarily be BODY, then return to modal controls. This was not misreported as an actionable focus escape. Escape closes the dialog in all recorded cases. Complete screen-reader focus behavior remains untested.

### Zero announcements, campaign and destinations

For 0 posts with an eligible module, both languages show an honest no-active-posts state and no announcement CTA. Identity/profile and neighborhood continuation remain distinct from the optional explanation. Actual campaign clicks open `#campaign`, with the localized explanatory heading, while closing the scan dialog. No participation, offer or prize is synthesized.

Actual identity clicks open `#merchant/m1` with the correct merchant heading in NL and EN. Actual selected announcement clicks open their own detail route. Detail/back retains dismissal but focuses the route container, not the originating control. The explanatory scope selector is a local presentation demonstration; it does not demonstrate a real global/collective/individual eligibility resolver.

### Synthetic long-NL stress

The isolated DOM stress replaced the first card's merchant name, title, qualifying condition and address with longer Dutch text; the exact text is in `audit.mjs`. It did not alter candidate data or assert new allowed field lengths.

| Layout | Shared height after normal equalization | Width | Body width | Gap between announcement bottom and footer top |
|---|---:|---:|---:|---:|
| Structured | 534px | 362px | 390px | 20.69px |
| Side | 515px | 362px | 390px | 9.48px |
| Information-first | 511px | 362px | 390px | 66.22px |

All five cards in each stressed feed adopted the same height. Essential announcement text did not overlap its own footer in these three observations. Screenshots show the long text remains available in normal document scroll; some actions start below the initial viewport, which is not permanent clipping. This is limited evidence that the shared-height rule adapts. It does not establish support for arbitrary text, 200% zoom, font-size override, missing content, a production data contract or every image ratio.

## Expert interpretation, not user measures

Single+structured remains a reasonable initial comparison configuration: its initial commercial action is visible, information is on opaque surfaces, merchant identity and other-post access are explicit, and the feed no longer repeats every scanned post. Its narrow text track and reserved space still have costs. In the synthetic stress it needed 23px more card height than information-first; this is geometry, not evidence that reading is slower or worse.

The corrected index is now a credible challenger rather than a known-broken composition. It adds a 44px-plus selection control but keeps ten posts within a familiar disclosure pattern. A resident deliberately exploring several offers might prefer it, while someone scanning to inspect one current offer might prefer single. This remains a testable hypothesis; no observed person has expressed that preference here.

Information-first is a credible challenger to structured/side for long factual content. The side layout's picture column can compete with long conditions; the structured variant's thumbnail is supporting content, but its fixed rails do not automatically improve comprehension. Do not rank the three by synthetic height alone. At default content, the 420px envelope leaves empty space, which is an explicit density-versus-uniformity tradeoff for the CIO to inspect.

The three filter controls add a second category concept. The corrected type filter restores required access, but a merchant-category control was not evidence that the original announcement category could be removed. Whether three adjacent controls are sufficiently clear in Dutch is a human-understanding and product-design question, not an automated pass.

## Residual limitations and gates

For **comparative prototype review**, attach distinct QA's actual final matrix results and exact version; do not state a full matrix pass until received. The expert defects reported here have been corrected in the measured final cases. Keep fictional/unapproved labels, preserved sources and manifest evidence visible in the delivery.

For **final product acceptance**, the following remain unresolved or untested and must not be hidden:

- Source baseline still has its known missing contextual popup/navigation and merchant-uniqueness defects; the isolated prototype does not fix that baseline or authorize merging it.
- Route return focuses a container rather than the origin control. This is documented behavior; exact origin focus/scroll and real authentication recovery require their own contract and tests before keyboard-complete product acceptance.
- Real mobile Safari/Android devices, assistive technology, 200% zoom/text, safe-area/keyboard changes and complete rendered contrast remain untested here.
- Native data still contains imperfect cross-merchant content semantics. A bakery/culture/sport merchant may show generic atelier/clothing text in the comparison data. This prevents a realistic commercial-message claim. The ten native titles and browser-only long-text stress do not replace a representative approved content dataset.
- Global/collective/individual campaign scope, real agreement revocation, actual active intervals, entitlement and overlapping-campaign behavior are not operationally proven. No backend game, signup, participation or prize is authorized.
- QR checkout and loyalty screens explicitly describe local demonstrations. Their presence does not establish non-regression of actual validated business flows.
- Real authentication, physical QR scans, production persistence/security and adverse network/content states were not certified by this campaign.
- COM is a separate parent audit. This HAB opinion makes no claim that three palettes were actually rendered or that blue's meaning has been decided. Blue remains unapproved/ambiguous; geometry/prices and selection invariants must be preserved.
- No human task study was executed. Attention, comprehension, motivation, trust, action ease, satisfaction and conversion remain hypotheses except for expert interpretation of observable UI behavior. No statistical or aesthetic score is invented.

## Recommendation to the CIO, conditional

Review single+structured beside corrected index+information-first using the same actual announcement data and the attached precise limits. Retain single+side as the compact-image hypothesis, without claiming it has won. Separate functional/accessibility gates from aesthetic choice and from future human comprehension evidence. No final CIO validation is supplied by this report.

Evidence: `results.json`, `routes.json`, `manifest-verification.json`, native popup/feed/selection screenshots, explicitly named `*-synthetic-long.png` screenshots and the two reproducible scripts in this directory. Initial defects and old-version screenshots remain in `../initial-observations.md` and the parent evidence directory.
