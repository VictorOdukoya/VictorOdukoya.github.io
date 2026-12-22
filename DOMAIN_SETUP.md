# Website hosting and release status

Last reviewed: 29 November 2026

## Current hosting

- Public site: `https://victorodukoya.com/`
- Cloudflare Pages project: `victorodukoya-website`
- Production branch: `codex/website-production`
- Build output directory: `dist`
- Node version: 24
- Build command: `npm run lint && npm test && npm run build && npm run check:site`
- Configured hostnames: `victorodukoya.com`, `www.victorodukoya.com`, and the Cloudflare Pages hostname

Cloudflare Pages builds and publishes commits from the production branch. The domain uses Cloudflare DNS; STRATO continues to provide domain registration and mailboxes. Website content is public.

## Current website scope

The site publishes the developer home page, portfolio and general business contact, privacy information and legal notice. The app portfolio entry links to the independent product website. The app is pre-release. Store availability and purchase details must be updated when the app is approved for release.

The portfolio links to the current product site. Product-specific legal, account, support and sharing routes belong exclusively to pairjourney.com; verify the external settings before deploying the business site.

## Release procedure

1. Make the content or code change on a clean release branch.
2. Run the Cloudflare build command above, or push the release branch and inspect the Cloudflare build result.
3. Confirm the deployment corresponds to the intended commit.
4. Open the home page and changed routes on the public domain; check navigation, links, and HTTPS.

## Outstanding launch work

- Finalize and review the app privacy notice against the shipped SDKs, AI provider, ads, authentication, analytics, purchases, and retention behavior.
- Replace pre-release wording and store availability after both store listings are ready.
- Complete the app-store release checklist and device acceptance for the exact uploaded builds.

This document records the website hosting configuration. It is not a legal review or confirmation that the app is ready for store release.

## Pair Journey product website

The independent Cloudflare Pages project `pair-journey` serves the product website in German, English and French, product help, the localized public account deletion service, app privacy and terms documents, and complete deck invitations. The target hostname is `pairjourney.com`. The [Pages project address](https://pair-journey.pages.dev/) is usable during provisioning. The portfolio and general business contact, company website privacy and imprint live on the developer domain; the verified app deletion transaction lives on the product domain.

Both sites are built with Astro from this repository. The product has its own routes, layout, theme and public directory at `sites/pair-journey/`. Existing legal bodies are shared under `src/components/pair-journey/legal/`. The invitation client and advertising publisher record are maintained in the product public directory. Each release has one owner for every legal document and one backend for deck shares.

1. Run `npm ci`, `npm run lint`, `npm test`, `npm run build` and `npm run check:site` for the corporate host.
2. Run `npm run build:product` and `npm run check:product`. Upload the contents of `dist-pair-journey/` to the existing `pair-journey` project's production deployment, including hidden `.well-known/`, `_headers` and `_redirects`. This project uses **Direct Upload**. Git pushes trigger the separate company site's deployment.
3. Verify the public product host in light and dark mode, all three languages, a real invitation, HTTPS association files, help, legal language links and the account-deletion flow. The company-to-product links share `src/data/pair-journey.ts`; promote its origin to the branded host after live acceptance.

The [desktop comparison](docs/qa/pair-journey/product-themes.jpg) shows the deployed product landing page with each system appearance. The November 2026 acceptance visited both themes at widths of 320, 390 and 1440 CSS pixels. Both a real invitation and its decoded QR address led to the same five-pair deck on the Duo simulator via Safari.

Product pages use /de/, /en/ and /fr/, each with home, support, privacy, terms and delete-account routes. The language menu links to the equivalent document. The unprefixed /deck/ endpoint keeps the full invitation fragment when changing language. See [domain responsibilities and rollout](docs/DOMAIN_SEPARATION.md) for the clean pre-launch separation.
