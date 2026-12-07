# Signup backend compatibility — 7 December 2026

Owner: this issue MAIN. Authority: Quinten's screenshot and “fix this issue”, 7 December 2026. Website: `Quintencd/flowiq-website`, local main `e31286798bd712f99acb7acf9673c240f721f822`. Read the ancestor app AGENTS.md and applicable operating policy, website README, signup history and currency tests, and the app's `docs/Settings/2026-10-24_creation_time_base_currency.md`. App main is dirty and excluded from this fix.

## Cause and bounded solution

Website commit `b14333bcefff2f5d08d0a05d0ff34ad1e8194914` published the creation-time currency UI/protocol before its backend dependency. The live signup page requires `X-FlowIQ-Currency-Setup: creation-v1`; a fresh production OPTIONS request returned 200 without it. Fresh read-only Supabase source retrieval shows public-signup ACTIVE v329, JWT verification disabled, without the currency protocol, currency input handling or currency success field. The error occurs before POST. Reloading cannot fix this version mismatch.

Restore only the website signup changes introduced by that commit to the previously compatible signup contract. Remove the unsupported currency choice, associated validation/payload and response-field requirement together with the protocol probe. This avoids silently ignoring a customer's chosen currency or rejecting success after an account has already been created. Preserve all other validation, legal consent, Turnstile, accountant/organization routing, attribution, errors and success behavior. No backend, financial calculation, auth/tenant boundary, entitlement or trial change is selected. The held currency feature and its historical evidence remain in the app owner's record; this issue does not release it.

The exact prior implementation is suitable infrastructure; no new helper or large-file refactor is necessary for reverting this small, isolated compatibility change. Recovery: restore this website commit's parent signup page if necessary; that restores the known blocking gate, so coordinate website publication accordingly. No data restoration or DB/Edge release is needed.

## Acceptance plan

- [x] Restored the exact compatible signup page; byte equality to `b14333b^:signup/index.html` confirmed and full selected diff reviewed. Only the 34 prematurely published feature lines are removed.
- [x] Actual request/response block tests cover direct POST for organization/accountant, legal/Turnstile payload preservation, legacy success without currency, server rejection and malformed response. The historical currency tests remain in Git; current tests now describe the restored production contract, not the held feature.
- [x] `node --test tests/*.test.mjs`: 24 passed, zero failed/skipped. Inline classic JavaScript parsing is included. `git diff --check` passed before the final documentation update. These checks completed before Quinten's instruction to stop testing.
- [ ] Quinten explicitly directed “dont yest just get it fixed i will tes it” during the browser check. No additional tests are selected. The task browser and local server were closed. An already-issued synthetic browser run finished before cleanup; its complete outcome was not accepted/reviewed, so no desktop/mobile acceptance is claimed. Requests were intercepted; no live account or notification was created. Customer testing belongs to Quinten.
- [ ] Commit only this issue's reviewed website source/tests/docs to local main; verify resulting selection. Quinten owns GitHub push and website publication. Hosted CI and production page readback follow that publication; a real customer signup remains separate from synthetic acceptance.

The app-wide local CI preflight reports unrelated runtime, dirty-app, sibling-pin and fixture preparation mismatches. It is not a pass and is not needed to execute this standalone static website's focused Node tests. No app suite, fixture allocation or backend action is selected.

## Production evidence and remaining stage

At 08:33 UTC the served signup document still contained the exact blocking protocol check. Its SHA256 was `b3cd04c155ad0ab0ed93b83e3c3fc20e5531a9da98d4103197a1f711c237bd69`; local preimage was `da109e1f7682d97b7992c9373e5794bb45b0c087f5003e1ad67a1a6f6067342c`. They differ because served links are rewritten to clean paths; they are not claimed byte-identical. Fresh backend retrieval found ACTIVE v329 without any currency input/marker/readback implementation. OPTIONS independently confirmed the absent marker. Generic CORS guidance was consulted at `https://supabase.com/docs/guides/functions/cors`; the measured mismatch, not documentation alone, establishes this incident's cause.

No DB/Edge deployment is necessary or selected. The fix remains local until Quinten pushes/publishes the website. Owner of that remaining action and customer testing: Quinten. Resume condition for permitted public-page readback: confirmed website publication. No live signup success is claimed.
