# Interruption-safe handoff — cause, current repair and systematic proposal

## Observed cause

The original `/workspace/uxi-qual-001` work existed on one Cloud computer. Its `source` checkout had a local branch but no study commit/push; prototypes, independent reports and proof files were siblings outside that Git tree. The issue contained a progress report promising later links, not a published work reference or artifact index. Another environment has its own filesystem and cannot infer or read those local siblings. A branch name does not synchronize untracked/local files.

After interruption, the initial filesystem was still present, but `list_agents` exposed only the root: the earlier child execution contexts were no longer live. Their persisted reports were recovered, not re-simulated. The precise quota/cancellation backend event is not exposed here; quota interruption is the CIO-provided context, not a claimed diagnosis from inaccessible platform logs.

This was a handoff defect: remote preservation was deferred until the end of the mission. The current repair creates and verifies the remote checkpoint before doing more work, publishes a scoped study directory on an isolated branch, restores it independently and records a durable index in issue67.

## Mandatory checkpoint boundaries proposed for future missions

1. **At admission:** persist `HANDOFF.json` with mission/authority, source SHA, branch, project boundaries, current state, next action, test commands, blockers and role capabilities. No secret values.
2. **Before delegation:** publish the same versioned input brief and source reference. Each worker returns an actual task/run identity and writes bounded results to files, not only conversation messages.
3. **After each useful unit:** commit/push authorized code/docs to the isolated branch; package binary proof increments, compute hashes, upload them to private Drive, read back provider size/SHA/permissions, then atomically update the handoff index with remote URLs and verified status. Do not wait for final polish or human approval of a proposal before preserving its existence.
4. **Before a long test or known quota boundary:** save source state, exact command, last completed case and pending actions. Preserve logs incrementally as JSONL and flush each result. A partially completed campaign must say PARTIAL/NOTTESTED, never PASS.
5. **Before switching environments:** a second execution clones the exact branch/SHA, retrieves the authorized proof manifest, validates hashes and performs a small restoration/readiness check. It acknowledges the handoff version before the producer context is abandoned. Reuse valid version-bound test results; do not restart a qualified suite without a documented code change or technical concern.
6. **After interruption:** read the remote index first, reconcile branch HEAD and artifacts, distinguish complete/incomplete steps, resume the next safe operation idempotently and preserve the failed attempt. Never recreate an independent agent's result from a role label.

## Small existing-tool mechanism

Use the existing GitHub repository, private Drive folder and issue as the durable coordination surface. Keep compact source/reports in Git and large traces in numbered byte-preserving archive parts below96MiB. `restore_checkpoint.py` verifies each part and the assembled ZIP, then extracts only to a new directory. A manifest records byte count, SHA256, source commit, producer, test scope and actual provider IDs. A tiny portable checkpoint helper can perform local hashing/partitioning and refuse a handoff marked complete if a required remote acknowledgement is absent. It must not grant itself push/upload permissions outside an authorized mission.

No new paid store, provider, scheduled automation, server, hosted workflow or permanent multi-agent platform is needed. This delivery implements the current mission's snapshot/partition/restore/index procedure; a universal automatic orchestration barrier is **proposed, not claimed implemented**.

## Quota limits and honest guarantees

There is no exposed, trusted pre-quota termination hook or cross-environment shared filesystem guarantee in the tools used. A process may stop between two checkpoints. Therefore the defensible guarantee is: all work up to the **last remotely verified checkpoint** is recoverable; later unacknowledged progress may be lost. Reduce that window with task-sized checkpoints and an explicit rule to stop further delegations when preservation is unverified. Do not claim zero possible loss or automatic recovery before testing those controls.

Private Drive permissions are preserved. Public repository branches are not privacy boundaries: do not copy private source documents, secrets, raw user information or unrelated project data into them. Branch/Pages/workflow configuration is checked before pushing, and no deployment is implied by a checkpoint.
