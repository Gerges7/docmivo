# DocMivo V20 commercial roadmap — account foundation

Approved direction: keep basic tools usable without login; Guest and Free remain free; introduce Pro as a planned paid tier with monthly and yearly plans. Starting price proposal: USD 4.99 monthly or USD 39.99 annually. No payment is collected and no feature is paywalled in this release. Prices are provisional and need cost, fee and tax validation before billing activation.

## Implemented foundation

- Worker-rendered /account and /pricing pages in AR/EN/FR/ES with optional links from the homepage. Private/noindex, no ad injection.
- Google authorization-code flow (openid email only), PKCE S256 and state, verified email from Google userinfo, account identity keyed by provider sub rather than email, no access/refresh token persistence.
- Host-only Secure HttpOnly SameSite=Lax cookie, hashed opaque session, seven-day expiry, at most five sessions per account, logout and account deletion, same-origin POST checks.
- Private SQLite Durable Object binding in both Wrangler configurations. Initial single-object design is suitable only for a controlled small beta; assess storage, rate limits and sharding before broad availability.
- Server-side plan catalogue; all signed-in accounts remain Free. Pro billing and paid entitlements are not active. No document storage, no changes to existing anonymous tools, no billing activation or new paid services.

## Activation gates

1. Pass Quality Gate, Browser Journeys and SQLite/OAuth mock regression tests. Perform staging verification on the actual Worker Durable Object runtime and a controlled Google test account.
2. Create a Google OAuth web application for DocMivo and configure the authorized redirect URI https://getdocmivo.com/api/account/callback. Store GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in Cloudflare Worker bindings (do not commit credentials). Ensure account storage migration deploys; enable ACCOUNTS_ENABLED only after a real callback and session test, privacy notice, abuse controls, and operational review. No credentials are supplied by this change. Google sign-in is canonical-origin only. Preview pages remain read-only.
3. Complete workspace sync, email-based passwordless sign-in with a verified delivery provider, account recovery and privacy/retention reviews.
4. Implement Paddle sandbox checkout, server-issued customer/account mapping, verified webhook signatures and idempotent subscription state updates. Handle cancellations, refunds, expired subscriptions, invoices, tax and account deletion. Verify pricing and merchant eligibility; no live checkout until explicitly tested. Local Egyptian payment integration is a later provider decision.
5. Add atomic, server-enforced usage quotas before charging for server-backed tools; reserve cost before work, settle/refund on failure. Do not pretend client-side PDF processing can be securely metered by a client-side switch.
6. Finish paid features, ad suppression only for verified Pro users, admin authorization/metrics, operational security and final production tests. Existing Office converter remains paused until its independent production gates pass.

No production checkout, email provider, Google credential, payment account, or additional infrastructure was provisioned.

## Opt-in account workspace sync

Added a per-account cloud copy of at most twelve favorite tool identifiers, language and theme. Users explicitly load, save, restore or clear it. No recent tool history, filenames, content or documents are transferred. Writes require a live authenticated session and same-origin POST; strict schemas and 4 KiB body limit reject extra fields; atomic revision checks reject stale writes rather than silently overwriting a newer cloud copy. Account deletion removes the workspace; clearing it retains an empty revision marker to reject stale writes. Logout does not clear browser-local settings; users on shared browsers should clear local preferences separately. Browser restoration is explicit and does not enable future automatic synchronization. The initial single Durable Object and OAuth deployment gates still apply. New CI tests cover account isolation, revision conflicts, session checks, size bounds and deletion; real authenticated cross-device tests and production activation remain pending. No billing or paid plan is activated.
