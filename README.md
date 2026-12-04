# AuthPilot

**Live:** https://authpilot.krishnaanubhav.com · **Submission note:** [SUBMISSION.md](SUBMISSION.md)

AuthPilot answers one question for a developer building an AI agent: **what will it take to let users connect this app?** Type an app name or paste a website and get a plain-language answer — how hard it is, how much hands-on effort it needs, how long approval might take, what to do next, what AuthPilot already did, and what a human must do — with first-party sources.

## How it works (one screen, one flow)

1. Type an app name or website in the single input.
2. **Known apps open a ready-made guide.** 100 source-backed provider guides live at shareable URLs (`/guides/<slug>`, e.g. `/guides/microsoft`). Names, aliases and the apps’ own websites (e.g. `github.com`, `acme.my.salesforce.com`) all open the right guide. The home page shows a compact grid, a filter box, category chips and a “View all providers” action; it never renders 100 cards at once.
3. **Anything else runs a live check** (`POST /api/research`) and the answer appears in the same window.

Guides show difficulty, active effort, external approval wait, a “Do you need your own OAuth app?” comparison (Composio-managed vs. bring your own), branching setup paths with a persistent checklist (each step marked as something an agent can prepare or something a human must do), common blockers, and sources labelled *tested*, *from official source*, *official link · not checked* or *our estimate*. Field-tested guides add a **“We tried it”** record: goal, outcome, what the agent did, what a person had to do, and first-hand observations (currently Google and GitHub, 2026-12-05).

Live answers show:
- **What the agent tried** — each step (open site → find developer docs → find sign-in method → find app registration → find scopes → find review rules → find a published review time → AI cross-check) with ✓/✗ and the exact page where it was found.
- **Requirements and nuances quoted from the docs** — one verbatim prose sentence per topic (provider review, security assessment, admin approval, partner program, scopes, redirect-URL rules, PKCE, refresh tokens, token lifetime, rate limits, sandbox), blockers flagged. Menu and footer text is stripped before quoting, and sentences that read like navigation are rejected.
- Difficulty, effort and wait labelled **found on the page**, **our estimate**, or **not confirmed**, plus next steps and what a person must do.

The investigator reads the site, its most auth-specific links, follows the best of those one level deeper (docs home → OAuth page), and — if nothing about sign-in turned up — makes a second pass over the usual `developer.`/`developers.`/`docs.` locations.

Every guide and live result can be copied as **Markdown** (for an issue, a PR, a chat, or an agent’s context).

## For agents

- `GET /llms.txt` — the library, grouped by category, with links to Markdown.
- `GET /api/guides` — JSON index (difficulty, effort, wait, field-tested flag, links).
- `GET /api/guides/<slug>` — full guide as JSON; `GET /api/guides/<slug>/markdown` — the same as Markdown.
- `POST /api/research` with `{"target": "<app name or website>"}` — run a live check.

## Shareable live results

After a live check the address bar becomes `/?investigate=<resolved website>`. Opening that URL reruns the same check against the same public target. It is **a reproducible link, not an immutable snapshot**: the provider’s pages (and the result) can change between visits. The result view says so.

A bare app name is resolved by guessing `https://<name>.com`. The result flags this (“guessed from the name”); paste the real website if the guess is wrong.

## Free forever: one anonymous check, then Google sign-in

- AuthPilot is meant to stay free. A visitor can run **one live check anonymously**; further checks need signing in with Google (still free). The anonymous check is tracked in `localStorage` (`authpilot-free-run-target`). Re-running the same target is allowed. On the **second, different** live check, a sign-in dialog appears *before* any request is made.
- Ready-made guides and opening a shared link never use the anonymous check.
- **The gate only applies when Google sign-in is configured.** Without credentials, sign-in cannot work, so nothing is gated (a dialog with no way forward would be a dead end).
- The anonymous-check limit is a **soft, browser-side limit**. Clearing storage, a private window, direct API calls or a shared link bypass it. It is a product gate, not abuse protection; real per-account limits need a store (D1/KV) and rate limiting.

### Google sign-in

Flow: `GET /api/auth/google` (state, nonce and PKCE in a signed, short-lived `httpOnly` cookie) → Google → `GET /api/auth/callback` (state check, code exchange with the client secret, ID-token claim checks: issuer, audience, nonce, expiry, verified email) → a signed `httpOnly`, `Secure`, `SameSite=Lax` session cookie (30 days). `POST /api/auth/logout` clears it. `GET /api/session` reports `authenticated`/`email`; the browser has no flag it could set itself. Only same-site `next` paths are honoured. Code: `lib/auth.ts`, `app/api/auth/*`.

To enable it (these are steps only you can do):

1. In Google Cloud Console create an **OAuth client ID (Web application)**. Authorized redirect URI: `https://authpilot.krishnaanubhav.com/api/auth/callback` (add `http://localhost:3000/api/auth/callback` for local dev).
2. Set Worker secrets, then deploy:
   ```bash
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   npx wrangler secret put AUTH_SECRET   # any random string of 32+ characters, e.g. `openssl rand -base64 32`
   ```
3. Sign-in turns on only when all three exist; `/api/session` then reports `google.available: true` and the gate starts applying.

Live: a dedicated Google Cloud project (“AuthPilot” consent screen, External, published) holds the OAuth client; the production round-trip (sign in → session → sign out) was tested on 5 December 2026. The signing, expiry, tamper, claim-validation, PKCE and redirect-safety logic is unit-tested (`tests/auth.test.ts`). The ID-token signature is not checked because the token comes straight from Google’s token endpoint over TLS (OpenID Connect Core §3.1.3.7); claims are. If the OAuth consent screen is in “Testing”, only listed test users can sign in until it is published.

## AI use (free-first, never trusted blindly)

Live checks first build a deterministic report from the pages actually fetched (the site, plus first-party docs/developer links or common `docs.`/`developers.` locations). If the Cloudflare Workers AI binding exists, one extra call (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, free daily allocation) classifies the page text. Its output is accepted **only if all of these hold**:

- it matches a strict schema (enums plus short quotes; unknown fields rejected);
- confidence ≥ 50;
- it doesn’t claim OAuth when the page scan found none;
- every “yes” is backed by a quote that appears **word for word** in a fetched page, and the quote contains no markup, URLs or instruction-like text.

Anything invalid, suspicious, unquoted, low-confidence, timed out or throwing is discarded and the deterministic report is shown unchanged. The model can only add quoted facts; it never writes free-text conclusions, scopes, prices or review times. Review times are shown only when a fetched page sentence mentions review/approval **and** a duration, and the sentence is quoted. No key reaches the browser: the model is reached through a server-side binding.

Difficulty and effort in live results are **AuthPilot estimates derived from what the pages mention**, not provider promises.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm test         # unit tests, no network (node:test)
npm run build
```

No secret is required. In plain `next dev` / `next start` there is no Workers AI binding, so live checks use the deterministic scan only.

## Deployment (exact behavior)

- Target: Cloudflare Workers via OpenNext. `wrangler.toml` declares the worker `authpilot`, static assets from `.open-next/assets`, the `AI` binding (`[ai] binding = "AI"`), a `RESEARCH_LIMITER` rate-limit binding (10 requests / 60 s per IP), observability, and a custom-domain route for `authpilot.krishnaanubhav.com`.
- `npm run preview` builds and previews locally with Wrangler; `npm run deploy` builds and deploys. Both need a valid, logged-in Wrangler/Cloudflare session.
- Workers AI usage is billed against the account’s free daily allocation; beyond it calls fail and the deterministic report is used.
- The live check is rate-limited per IP by Cloudflare (approximate, per data center) and rejects request bodies over 2 KB with HTTP 413.
- Every response carries a CSP, HSTS, `X-Frame-Options: DENY`, nosniff, a strict referrer policy and COOP (`next.config.ts`).

## Architecture

- Next.js App Router + TypeScript; full-page responsive shell (sticky nav, hero search, card sections); one stylesheet (`app/globals.css`); no component library.
- `lib/research.ts` — target validation, page fetching, deterministic scan, AI validation, report assembly (dependency-injected, covered by `tests/research.test.ts`).
- `app/api/research/route.ts` — thin handler + Workers AI adapter. `app/api/session/route.ts` + `lib/auth.ts` — server-side auth seam.
- `lib/guides.ts` — the six anchor guides, `findGuide`, live-example chips. `lib/providers.ts` — the 94 concise guides. `scripts/verify-sources.ts` — fetches every concise source and reports which load and discuss authorization. `lib/guide-types.ts` — schema. `lib/source-checks.ts` — URLs that were fetched live. `components/provider-library.tsx` — filterable library. `components/` — home, live result, guide view, sign-in dialog.
- Checklist progress is stored in the browser (`localStorage`).
- `components/search-box.tsx` — the search combobox: suggests library guides as you type (`lib/suggest.ts`, tested), offers a live check for anything else; ↑/↓, Enter, Esc, and `/` or ⌘K to focus. `components/section-nav.tsx` — sticky jump links with scroll-spy on guide pages. `components/meter.tsx` — three-bar difficulty meter (the word is always shown too).
- `lib/catalog.ts` — data-free card type plus search/suggest/related helpers. Server pages pass slim `GuideCard`s to client components, so the full guide data never ships in browser JavaScript (about 117 KB less per page). Guide pages end with "More {category} guides" (field-tested first).
- `app/opengraph-image.tsx`, `app/guides/[slug]/opengraph-image.tsx` — link-preview images (difficulty, effort, approval wait), prerendered at build. They add the OG renderer to the Worker (about 1.9 MB gzipped total, under the 3 MB free limit). `app/not-found.tsx` — 404 with library search and live-check fallback.
- `components/motion.tsx` — scroll reveals, pointer spotlight, count-up stats and the typed placeholder. All of it is decorative: content renders without JS, and `prefers-reduced-motion` turns every animation off.

Server-side fetching refuses non-http(s) targets, credentials in URLs, non-standard ports, IP literals, single-label and `.local`/`.internal`-style hosts, and redirects that land on such hosts. Redirects are followed manually, re-checking every hop, and pages are read as a size-capped stream (`tests/security.test.ts`). Only same-site links from the target are followed.

## Limitations

- The 100 guides are not equally deep (see “Library tiers”). The 94 concise guides are AuthPilot’s reading of the linked official docs. 85 of their 95 source pages were fetched live on 2026-12-05 and discuss authorization; the other 10 (JavaScript-rendered or bot-blocking sites) are labelled *Official link · not checked*. A fetched page proves the link is real and on-topic, not that every step in the guide is correct.
- Difficulty and effort are always AuthPilot estimates. Approval waits are shown as “not published in the sources we checked” unless an official page states one; no concise guide states a duration.
- “Composio managed auth” is shown as “Check catalog” for the concise guides and for Microsoft and Salesforce: availability was not verified.
- The live check reads public HTML only. JavaScript-rendered docs, login-gated docs, bot-blocking sites and docs on a different domain can produce a thin or “not confirmed” answer. Sources shown are pages that were actually fetched; absence of a finding is not proof of absence.
- Bare-name resolution is a `.com` guess.
- Shared live links rerun the check; they are not snapshots.
- Per-account history and server-enforced limits are not built.
- Provider-console login, accepting provider terms, CAPTCHA and approval submission are human steps. In the Google field test an agent drove the console in the owner’s already-signed-in browser and moved the secret straight into the secret store; a person stayed signed in and accepted Google’s policy.
- Only Google and GitHub have been field-tested so far. Other guides are documentation-based.
- Live quotes are verbatim, but the topic match is keyword-based: a quote can be on-topic yet minor (e.g. a “scope” sentence about an unrelated API parameter).

## Library tiers

| Tier | Count | What it contains |
|---|---|---|
| **Anchor** (deep) | 6: Google, Slack, GitHub, Notion, Microsoft, Salesforce | Several branches by scope or distribution, agent-preparable vs human-only steps, blockers, claim-level evidence labelled *From official source* or *Our estimate*. Microsoft and Salesforce claims were checked against the live pages (`learn.microsoft.com`, `developer.salesforce.com`) on 2026-12-04. Google, Slack, GitHub and Notion keep the first-party citations from the earlier version of this project and were **not re-fetched** in this pass. |
| **Concise** | 94 across Productivity, CRM & Sales, Developer, Communication, Support, Marketing, Finance, Commerce, Cloud & Data, HR | One setup path, a few blockers, auth type, estimate-labelled difficulty/effort, and at least one official documentation URL. Evidence is labelled *Official link · not checked* unless the page is listed in `lib/source-checks.ts` (85 of 95 sources, fetched by `scripts/verify-sources.ts` on 2026-12-05 with page titles checked by hand). |

`tests/guides.test.ts` enforces: exactly 100 unique slugs and names; valid lower-case canonical hosts; non-empty decision, effort, wait, blockers and paths; at least one HTTPS source per guide; no “verified” label without a live check; no duration in any concise approval wait; and name/slug/alias/host/URL matching for every guide.

To verify more sources: fetch the page, confirm it discusses authorization, then add it to `lib/source-checks.ts`. Do not add a URL you have not fetched.

The home page’s “Try an example” chips (Calendly, Webflow, Eventbrite) are deliberately outside the library so they run the live check on explicit canonical sites.

## Sources behind the anchor guides

Google Cloud OAuth verification FAQ and requirements, Slack app-approval and Marketplace documentation, GitHub OAuth organization-approval docs, Notion authorization docs, Microsoft Learn (Entra app registration, consent, publisher verification) and the Salesforce REST API and ISVforce guides — linked per claim inside each guide.
