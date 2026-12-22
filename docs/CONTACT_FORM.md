# Contact forms — production setup

Both websites expose a separate same-origin contact form: `/contact/` on the business site and `/{de,en,fr}/contact/` on the product site. The e-mail links remain visible without JavaScript and when the form's security services are not configured. Messages are not sent from the browser directly; `/api/contact` uses a Pages Worker to validate Turnstile and forward through Resend. The UI confirms Resend acceptance, not independent proof of final delivery.

## Configure each Cloudflare Pages project (free services where available)

Start only after approval for production changes. No credentials in Git, build environment logs, query strings, or client source. Use encrypted **runtime** bindings in both projects (`victorodukoya-website` and `pair-journey`):

| Runtime binding | Value |
| --- | --- |
| `CONTACT_TURNSTILE_SITE_KEY` | The public site key for this site's managed Turnstile widget. Add the exact production host(s) to that widget. Only the public key is returned by `/api/contact-config`. |
| `CONTACT_TURNSTILE_SECRET` | The matching Turnstile secret, as an encrypted runtime secret. |
| `CONTACT_RESEND_API_KEY` | A narrowly scoped sending key for the existing verified Resend sender domain. Do not copy the existing Supabase SMTP secret or use a full-access key. |
| `CONTACT_FROM` | A sender address on the existing verified Resend domain, e.g. a purpose-specific `website@...`; not the visitor's address. Verify sender identity before use. |

Use the existing independently hosted support addresses as fixed recipients (`support@victorodukoya.com` or `support@pairjourney.com`). Visitor e-mail is only the reply-to and message metadata. The server verifies Turnstile's actual hostname matches the request and its action is exactly `contact`, in addition to the provider's successful single-use verification. `www` aliases are accepted only if configured for the corresponding widget. The public previews (`*.pages.dev`) deliberately fail closed; an actual separate preview hostname would require an explicitly configured recipient and hostname mapping. Do **not** disable hostname/action validation in production.

As an extra deployment gate, configure a Cloudflare rate-limiting rule on each production zone for `POST /api/contact` (e.g. 3 requests per 10 seconds per source IP, 10-second block where the plan supports it). Verify your plan's rate-limiting rule allowance and avoid replacing an existing necessary rule. Use no paid plan upgrade without approval. Turnstile remains mandatory independently of rate limiting. Consider a provider sending quota alert. No automatic replies are sent to arbitrary submitted e-mails, preventing mail-reflection attacks. The Worker does not log or persist the submitted message or credentials, and limits the request body to 16 KiB, name to 120 characters, e-mail to 254 and message to 3000.

## Build and deployment

`npm run build` and `npm run build:product` each generate `_worker.js` and `_routes.json` in their respective output directory. `_worker.js` is Pages **advanced mode**, supported by Git-integrated builds and Wrangler/Direct Upload; `_routes.json` routes only `/api/contact` and `/api/contact-config` through it, preserving the static site/deep links. No new framework dependency or paid backend. Build/check both sites before deploying to their existing projects. The Direct Upload must include the generated worker/routes files, `_headers`, `_redirects`, and `.well-known/`.

After production configuration and authorization, verify GET `/api/contact-config` returns only `sitekey` with `Cache-Control: no-store`; unsupported methods and invalid same-origin POSTs are rejected. Verify each form by manually entering an explicitly approved controlled test message and completing Turnstile; verify the correct support mailbox receives it and reply-to is correct. Without real credentials or authorized test delivery, no end-to-end live claim is possible. Verify existing static routes still work. Do not send customer mail or share credentials during testing. The configured Pages runtime keys and the WAF rates are separate from the public Astro `.env` values.

Official references: [Pages advanced mode](https://developers.cloudflare.com/pages/functions/advanced-mode/), [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), [Turnstile verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email).
