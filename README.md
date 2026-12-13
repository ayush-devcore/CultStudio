# CultStudio Website

CultStudio is a React + TypeScript + Vite site with prerendered pages, an animated Three.js hero, responsive service and concept sections, an accessible mobile menu, a five-step process, and a Google-verified project enquiry form.

## Run locally

Node.js 20+ is recommended. From this folder:

```bash
npm install
vercel dev
```

Open the local URL printed by Vercel. Use Vercel's local runtime to test `/api/contact`; plain `npm run dev` serves only the Vite frontend and does not run the verification function.

## Configure before launch

1. Contact submissions now require Google Identity Services sign-in with a verified Gmail account. Create an OAuth Web Client ID in Google Cloud and authorize the production and preview site origins. Set `VITE_GOOGLE_CLIENT_ID` for the browser and `GOOGLE_CLIENT_ID` for the Vercel function to the same client ID. Set `FORMSPREE_FORM_ID` server-side if you are not using the existing form ID. The form is proxied through `/api/contact`, which verifies Google's signed token before forwarding the enquiry. Do not put secrets in `VITE_` variables.
2. Set `VITE_SITE_URL` to the final HTTPS site origin before launch. The build uses it for canonical and Open Graph URLs, Organization/ProfessionalService JSON-LD, and sitemap entries. If unset, the build currently falls back to `https://cult-studio-tau.vercel.app`; replace that fallback when the production domain is confirmed.
3. Keep the project tiles labelled as concept explorations until real client work is approved for publication. Add only verified contact and social details.
4. Review the privacy notice against the actual business process and applicable requirements before launch.

## Build and preview

```bash
npm run build
npm run preview
```

The build runs TypeScript project checks, creates Vite's optimized production assets, and prerenders the homepage to `dist/index.html` for crawlable initial HTML. Browser hydration keeps the React interactions available. The output is static and deploys from `dist/`.

## Deploy

For Vercel, use the Vite preset with build command `npm run build` and output directory `dist`. Configure the Google client ID variables above plus `VITE_SITE_URL` and `FORMSPREE_FORM_ID`. The `/api/contact` function requires a serverless hosting platform; the static Formspree flow is no longer used by the browser.

## Integrations and limits

- The browser sends the Google ID token and enquiry to the same-origin Vercel function. The function verifies Google's signature, audience, issuer, expiry, verified email claim, and Gmail domain before forwarding only the enquiry fields and verified email to Formspree. Formspree stores submissions in the connected account and may send email notifications according to its dashboard settings.
- The Google Web Client ID and `VITE_SITE_URL` are public configuration, not secrets. The server-side `GOOGLE_CLIENT_ID` must match the browser ID. Do not place API keys or credentials in any `VITE_` variable.
- The existing Formspree form ID remains a public endpoint and may still be called directly outside the website. Enable Formspree's domain restriction as defense in depth; it checks the referrer and does not replace Google verification. To prevent direct submissions to the old endpoint entirely, replace or deactivate that public endpoint and use a delivery service that accepts submissions only from the server function. A Formspree form ID, target email configured in Formspree, Google OAuth Web Client ID, public domain, and final privacy/legal review are required before launch. Search Console submission and indexing checks require the domain to be deployed and verified.
- The 3D hero is lazy-loaded and has a CSS fallback for browsers without WebGL. No test or lint scripts are configured in the project. `npm run build` includes TypeScript checking and production bundling.
