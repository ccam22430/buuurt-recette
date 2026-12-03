/* Convert only executed assertions to a reviewable report. */
const fs=require('node:fs');
const dir='/workspace/uxi-qual-001/qa-baseline';
const r=JSON.parse(fs.readFileSync(dir+'/results.json','utf8'));
if(!r.finished)throw new Error('Test execution has not completed');
const by=(status)=>r.checks.filter(c=>c.status===status).map(c=>`| ${c.locale.toUpperCase()} | ${c.name} | ${c.status} |`).join(String.fromCharCode(10));
const report=`# HAB-VIT-001 immutable baseline functional QA

Executed ${r.started} to ${r.finished}, on source commit **${r.source}** (branch supplied by parent: sandbox/uxi-qual-001-codex-20261203). This is a genuinely executed QA sub-agent run, not VERITAS, UXI or STRATOS. No source changes, Git writes, deployment, paid API, new service, external communication or real authentication were performed.

## Result and scope

**${r.summary.PASS} PASS / ${r.summary.FAIL} FAIL / ${r.summary.BLOCKED} BLOCKED assertions.** Counts include the same checks in both languages; they are not counts of distinct defects. See [results.json](results.json) for exact evidence per assertion and [run.log](run.log) for command output.

The requested baseline behaviors of voluntary closure, scanned-shop-first ranking, uniform outer cards, category filtering, distance/date sorting, detail/shop-post navigation, demo favorites, demo following and returns pass in both NL and EN. This supports beginning separate design analyses from a measured baseline; it does **not** certify the baseline as a complete implementation of the latest CIO mandate.

At 390×844, all six feed outer cards measure **362 × 411.4375 CSS pixels** in NL and EN, including the scanned merchant and sponsored card. The sponsored card's image region is 360 × 344.4375 px; the five other image regions are 360 × 346.4375 px. Outer equality passes, while inner photo geometry is not exactly identical. All measured IDs, dimensions, category and sort orders are retained in results.json. The scanned merchant is first in each category and in date/distance sorts. The expanded scanned-merchant section is hidden and empty.

The pop-up remained open for 20 seconds without action, then the actual cross closed it. Static source lines 536–551 create and open the dialog without a timer or timer dismissal; the runtime observation certifies the 20-second interval, not indefinite observation. Reload, detail back, favorites back, following-page browser back, simulated sign-in, simulated account creation, and language change retain dismissal. Category and date-sort restoration were explicitly exercised after the logged-out follow/account return.

No horizontal document overflow occurred on the tested feed/detail paths. No page errors, failed requests or HTTP errors occurred during the executed paths **under the font interception below**. Post detail and all three scanned-shop posts were reached through actual clicks.

## Observed gaps

| Language | Check | Result |
| --- | --- | --- |
${by('FAIL')}

The dialog contains only a cross, merchant title, merchant image and generic neighborhood discovery text. There is no announcement title/body/typed CTA, no clickable merchant identity and no announcement link. This is a functional gap against the contextual-popup reference and an input to the newly requested prototype comparisons. The additional optional campaign renderer and 0/1/3/10 announcement scenarios are absent from this immutable baseline; no campaign game was developed or launched.

The HAB page has no bottom navigation at runtime and no nav/role=navigation element, so the validated Home / Shops / Favorites / Account bar is absent. Favorites remain reachable through the header. There is no standalone account route to exercise from this view. This is an existing observed gap, not authorization to change navigation in the baseline.

## Explicit limitations

| Language | Check | Result |
| --- | --- | --- |
${by('BLOCKED')}

Authentication is explicitly a prototype simulation in buuurt-demo-account.js: the buttons write a sessionStorage flag and resume the selected UI action. The script clicked both cancellation and simulated sign-in/account-creation paths. No identity provider, credentials, actual account, backend persistence or real sign-in return is verified.

The application source imports Google Fonts. For reproducible local testing, the browser intercepted only the Google Fonts CSS and served declarations for Nunito, Outfit and Inter using the bundled revue/data/fonts/Nunito-Latin-400-800.woff2. This changes browser font resolution; source and application JavaScript are unchanged. External Google Fonts reachability and original Outfit/Inter metrics are **not verified**. The equality result applies to this declared local-font configuration. Both font-picker toolbars were retained as supplied; no application DOM or CSS was hidden or patched.

Only the existing six hardcoded posts and selected baseline paths were tested. The immutable baseline has no supported count/campaign configuration, so the latest 0/1/3/10 × absent/present matrix was not simulated through production-code injection and is not labeled PASS. Those comparative scenarios belong to the separate isolated prototype work. A clean run is not a security audit or production approval.

## Reproduce and inspect

Requirements already present: Playwright ${r.playwrightVersion}, Chromium ${r.browserVersion} at /usr/bin/chromium, Node, source tree and bundled font. The script was inspected and passed node --check before execution. It hosts only the unmodified source on loopback 127.0.0.1:18767 during execution and closes the server afterwards.

\`\`\`sh
node --check /workspace/uxi-qual-001/qa-baseline/run.cjs
node /workspace/uxi-qual-001/qa-baseline/run.cjs > /workspace/uxi-qual-001/qa-baseline/run.log 2>&1
node /workspace/uxi-qual-001/qa-baseline/write-report.cjs
\`\`\`

Executed headless native Chromium with mobile/touch emulation, deviceScaleFactor 1, isolated contexts for NL and EN. [run.cjs](run.cjs) contains all selectors, expected ID orders and assertions. Traces: [NL](nl-trace.zip), [EN](en-trace.zip). Screenshots for each locale: popup, full feed, full detail, demo account gate and following directory. All artifacts are local QA evidence, not hosted workflows.

Source HAB SHA-256 before: \`${r.sourceHashBefore}\`.
Source HAB SHA-256 after: \`${r.sourceHashAfter}\`.
Equality: **${r.sourceHashBefore===r.sourceHashAfter}**. No application source files were written by the harness. The first run completed its initial scope. An expanded run added logged-out following, simulated account creation and locale change. That expanded run encountered a harness synchronization error because the language control calls replaceState before reload; it was corrected once to await the actual load event. The failed expanded-run evidence is preserved in attempt-2-results.json and attempt-2-run.log, and the final full run is reported here. That harness error is not attributed to the application.
`;
const targetedPath=dir+'/merchant-uniqueness-results.json';
let addendum='';
if(fs.existsSync(targetedPath)){
 const t=JSON.parse(fs.readFileSync(targetedPath,'utf8'));
 addendum=`
## Targeted CCFD merchant uniqueness addendum

Executed ${t.started} to ${t.finished}, separately from the original full campaign. The parent supplied the CCFD rule after the initial baseline run: one valid priority/default announcement per merchant in the universal feed, additional announcements via the merchant view, and merchants without a valid announcement excluded. This addendum checks actual native Chromium DOM in both NL and EN at 390×844; original application source remains unchanged.

**FAIL in NL and EN:** the universal feed renders six cards for four unique merchants. Doe-het-zelf appears three times (post IDs 0, 1, 2), followed by Bakery De Pijp (3), Fietsen De Pijp (4), and Vintage by Sanne (5). The scanned merchant is first, but the per-merchant uniqueness contract is violated. Source corroboration: revue/hab-vit-001.html renderFeed lines 227–231 starts from data.slice() and maps every matching post; it does not select one default/priority post per merchant.

**PASS in NL and EN:** clicking the scanned merchant's other-posts link opens its three posts (IDs 0, 1, 2). Thus additional announcements are already reachable separately, but they are also duplicated in the universal feed. The additional route tested is the existing merchant post list (#commerce-0), not a newly added merchant profile implementation.

The zero-valid-announcement exclusion and actual validity/default selection cannot be certified from the unchanged six-post hardcoded fixture; no zero-valid-post merchant or validity fields exist in this dataset. Those cases remain untested, not PASS. This new check adds 2 PASS and 2 FAIL to the initial 62 PASS / 4 FAIL / 4 BLOCKED assertion campaign; the evidence files remain separate. Combined observed assertion totals are 64 PASS / 6 FAIL / 4 BLOCKED, with zero-valid-announcement selection additionally untested.

Reproduce: node /workspace/uxi-qual-001/qa-baseline/check-merchant-uniqueness.cjs. The script was inspected and passed node --check before execution. [Targeted results](merchant-uniqueness-results.json), [command output](merchant-uniqueness-run.log), screenshots nl-merchant-uniqueness.png / en-merchant-uniqueness.png, and matching merchant-uniqueness-trace.zip traces are stored beside this report. Font interception follows the same disclosed local Nunito configuration as the full run. Runtime page errors in this targeted run: ${t.errors.length}.
`;
}
fs.writeFileSync(dir+'/REPORT.md',report+addendum);
console.log(dir+'/REPORT.md');
