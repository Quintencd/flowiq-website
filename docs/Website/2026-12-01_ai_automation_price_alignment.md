# AI Automation Suite R590/month — 1 December 2026

## Current status — complete, 2 December 2026

The website pricing source was published as `ec7e447556f133e145e73b407583a587fc1c1a63`. The 2 December release readback verified both `www.flowiq.info/pricing-data.json` and `app.flowiq.info/pricing-data.json` at R590/month and R6,372/year for paid AI add-ons. USD49/month, USD529/year, 150 credits and Enterprise inclusion remain unchanged.

The app/Billing owner completed the guarded price SQL and three-function rollout, followed by the separate owner's capacity and four-function override release. Exact Required CI `46720545925` on `cd8794e82` passed, including the full harness and production build. Pricing is live; no customer subscription/payment was created and this owner did not deploy through Netlify.

The complete closure, recovery/source pins and evidence are retained in the main app repository at `docs/Billing/2026-12-01_ai_automation_price_alignment.md` and its `backend/live-20261202/aligned-acceptance.original.json` evidence. Final verification observations and broader Enterprise/self-service and retained-resource limits are recorded there; they are not claims that every Enterprise checkout path was qualified. App acceptance commit `124aa9b15` and later documentation updates are local records, distinct from the already-published pricing source and deployed backend.

Quinten requested final documentation and archival of the existing pricing chat. No selected marketing/pricing runtime work remains. This is a documentation-only local update; publication remains separately controlled. The initial local handoff below is preserved as history and its pending-release wording is superseded by this closure.

## Initial local handoff — 1 December (historical)

Quinten requested R590/month across marketing, app and subscription add-ons. This existing website repository remains on main; startup revision `64ae961ad8e736e9b41b66705abfa5b13a169a65`. Applicable app-root AGENTS and operating policy, website README, 20 November calculator record and Billing price history were inspected. No Netlify deployment or GitHub push is authorized here.

The canonical generator `../tools/generate-public-pricing-data.mjs` produced the website `pricing-data.json` from the app catalogue. Only the AI ZAR amounts and generation timestamp changed: R590/month and R6,372/year. USD49/month and USD529/year, 150 capture credits, Enterprise inclusion and all other module prices remain unchanged. Existing pricing cards and calculator read the same feed; no duplicate hardcoded UI price was added.

Actual local Chrome review at1440×1000 and393×852 verified the module card and calculator selection at R590/month. Starter Lite plus AI totals R889/month; annual billing totals R9,601, including R6,372 for AI. All93 selected app Node checks and20Deno checks passed, with3existing opt-in callback/native skips explicitly unqualified. Configured lint/types and affected frozen-lock entrypoints passed. Pricing selection and annual controls worked; screenshots were visually reviewed. The first parent-root preview failed the absolute-root catalogue URL; serving this website root resolved it without changing the product. Existing analytics rejects localhost with HTTP400, separate from pricing acceptance.

The owning app record `docs/Billing/2026-12-01_ai_automation_price_alignment.md` retains the single acceptance plan, exact source/graph limits, screenshots, recovery definitions and local evidence. Browser and both local servers closed; no native fixture or live/provider/customer mutation occurred.

Quinten owns website GitHub push/publication. This pricing owner retains SQL native qualification, exact Required CI, action-time isolated guard/history and deployed-graph price-only overlays/readback. The app's existing founder-override changes are foreign scope, excluded from backend rollout. Publish in coordination with those qualified pricing stages so displayed and billed amounts agree; local source does not mean the price is live. Recovery is the prior generated catalogue through the normal protected publication route.
