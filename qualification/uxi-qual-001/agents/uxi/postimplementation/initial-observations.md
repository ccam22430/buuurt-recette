# UXI targeted postimplementation audit — initial runtime

Status: transitional evidence, NOT final acceptance. The parent announced a correction to filters/data after this run; conclusions must be rechecked against the frozen replacement. Independent preimplementation documents/seals remain untouched.

Executed native headless Chromium at 390×844, touch/mobile emulation, using existing Playwright and the prototype's `startServer()` on loopback. `audit.mjs` is reproducible and writes only this reviewer output directory. Seven scenarios: single/structured NL+EN with 10 posts, single/side NL with 10, index/info NL+EN with 10, and single/structured NL+EN with 0. All enabled a consented active explanatory campaign. No human study, real login, real campaign backend or physical phone was used.

Runtime SHA-256 at start and end was identical:

- `app.js`: `c9ac130406b416c91c928dbd19db607a8eb1289e2fb8a6311edcd33dbc0a2ee4`
- `data.js`: `4125aa6afe5880a6962604aadfa50da00f6c0f5eadb8c2ad8b7b12ebe298f413`
- `style.css`: `142886d2a2a518533a646eff38d31bc260a08d443c75d89a8b5549cce3b9a723`
- `hab.html`: `077ffc25df02fe92a2245f6a8985d0816501417a56df33908313ed14a81165db`
- `serve.mjs`: `f3d6054dc911ca43fed1292d1f8e6cd9e1d4468c0e4ecaad79356d36aba0c19c`

`results.json` also records nonruntime root files; the only initial before/after manifest difference was addition of `producer-smoke.json`. This did not change tested runtime bytes. It is not evidence of mixed application versions. Every later runtime change invalidates this version-specific opinion.

## Measured

- Every displayed feed card in the seven cases was 362×420 CSSpx. Five merchant representatives with 10 posts; four with zero scanned posts. No horizontal body overflow at the default text size. No page errors during these paths.
- No measured feed button/link target was smaller than 44px in either dimension. This is target geometry, not proof of good touch ergonomics or all overlap states.
- Single NL10 popup CTA y437.48–481.48; campaign y699.38–743.38. Both are within the dialog y82.61–761.38. EN10 also keeps its displayed announcement CTA/campaign inside the dialog.
- Index NL10 popup is y14–830. Its current CTA initially starts at y937.84. Selecting row 8 updates the correct full announcement/CTA ID `m1-p8`, but CTA starts at y955.39 and `scrollTop` stays 0; focus remains the index row. EN behaves similarly (selected CTA y937.84). The selected content's action remains below the visible dialog. This was reported promptly as an index feedback/navigation defect, with screenshots `*-select8.png`.
- Zero-post plus module: no announcement CTA; honest no-active-posts state, merchant identity and separate optional explanation action visible. All-posts (0) still exists as redundant navigation to the profile/list; this is a simplification judgment, not a broken destination.
- Detail/back closes the scan interruption and returns to the feed. Focus goes to `route-view`, not the original detail CTA. Origin control focus restoration therefore remains a potential improvement/criterion to verify, rather than a falsely claimed exact-target pass.
- Escape closes the dialog in every case. A first Shift+Tab can put DOM activeElement on body or the dialog container before returning through native modal focus behavior. The script did not prove that keyboard can activate a background control, so it must not be reported as a focus-escape defect. Full focus-cycle behavior remains to inspect on the final version.
- Initial filter options are merchant categories (Fashion/Food/etc.), omitting required announcement categories; the parent has already coordinated a correction. Representatives also all start as offers, making type/date comparison weak; corrected mixed fixtures are expected.

Calculated source colors against white meet normal-text contrast: primary `#a30136` ≈8.03:1, secondary `#6b1636` ≈11.71:1, text `#231f24` ≈16.24:1, disclosure `#735521` ≈6.88:1, modal support `#64565e` ≈6.92:1. This is a bounded sRGB calculation, not a full rendered-state contrast certification. Compared with baseline small white text on bright pink, the tested opaque text surfaces remove that specific contrast defect.

## Expert judgment and competing hypotheses

The structured feed's thumbnail and opaque facts improve predictable reading relative to the baseline image overlays. Yet the 420px envelope leaves substantial empty middle space for the common short offer while the title/condition text remains relatively compact. The side variant also narrows text unnecessarily for a supporting image. A structured or information-first candidate may trade recognition against reading width; no observed person has established which is easier.

The index confirms the ten-post risk anticipated in confrontation: indexing before the commercial summary can turn the popup into a list-navigation task and bury the actual selected action. A collapsed index below the priority summary, or a deliberate focus/scroll to the selected summary with a return-to-index control, is a candidate correction. No new nested promotional modal is needed. The single candidate has lower default visual complexity, but another-post discovery still needs a real task comparison.

## NOT TESTED

The full 64-case matrix belongs to distinct QA. This run did not test real mobile hardware, screen readers, physical QR, real authentication, backend campaign eligibility/scope, real checkout/loyalty regression, hostile/missing/slow responses, enlarged-text behavior, COM rendering, participant comprehension/satisfaction or conversion. The native fixture has ten translated titles but no configurable severe long-merchant/long-condition fixture; the longest existing NL title is not proof of all long NL content. No global/collective/individual resolver is established by changing the explanatory scope dropdown.

Pending final frozen revision: rerun only changed behavior and unresolved expert concerns; preserve these artifacts as the initial version, do not overwrite them with new output.
