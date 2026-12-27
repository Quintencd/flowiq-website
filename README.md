# FlowIQ marketing site (flowiq.info) — canonical source

- [27 December · Marketing content refresh and checks](docs/Website/2026-12-27_content_refresh.md)

- **WhatsApp paid module — source updated 21 December:** pricing cards and the overview describe SalesIQ, InvoiceIQ/PurchaseIQ, ImportIQ, JobIQ and AccountingIQ, plus team numbers, guided Settings setup, saved history and access/handovers. All seven feature points are visible. R250/month (USD19) and separate Meta charges are unchanged. This is prepared release source; final catalogue presentation, complete-batch checks, guarded backend rollout and Quinten publication remain pending. Customer Desk stays held. The owning app plan is `docs/Settings/2026-08-08_whatsapp_business_messaging_embedded_signup_ui.md` in the FlowIQ app repository.

- **Asset Management — prepared 11 December:** [R590 paid module and client presentation](docs/Website/2026-12-11_asset_management.md). Pricing, estimator, module directory/detail page and mobile checks complete locally; matching app/backend release and Quinten publication remain required.

**This folder is the live marketing site for www.flowiq.info.**

- **Signup currency follow-up — 7 December:** [Prepared currency fix and compatibility recovery](docs/Website/2026-12-07_signup_currency_settings.md). The new currency form was published before its backend; restore the compatible form until backend CI/deployment/readback passes. The prepared feature is retained in Git history.

- **Signup compatibility — 7 December:** [Restore the deployed signup contract](docs/Website/2026-12-07_signup_backend_compatibility.md). Removes the prematurely published currency requirement that blocks account creation. Local source fix; Quinten owns publication and customer testing.

- **AI Automation price — live:** [R590/month rollout closure](docs/Website/2026-12-01_ai_automation_price_alignment.md). Published website/app feeds and deployed billing use R590/month (R6,372 annual) for new paid AI add-ons; final evidence and exact limits are recorded.

- **PayFast Collections — R350/month:** [Module page, pricing and calculator handoff](docs/Website/2026-12-11_payfast_collections.md). Uses each organisation’s own merchant account; sandbox onboarding and launch gates remain separate.

## Workspace and Deploy Workflow

- Local folder: `/Users/quintenmac/dev/FreightIQ/flowiq_website`
- GitHub repo: `https://github.com/Quintencd/flowiq-website.git` (verified from this checkout's remote)
- Netlify site: `flowiq-website` (`https://www.flowiq.info`)
- Netlify site id: `e6a1f747-13f1-4856-83c1-b69104047578`

Commands:
- `npm run dev` (local static preview on `http://127.0.0.1:3333`)
- `npm run deploy:preview` (Netlify draft deploy)
- `npm run deploy:prod` (publish to production)

This folder is intentionally separate from app code changes so marketing releases can be pushed independently.

Current working agreement: Quinten performs GitHub pushes and website publication. Agents prepare validated local changes; they do not run the deployment commands above.

- **Subscription calculator:** [20 November pricing page handoff](docs/Website/2026-11-20_subscription_calculator.md). Desktop and mobile estimates use the public pricing catalogue and regional price books.

- **Shopify existing-customer connector:** [15 October disclosure handoff](docs/Website/2026-10-15_shopify_existing_customer_disclosure_handoff.md). Local-only Terms/Support alignment, five source checks pass; mobile visual verification, matched connector release, owner review and publication remain separate gates. Historical billing arrangements are preserved.

- **BrandIQ Google OAuth:** [11 October optional conversion disclosure handoff](docs/Website/2026-10-11_brandiq_google_conversion_disclosure.md). Local-only Google Data Manager payload/consent explanation; owner review and website publication remain separate gates.

- **Personal Google Calendar:** [1 December data disclosure](docs/Website/2026-12-01_google_calendar_disclosure.md). Describes the separate per-user OAuth connection, calendar list and FlowIQ reminder access, private storage and disconnect cleanup. Public readback and Google verification follow Quinten's website publication.

- **Microsoft publisher-domain setup:** [8 October verification-file handoff](docs/Website/2026-10-08_microsoft_publisher_domain_handoff.md). 24 October successor adds the approved FlowIQ work email app ID while preserving both prior IDs; exact-path routing is unchanged. Public publication and Microsoft verification remain pending.

- **Edit here** for homepage, pricing, solutions, use-cases, tools, compare, glossary, signup, login, book-demo, modules, and all SEO pages.
- **Styles:** `assets/css/styles.css` + inline fallback in each HTML file (see `docs/website-styling-setup.md`).
- **Deploy:** Netlify with base directory = `flowiq_website`, publish = `.` (see `netlify.toml` in this folder).

Do **not** use the other folder `website/` for flowiq.info updates — that is a different, minimal site (3 pages, dark theme). See `docs/website-folder-structure.md` for the full map.

- **SEO source of truth:** keep the root `sitemap.xml`, `sitemap-index.xml`, and `robots.txt` in sync with the matching files under `public/`. Netlify publishes from the folder root (`publish = "."`), so the root files are the live files served at `https://www.flowiq.info/sitemap.xml`, `https://www.flowiq.info/sitemap-index.xml`, and `https://www.flowiq.info/robots.txt`.

## Analytics tracking notes

- Public-site event capture lives in:
  - `assets/website-analytics.js`
  - `assets/growth-analytics.js`
- Founder Console website reporting now depends on this stream being clean and production-aware.
- Tracking hardening notes:
  - `docs/WEBSITE_ANALYTICS_TRACKING_HARDENING_2026-03-23.md`

## FlowIQ Repo Ownership Quick Map

- Website repo: this folder, `/Users/quintenmac/dev/FreightIQ/flowiq_website`
- App repo: `/Users/quintenmac/dev/FreightIQ`
- Founder console repo: `/Users/quintenmac/dev/FreightIQ/flowiq-admin-console`

Edit public-site pages and website analytics here. Do not place marketing-site HTML or website-only docs in the app repo.
