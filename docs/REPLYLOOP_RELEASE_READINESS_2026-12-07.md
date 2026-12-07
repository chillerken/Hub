# ReplyLoop — release readiness audit

**Audit date:** 2026-12-07  
**Scope:** Read-only audit of the existing production deployment, repository branch, Supabase schema/operations, and ReplyLoop billing implementation.  
**Safety:** No production code, database records, secrets, customer data, billing settings, or deployments were changed.

## Executive decision

**Release status: BLOCKED — do not onboard paying customers yet.**

The product has a substantial implementation already, but several release-critical checks fail or remain unverified. In particular, the deployed public host returned HTTP 503 during the audit, production is configured on Render's free plan, the customer-facing pricing sources disagree, and the ReplyLoop checkout constants point to Stripe test-mode payment links by default.

## Verified facts

- Repository: `chillerken/Hub`
- Production branch: `ai-business-production`
- Render service: `ai-business-automation-production-gj`
- Render service URL: `https://ai-business-automation-production-gj.onrender.com`
- Render region: Frankfurt
- Render plan/buildPlan: `free`
- Render auto-deploy: enabled on commit
- Render's current live deployment reports commit `e89ef105b4f3c394d1f8b1d489985a33bfeb1501`, created 2026-10-02.
- The production branch's CI run for that deployed commit completed successfully.
- Supabase project status: `ACTIVE_HEALTHY`.
- Supabase scheduled jobs inspected in the audit had recent successful runs on 2026-12-07.
- Relevant customer-facing and backend source files exist, including `src/replyloop-ops.js`, `src/lead-recovery.js`, `src/replyloop-upgrades.js`, `src/core/db.js`, and `src/core/routes.js`.
- Supabase `lp_plans` currently contains three active rows:
  - Starter: 9,900 cents/month and 99,000 cents/year (€99 / €990)
  - Growth: 19,900 cents/month and 199,000 cents/year (€199 / €1,990)
  - Pro: 34,900 cents/month and 349,000 cents/year (€349 / €3,490)
- The ReplyLoop application code independently defines Starter at €79 / €790 and Growth at €149 / €1,490. Its checkout constants default to Stripe URLs containing the `test_` path.
- Supabase `lp_accounts`, `lp_leads`, and `client_subscriptions` each had zero rows at audit time. This does not prove that the older ReplyLoop implementation has no customers; it means those newer tables were empty.
- Eight rows existed in `stripe_events`, with the latest observed event dated 2026-09-16. The inspected event types were account updates and one payment-intent success; this is not evidence of a complete recurring-subscription lifecycle.
- The Render public host returned HTTP 503 for the ReplyLoop landing page, pricing page, signup page, and login page during the read-only fetch check.
- Render log retrieval returned no log rows for the queried interval, so the cause of the 503 could not be established from available logs.

## Release blockers

### P0 — Public service availability
The deployed public host returned HTTP 503. Diagnose service availability, startup, health and routing before any marketing or onboarding. Do not treat Render's service metadata showing "not suspended" as proof that the app is serving traffic.

### P0 — Pricing source of truth
The database plans and application constants disagree:
- Database: €99 / €199 / €349 monthly
- ReplyLoop code: €79 / €149 for Starter / Growth

Choose one approved commercial price list, then align the pricing page, signup selection, Stripe price/payment links, database plan limits, invoices and terms. Do not silently overwrite either source.

### P0 — Live billing verification
The default checkout constants point to Stripe test-mode links. Confirm the correct Stripe account, create/verify live recurring prices and checkout URLs, and configure the ReplyLoop webhook endpoint and signing secret. Verify checkout completion, subscription activation, invoice paid, payment failed, subscription updated and subscription deleted events, including idempotent retries. Do not switch billing to live until an end-to-end live-mode approval test has been completed.

### P1 — Customer self-service
The source contains a note that Stripe self-service will be activated with live billing, and the separate upgrade module contains Customer Portal logic. Confirm the production route, Stripe customer mapping, return URL, cancellation and payment-method update flows. A static portal URL must not be used as a substitute for an authenticated per-customer portal session.

### P1 — Deployment reliability
The production service is on Render's free plan. Decide on a paid always-on plan and acceptable uptime/backup/alerting targets before taking subscription revenue. No plan change was made during this audit.

### P1 — End-to-end customer journey
Run a full staging journey using a separate test account:
1. Register a new business.
2. Verify account and password recovery.
3. Complete onboarding and generate its signed website form.
4. Submit a test lead from a separate browser.
5. Verify the lead is isolated to the correct account.
6. Verify confirmation email and follow-up scheduling.
7. Mark a lead won/lost and confirm the automation stops appropriately.
8. Verify usage limits, opt-out, deletion/export and support flow.
9. Verify the customer billing portal and webhook-driven subscription lifecycle.

### P1 — Security and privacy
Complete a focused review of tenant isolation, public form abuse/rate limits, CSRF/origin handling, signed public keys, password recovery, webhook replay handling, data retention, export/deletion and privacy/terms copy. The presence of RLS policies is not sufficient proof that all application paths enforce tenant isolation.

## Release acceptance criteria

A release can be marked READY only when all of the following are evidenced:
- Landing, pricing, signup, login and dashboard return expected responses without 5xx.
- A clean install/build and all automated tests pass on the release commit.
- The approved price list is consistent across app, database, checkout and legal copy.
- Stripe live-mode subscription lifecycle is verified with the correct account.
- At least two isolated test tenants pass cross-account access tests.
- Website lead submission, confirmation, follow-up, opt-out and account deletion/export are verified.
- Hosting, backups, alerts and rollback procedure are approved.
- A final independent integration QA report returns PASS.

## Decisions requiring owner approval

1. Confirm the commercial price list: €79/€149 or €99/€199 (and whether Pro at €349 is to be sold).
2. Confirm which Stripe account should own ReplyLoop subscriptions. The connected Stripe account surfaced during this audit is named **Luxdesign** and is in live mode; no Stripe writes or billing changes were made.
3. Approve the recurring hosting cost before upgrading Render from the free plan.

## Work performed

- Created a dedicated Git branch: `release/replyloop-readiness`.
- Added this evidence-based readiness report.
- No production code, secrets, customer records, Stripe configuration or deployment was changed.
