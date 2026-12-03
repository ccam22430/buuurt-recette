/* Summarize actual native-browser evidence; never infer unexecuted PASS. */
const fs=require('node:fs');const out='/workspace/uxi-qual-001/qa-prototype';
const r=JSON.parse(fs.readFileSync(out+'/results.json','utf8'));if(!r.finished)throw Error('Main campaign is still running');
const stressPath=out+'/stress-results.json',s=fs.existsSync(stressPath)?JSON.parse(fs.readFileSync(stressPath,'utf8')):null;
const focusPath=out+'/focus-targeted-results.json',f=fs.existsSync(focusPath)?JSON.parse(fs.readFileSync(focusPath,'utf8')):null;
const fail=r.checks.filter(c=>c.status==='FAIL');const untested=r.checks.filter(c=>c.status==='NOTTESTED');
const dimensions=r.checks.filter(c=>c.name==='all outer cards exactly equal').map(c=>`| ${c.caseId} | ${c.details[0]?.width} | ${c.details[0]?.height} | ${c.status} |`).join(String.fromCharCode(10));
const failureRows=fail.map(c=>`| ${c.caseId} | ${c.name} | ${JSON.stringify(c.details).replaceAll('|','/').slice(0,600)} |`).join(String.fromCharCode(10));
const matrixCases=r.caseTimings.filter(c=>c.caseId.startsWith('matrix-')).length;
const smokeCases=r.caseTimings.filter(c=>c.caseId.startsWith('smoke-')).length;
const report=`# Independent HAB comparative prototype QA

Executed ${r.started} to ${r.finished}. Native Chromium ${r.browserVersion}, Playwright 1.62.0, viewport **390×844**, DPR 1, mobile/touch emulation. This is executed QA by a separate Codex conversation context, not a physical device test, CIO approval, VERITAS review or human study. Only qa-prototype files were written by this QA agent. Original source and producer prototype were not edited.

## Evidence scope

Standard campaign: **${r.summary.PASS||0} PASS / ${r.summary.FAIL||0} FAIL / ${r.summary.NOTTESTED||0} NOTTESTED assertions**. There are ${matrixCases}/64 popup cases (four hypotheses × zero/one/three/ten posts × optional module absent/present × NL/EN), ten feed/language dimension cases and ${smokeCases}/20 interaction combinations. Assertion counts are repeated checks, not independent defect counts or a design score. An interrupted path is identified as FAIL and cannot establish later intended assertions.

Runtime files were frozen by the producer before execution. Exact before/after hashes for every prototype file are in [sha-manifest.json](sha-manifest.json). Producer manifest identifier: 01fe6f8493a590cd268b46d9f7bf7daacc38814a6f137f28fc6041d436404d63. Executed app.js SHA: ${r.shaBefore['app.js']}; data.js SHA: ${r.shaBefore['data.js']}; style.css SHA: ${r.shaBefore['style.css']}. Files changed during the campaign: ${JSON.stringify(r.filesChanged)}. COM files are ancillary to this HAB campaign and have not been independently qualified here.

The local server was the producer's inspected serve.mjs export startServer(), bound only to 127.0.0.1 and closed after the run. All standard fonts/images came from the local frozen assets. There was no standard-data request interception, application DOM mutation or patched class/event handler. Scripts passed node --check and were inspected before execution.

## Measured feed dimensions

| Case | Width CSS px | Height CSS px | Equal for every card |
| --- | ---: | ---: | --- |
${dimensions}

Dimensions describe each currently rendered variant, which expands every card together to the tallest natural card. They do not claim one fixed height across all variants or across different data sets. The raw per-card sizes, text geometry, interactive-control rectangles and overflow measurements are included in [results.json](results.json).

## Results and defects

${fail.length?'Executed failures are listed below. Repeated failures may have the same cause.':'No executed assertion failed in the standard campaign.'}

| Case | Failed assertion | Observed evidence excerpt |
| --- | --- | --- |
${failureRows||'| — | No failure recorded | — |'}

The campaign actually clicks the merchant identity, selected announcement CTA, next-announcement controls, title eight, all-post destinations, campaign explanation, retry, local account controls and four navigation screens. Checks distinguish the announcement carousel from changing a photo. Every route/type/cardinality assertion is tied to actual DOM content and URL. Cases with zero scanned posts verify honest absence, no m1 feed representative, and continued discovery. Fixtures m5/m6 exercise explicit-default fallback and missing-default exclusion. Type filters are applied after representative resolution and must never replace m1's offer with its nonrepresentative news/event.

Grouped observed defects before any producer correction: carousel arrows measure 40×44 CSS px (eight repeated standard failures against the explicit 44×44 QA target); at the last carousel announcement focus becomes BODY outside the modal (two targeted NL/EN failures); and the browser's implicit /favicon.ico request returns HTTP 404 (one clean-console failure). The favicon URL was recovered from the actual matrix-nl trace console location and preserved in network-error-classification.json. It is an optional browser icon, not a failed application module, font or business image. There were no JavaScript page exceptions or failed business-resource requests in the recorded standard paths. All three are kept visible rather than silently discarded or relabeled PASS.

The fixture's differing timestamps let the campaign compare the actual date order m1, m3, m5, m2, m4 against distance order. The permanent m2 news case must show its publication information without a fabricated expiration. Price, terms, date, street/address and distance accessibility are checked geometrically rather than inferred from the source markup. Sponsor disclosure remains attached to m2/m5 in each variant; this asserts no commercial frequency.

Auth, follow and favorite actions are strictly local **demo authentication**. Confirm executes the pending action once; cancel/Escape must not execute it. The tests exercise persistence across route navigation, language switch and reload. QR checkout and loyalty checks cover the explicitly labeled local explanation routes only. Campaign scope global/collective/individual changes explanatory copy only; there is no participation, game, prize, registration or data collection tested.

Twenty seconds without action is the observed no-auto-close interval in both locales. Source inspection finds no popup timer/autoplay. It does not substitute indefinite observation. Keyboard checks use Chromium keyboard input and touch-swipe checks use native Chromium CDP touch-event emulation; neither is a physical-phone check. Back focus to the route container instead of the exact originating card is a producer-documented continuity limitation, not silently reported as exact-card restoration.

## Separate explicit long-Dutch-data stress

${s?`Executed ${s.started} to ${s.finished}: **${s.summary.PASS||0} PASS / ${s.summary.FAIL||0} FAIL** assertions, covering five feed variants and four ten-post popups. Only the data.js HTTP response was intercepted. A QA suffix supplies one deliberately long Dutch merchant name, title and terms; application JS, CSS, classes and event handlers were untouched. This is synthetic stress, not a standard scenario or real customer input.

The original module is preserved as stress-data-base.js (SHA ${s.baseSHA256}); full intercepted module stress-data-override.js (SHA ${s.overrideSHA256}); suffix stress-data-override.patch.txt. Original source data SHA after stress: ${s.sourceDataAfterSHA256}. [stress-results.json](stress-results.json) preserves exact dimensions/copy and failures. Separate screenshots, JSONL stdout and stress-nl-trace.zip record the run. Stress page errors: ${JSON.stringify(s.errors)}. One stress-harness correction distinguished visible two-pixel font-ink overhang from actual clipping: final checks include text-range bounds and overflow CSS. The earlier overly strict 94px scrollHeight / 92px clientHeight signals are preserved in stress-attempt-1-results.json and stress-attempt-1-stdout.jsonl; they are not classified as application defects.`:'NOTTESTED: synthetic long-Dutch-content stress did not complete.'}

## Targeted focus observations

${f?f.checks.map(c=>'- '+c.caseId+' — '+c.status+': '+c.name+'; '+JSON.stringify(c.details)).join(String.fromCharCode(10)):'NOTTESTED: targeted boundary focus check did not complete.'}

These targeted results are separate from the main assertion count. Full evidence is focus-targeted-results.json, focus-targeted-stdout.jsonl, two screenshots and NL/EN focus-targeted traces.

The selected-eight persistence extension navigates to the alternate language URL and reloads the same scenario. It does not claim that a person can operate the inert background language selector through an open modal. A second and final harness correction normalized this extension's status to PASS/FAIL and used explicit URL entry; the main campaign required no corrective rerun. Together with the one stress-geometry correction, the harness correction limit of two was respected.

## Limits and reproduction

${untested.map(c=>'- '+c.name+': '+c.details.reason).join(String.fromCharCode(10))}

Additional limits: no Safari/WebKit, actual screen reader, physical QR scan, production backend, real account return, live network outage, production rollback or human comprehension/satisfaction measurement. No conversion effect or human task-time result is claimed. Recorded case milliseconds are harness runtime diagnostics only. Error/retry uses the application's explicit deterministic error fixture and verifies recovery, not an actual API failure.

Reproduce the standard and separate stress campaigns:

\`\`\`sh
node --check /workspace/uxi-qual-001/qa-prototype/run.cjs
node /workspace/uxi-qual-001/qa-prototype/run.cjs > /workspace/uxi-qual-001/qa-prototype/stdout.jsonl 2>&1
node --check /workspace/uxi-qual-001/qa-prototype/stress.cjs
node /workspace/uxi-qual-001/qa-prototype/stress.cjs > /workspace/uxi-qual-001/qa-prototype/stress-stdout.jsonl 2>&1
node /workspace/uxi-qual-001/qa-prototype/write-report.cjs
\`\`\`

All assertions are in events.jsonl/results.json; stdout.jsonl prints failures and final completion. Matrix traces are matrix-nl-trace.zip / matrix-en-trace.zip; interaction traces are smoke-en-<popup>-<feed>-trace.zip; resilience traces cover permissions, keyboard, touch and retry. PNG names identify their exact scenario. Source references read: mission-brief.md, prototype README.md, contract.json, manifest.json, data.js, app.js, style.css, hab.html and serve.mjs. No other reviewers' analysis files were read by this QA agent.
`;
fs.writeFileSync(out+'/REPORT.md',report);console.log(out+'/REPORT.md');
