# AuthPilot

AuthPilot answers one question for a developer building an AI agent: **what will it take to let users connect this app?** Type an app name or paste a website and get a plain-language answer — how hard it is, how much hands-on effort it needs, how long approval might take, what to do next, what AuthPilot already did, and what a human must do — with first-party sources.

## How it works (one screen, one flow)

1. Type an app name or website in the single input.
2. **Known apps open a ready-made guide.** Google, Slack, GitHub and Notion have curated guides at shareable URLs (`/guides/google`, `/guides/slack`, `/guides/github`, `/guides/notion`). Names, aliases and the apps’ own websites (e.g. `github.com`) all open the guide.
3. **Anything else runs a live check** (`POST /api/research`) and the answer appears in the same window.

Guides show difficulty, active effort, external approval wait, branching setup paths with a persistent checklist (each step marked as something an agent can prepare or something a human must do), common blockers, and sources labelled *from official source* or *our estimate*.

Live answers label every judgement as **found on the page**, **our estimate**, or **not confirmed**.

## Shareable live results

After a live check the address bar becomes `/?investigate=<resolved website>`. Opening that URL reruns the same check against the same public target. It is **a reproducible link, not an immutable snapshot**: the provider’s pages (and the result) can change between visits. The result view says so.

A bare app name is resolved by guessing `https://<name>.com`. The result flags this (“guessed from the name”); paste the real website if the guess is wrong.

## Free forever: one anonymous check, then Google sign-in — and what is NOT done

- AuthPilot is meant to stay free. A visitor can run **one live check anonymously**; further checks need signing in (still free). The anonymous check is tracked in `localStorage` (`authpilot-free-run-target`). Re-running the same target is allowed. On the **second, different** live check, a sign-in dialog appears *before* any request is made.
- Ready-made guides and opening a shared link never use the anonymous check.
- **Google sign-in is not implemented.** This repository has no Google OAuth client ID/secret, so the “Continue with Google” button is rendered disabled with an honest explanation. Nothing marks a visitor as signed in: authentication state only ever comes from the server (`GET /api/session` → `lib/auth.ts#getSession`, which currently always returns `null`). There is no client-side “signed in” flag to tamper with.
- The anonymous-check limit is a **soft, browser-side limit**. Clearing storage, a private window, direct API calls or a shared link bypass it. It is a product gate, not abuse protection; real per-account limits need the server-side auth below plus a store (D1/KV) and rate limiting.

### Enabling real Google sign-in later

`lib/auth.ts` documents the steps. In short: create a Google OAuth client; set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `AUTH_SECRET` as Worker secrets (`wrangler secret put …`); add `/api/auth/google` (state + PKCE) and a callback that verifies the ID token and sets a signed `httpOnly` session cookie; make `getSession` validate it; flip `SIGN_IN_IMPLEMENTED`. `/api/research` already calls `getSession`, so per-account limits can be enforced there. Until all of that exists the dialog stays in its unavailable state even if the secrets are set.

## AI use (free-first, never trusted blindly)

Live checks first build a deterministic report from the pages actually fetched (the site, plus first-party docs/developer links or common `docs.`/`developers.` locations). If the Cloudflare Workers AI binding exists, one extra call (`@cf/meta/llama-3.1-8b-instruct`, free daily allocation) classifies the page text. Its output is accepted **only if all of these hold**:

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

- Target: Cloudflare Workers via OpenNext. `wrangler.toml` declares the worker `authpilot`, static assets from `.open-next/assets`, the `AI` binding (`[ai] binding = "AI"`), observability, and a custom-domain route for `authpilot.krishnaanubhav.com`.
- `npm run preview` builds and previews locally with Wrangler; `npm run deploy` builds and deploys. Both need a valid, logged-in Wrangler/Cloudflare session. Nothing was deployed or created as part of this change.
- Workers AI usage is billed against the account’s free daily allocation; beyond it calls fail and the deterministic report is used.
- The live check is an open endpoint with no server-side rate limit (see the soft-limit note above).

## Architecture

- Next.js App Router + TypeScript; full-page responsive shell (sticky nav, hero search, card sections); one stylesheet (`app/globals.css`); no component library.
- `lib/research.ts` — target validation, page fetching, deterministic scan, AI validation, report assembly (dependency-injected, covered by `tests/research.test.ts`).
- `app/api/research/route.ts` — thin handler + Workers AI adapter. `app/api/session/route.ts` + `lib/auth.ts` — server-side auth seam.
- `lib/guides.ts` — curated guides and `findGuide`. `components/` — home, live result, guide view, sign-in dialog.
- Checklist progress is stored in the browser (`localStorage`).

Server-side fetching refuses non-http(s) targets, credentials in URLs, non-standard ports, IP literals, single-label and `.local`/`.internal`-style hosts, and redirects that land on such hosts. Only same-site links from the target are followed.

## Limitations

- Four curated guides, not a 100-app library; their claims come from first-party pages cited in each guide, setup effort is an estimate.
- The live check reads public HTML only. JavaScript-rendered docs, login-gated docs, bot-blocking sites and docs on a different domain can produce a thin or “not confirmed” answer. Sources shown are pages that were actually fetched; absence of a finding is not proof of absence.
- Bare-name resolution is a `.com` guess.
- Shared live links rerun the check; they are not snapshots.
- Google sign-in, per-account history and server-enforced limits are not built.
- Provider-console login, credential creation, CAPTCHA and approval submission are human steps; AuthPilot never enters secrets or submits provider forms.

## Sources behind the curated guides

Google Cloud OAuth verification FAQ and requirements, Slack app-approval and Marketplace documentation, GitHub OAuth organization-approval docs, and Notion authorization docs — linked per claim inside each guide.
