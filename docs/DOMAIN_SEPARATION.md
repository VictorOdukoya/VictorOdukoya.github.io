# Domain responsibilities and launch verification (22 December 2026)

- `victorodukoya.com`: independent business website, portfolio and general legal notice/privacy/contact; its Pair Journey portfolio entry links to the product. No app-account, app-terms, app-deck or app-ad-publisher endpoint is maintained there.
- `pairjourney.com`: full DE/EN/FR product site, privacy, terms, support, contact, account deletion, shared decks, app association and advertising publisher files. The app ID and legal provider name are not domain links and must not be changed.
- Pre-launch migration: we intentionally remove outdated corporate app routes instead of keeping legacy redirects. Before deploying corporate changes, deploy and test the new product routes and confirm all external configurations point to them. Historical QA reports are historical records, not current configuration.

## Account deletion

The product build requires the existing **production browser** `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` (never a service-role key) to enable the self-service Google verification UI. Without these, only the explicit email request is available. The same existing authenticated `delete-account` edge function performs deletion; requests are scoped by the signed-in user and must return `success: true` before displaying confirmation. All sign-in methods retain the email alternative. The web session uses browser session storage for the verification process.

Before deploying, add these exact OAuth redirect URLs to Supabase Production (do not change existing native redirects or the Site URL as part of this migration):

- `https://pairjourney.com/de/delete-account/`
- `https://pairjourney.com/en/delete-account/`
- `https://pairjourney.com/fr/delete-account/`

On 22 December the three URLs were absent from the production redirect allowlist. The old corporate deletion URL was also absent. The native app callbacks were present. Google OAuth uses the same Supabase production callback, not a new Google client. Test sign-in/return and cancel/sign-out on all routes with an approved test account; no real user deletion during validation. An actual account deletion test requires a clearly disposable account and explicit authorization.

## Product configuration

Check App Store Connect and Google Play: localized support, privacy, marketing/developer website, terms and deletion URLs; Google OAuth branding domain/home/privacy; AdMob developer website and the publisher file. Current product URLs are `/en/`, `/en/support/`, `/en/privacy/`, `/en/terms/`, `/en/delete-account/` plus matching DE/FR routes. The ongoing release session owns Store metadata and app-source changes. Do not submit to Stores or deploy the app automatically.

## Deployment order

1. Configure and locally verify production-designated public Supabase config and contact form environment (see `CONTACT_FORM.md`).
2. Build both sites and verify `npm run lint`, `npm test`, `npm run build`, `npm run check:site`, `npm run build:product`, `npm run check:product`.
3. Deploy the independent product site first, validate product links, real form delivery, authorization callback without deleting a real account and store configuration. Verify `.well-known/` and `app-ads.txt`.
4. Only then deploy business-site changes; old corporate-specific app routes must return not found, not a stale function or redirect. Verify both domains after deployment. No public Store submission without Victor's explicit approval.
