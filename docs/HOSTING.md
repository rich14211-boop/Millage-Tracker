# Support, Privacy Policy and Terms pages

Static pages for the App Store and Google Play listings:

| Page | Use it as |
| --- | --- |
| `index.html` | **Support URL** (both stores) |
| `privacy.html` | **Privacy Policy URL** (both stores, and in the app) |
| `terms.html` | **Terms of Use / EULA** (App Store "License Agreement", and in the app) |

## Before publishing

Replace the placeholders, which appear in all three files:

- `[SUPPORT EMAIL]`: an address you check. It's public.
- `[MAILING ADDRESS]`: required by the GDPR and Apple's EULA minimum terms.
- `[STATE]`: governing law in `terms.html`.

Also confirm the "within two business days" reply promise in `index.html`.

These are drafts written to match what the app actually does. They are not a
substitute for advice from a lawyer, which is worth getting before launch for a
paid app that handles location data.

## Hosting

**GitHub Pages** (free while this repository is public): Settings → Pages →
Source "Deploy from a branch" → `main` / `/docs`. The pages appear at
`https://<owner>.github.io/Millage-Tracker/privacy.html`, and so on.

Any static host works the same way: Netlify, Cloudflare Pages, or a folder on
your own domain. Upload the contents of `docs/`.

Once they're live, put the URLs in `src/config.js` (`PRIVACY_URL`, `TERMS_URL`)
and in `store/listing.md`, then rebuild the app.

**If you change what the app does with data** (analytics, crash reporting,
accounts, a server), update `privacy.html` and the store privacy answers in
`store/listing.md` before that release.
