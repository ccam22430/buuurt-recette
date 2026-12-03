# UXI-QUAL-001 — isolated comparative study

This delivery contains actual independent-context UXI/STRATOS analyses, their later confrontation, local interactive prototypes, and browser execution evidence. **It is not approval for production or permanent agent activation.** Start with `SYNTHESIS.md`, `CAPABILITIES.md`, and `SKILLS-REVIEW.md`. The reference184/184 result is accepted without rerun. R2 affected-test results are in `qa-carousel-r2/`; the historical R1 proofs are retained.

## Run the interactive lab

Use the existing Node runtime, extract the package, then run:

```sh
node bench/server.mjs
```

Open the loopback URL printed by the command. It serves the HAB lab at `/prototype/index.html` and the COM comparison at `/prototype/com.html`. It binds only to 127.0.0.1 and does not publish a site. `PORT` can select an existing permitted local port. Stop with Ctrl+C. The prototype's own `serve.mjs` serves HAB standalone; use the combined server for COM because it also needs the unchanged `source` reference.

HAB uses copied local fixture assets and the exact existing logo, not a generated logo. COM embeds the original reference application. Manual COM use requires the original public Leaflet/font dependencies to be reachable; the automated comparison instead supplies the exact local Leaflet distribution and bundled font through browser routing. There is no paid API or publication operation. No real authentication, game participation, payment or loyalty point is performed; those screens are clearly labeled demonstrations.

## Reproduce browser evidence

Requirements recorded in reports: Node24.22.1, Chromium156.0.8078.79, Playwright1.62.0; Leaflet1.9.4 for COM. Install only the locked benchmark dependencies if not already present:

```sh
cd bench
npm ci --ignore-scripts --no-audit --no-fund
cd ..
```

Each QA directory contains its actual executable script, stdout/JSONL, screenshots, traces, and version-linked results. Preserve original evidence. The portable `bench/replay-qa.cjs prototype NEW_DIRECTORY` adapter replaces only local path literals for the historical study runner; do not invoke its baseline option without a documented technical need. The R2-specific runner is separately retained, with its exact executed workspace paths. No baseline replay is needed to restore or view this study. `bench/com-compare.mjs` uses the benchmark dependencies and writes under `evidence/com-comparison`; copy the extracted delivery first or choose a separate output before replay.

The checksum verifier validates packaged bytes, not human usability or production readiness. Smartphone tests are Chromium **emulation** at390×844, DPR1. Physical phones, actual end users, conversion metrics, production account/payment/QR/fidelity integrations and a full accessibility certification were not tested.

## Structure

- `inputs/`: official source snapshots, exact documentary Skills/license snapshots and mission brief.
- `source/`: unchanged Git reference branch and commit, including the prior corrective commit.
- `agents/uxi`, `agents/stratos`: original independent reports, confrontation, versioned post-implementation evidence.
- `qa-baseline/`: independent baseline QA and separate merchant-uniqueness check; known failures retained.
- `prototype/`: 4 popup ×5 feed hypotheses and three COM visual alternatives; local fixtures only.
- `qa-prototype/`: separate actual browser qualification of the candidate.
- `evidence/`: hashes, execution seals and COM comparison logs/captures/traces.
- `bench/`: combined read-only static server and COM test.

Only a mission report/comment is written to issue #67. No source changes are pushed, no production deployment/workflow or merge is performed. Final CIO adoption and applicable independent VERITAS review remain separate gates.

Portable targeted R2 replay (fresh output required): `node qa-carousel-r2/replay-portable.mjs --output=/tmp/uxi-r2-new-run`. It adapts only path/output handling and retains the original QA assertions; `run.mjs` remains the exact original executed runner.
