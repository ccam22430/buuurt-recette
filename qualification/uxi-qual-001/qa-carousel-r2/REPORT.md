# R2 targeted carousel QA

Browser execution: 2026-12-03T20:10:04.713Z to 2026-12-03T20:12:00.791Z. **18/18 scenarios PASS, 0 product failures**. Final assertions: **420 PASS / 1 FAIL**. The preserved FAIL is the strict whole-repository HEAD-freeze assertion: the parent published study files during QA. Actual tested prototype files, R2 manifest and original HAB bytes remained unchanged. This distinction is explicit; no strict failure is hidden.

Playwright 1.62.0; Chromium 156.0.8078.79; 390×844 CSS px, DPR 1, mobile/touch emulation. **190 native Chromium touchscreen taps** were sent through Locator.tap. This was an independently executed bounded QA context on the same host, with procedural rather than OS-permission isolation. It is not a physical-phone test, real authentication test, VERITAS review or human study.

## Executed scope

Horizontal posts 0/1/3/10 × optional module 0/1 × NL/EN: 16 configurations. Index announcement eight: 2 NL/EN configurations. All 18 scenario records completed; no planned targeted assertion was left unexecuted.

Zero/one-post popups have no arrows. Every multi-post configuration measures both arrows at first, last and returned-first boundaries: all dimensions are 44×44 CSS px. Next/previous taps select the expected announcement ID and matching CTA. Focus after every navigation stays on an enabled control inside the dialog; at the last announcement it moves to previous, and at the first it moves to next. Both first and last CTAs were actually tapped and opened the corresponding detail route and localized title. Single-post CTAs were also tapped. Cross and continue dismissals remain closed after reload for all 16 configurations. Optional module presence matches configuration.

Index-eight checks confirm collapsed selection, focus on the eighth announcement CTA, retained selection on reload, and the actual eighth-detail destination in NL/EN.

The explicit favicon references unchanged assets/logo.jpg. Chromium fetched the JPEG with HTTP 200/image/jpeg; responses are saved in favicon-responses.json. There were **zero JS page exceptions, console errors, failed HTTP statuses or request failures** across recorded paths.

## Integrity and preserved exceptions

Every individual file matches manifest-r2.json. The corrected ASCII-sorted aggregate independently matches Python json.dumps(sort_keys=True): **e421e2cc039fdcdbeb112d8d1e146cfca52b61823f49f3b01d274ae0eca6fa1f**. sha-before.json and sha-after.json retain exact prototype and original HAB hashes.

One harness correction was used: JavaScript localeCompare sorted filenames differently from Python. Only that aggregate calculation was re-executed; browser tests were not repeated. The original aggregate FAIL, original script and initial report remain in attempt-1-results.json, attempt-1-run.mjs and attempt-1-REPORT.md; stdout.jsonl retains the unmodified initial runtime log. harness-correction.json explains the correction and captures the Python cross-check.

The strict repository freeze assertion remains FAIL: source HEAD changed from f2584305caa0bd1e913aab1c131ded95526d3f17 to cf048e16dccdbd82a032483bf96b033213a2f76c. A read-only git diff shows 13 changed files, all under qualification/uxi-qual-001. The parent identified this as study backup publication. No original source/revue file changed; the tested prototype files and original HAB SHA stayed identical. publication-drift.json preserves exact paths and scope. This publication movement does not change the bytes behind the recorded browser observations.

## Evidence and limits

Each scenario has a Playwright trace with screenshots, DOM snapshots and sources. PNGs preserve every horizontal first state, every multi-post last/returned-first state and both index-eight states. A selected NL last-state screenshot was visually inspected. results.json contains every assertion, response, error list and native tap; stdout.jsonl is the original JSONL run log, stderr.log is empty.

Only qa-carousel-r2 was written by this QA context. No runtime, original source, Git state or fixture was edited. The harness did not inject DOM state or replace application event handlers. No request interception, new dependency, external API or deployment was used. Historical qa-prototype FAIL proofs remain untouched.

Not executed: HAB 184 baseline, unrelated 64-case study matrix, synthetic long-text stress, physical mobile devices, assistive-technology spoken output, real authentication, deployment, external published-payload restore. No verification claim is made for those scopes.

Reproduction commands are in commands.txt. Current prototype only; published payload verification is pending a separately supplied restored copy.
