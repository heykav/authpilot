# AuthPilot

**Live:** https://authpilot.krishnaanubhav.com · **Submission note:** [SUBMISSION.md](SUBMISSION.md)

AuthPilot answers one question for a developer building an AI agent: **what will it take to let users connect this app?** Type an app name or website. You get how hard it is, your hands-on effort, any approval wait, the blockers, whether Composio already provides the OAuth app, and which steps an agent can do versus a person, all with first-party sources.

## How it works

1. **Known apps open a guide.** There are 100 guides at `/guides/<slug>`. Names, aliases and the app’s own domains all resolve to the right guide.
2. **Anything else runs a live check** (`POST /api/research`), and the answer appears in the same window. A result link (`/?investigate=<site>`) reruns the check; it is not a snapshot.

**Guides** show:
- difficulty (Easy / Moderate / Hard), effort and approval wait;
- the app’s status in Composio’s toolkit catalog, and a recommended start that follows from it;
- setup steps with a saved checklist, each step marked as agent-preparable or a person’s job;
- blockers and labelled sources.

Concise-guide blockers either quote an official page (“From the docs”) or say “Our note · not confirmed in the docs”. Google and GitHub also have a **“We tried it”** field-test record.

**Live checks** read the site and its first-party docs. They follow the most auth-specific links, and if nothing turns up they try the usual `developer.` / `docs.` locations. A live result shows:
- the steps the agent tried and where each was found;
- one verbatim sentence per requirement topic (review, admin approval, scopes, PKCE, tokens, rate limits, sandbox and more);
- estimate-labelled difficulty and effort, plus the next steps and what you need to do. These steps follow from what the pages said, not from a template.

Review counts only when a prose sentence about apps or integrations states it; a “Partner Program” menu link doesn’t count. A bare name is resolved as a `.com` guess, and the result says so, including that it may be the wrong site.

Every guide and result can be copied as Markdown.

## For agents

- `GET /llms.txt` — the library by category, with Markdown links.
- `GET /api/guides` — JSON index (difficulty, effort, wait, Composio status, links). `GET /api/guides/<slug>` and `/api/guides/<slug>/markdown` give one guide.
- `POST /api/research` with `{"target": "<name or website>"}`. A library app returns `{"kind": "guide", …}` with its reviewed guide and uses none of your daily live checks. Anything else returns `{"kind": "live", …}`.

## Limits and sign-in

- **Server-enforced:**
  - about 10 checks a minute per IP (Cloudflare rate limiting, approximate per location);
  - 3 live checks a day per network without an account, and 50 when signed in with Google (`lib/quota.ts`, D1).

  Counts are stored under a salted SHA-256 of (IP or email, day), never the raw values, and are deleted after a day. In production a missing or failing binding **blocks** the request instead of allowing it.
- **In the browser:** after one free live check, the next new check shows the sign-in dialog first. Library guides and shared links never ask for sign-in.
- **Google sign-in:** state, nonce and PKCE are kept in a signed short-lived cookie. The callback checks state and the ID-token claims (issuer, audience, nonce, expiry, verified email), then sets a signed `httpOnly`, `Secure`, `SameSite=Lax` session cookie (30 days). Only same-site `next` paths are honoured. Code: `lib/auth.ts`, `app/api/auth/*`. Secrets (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`) are Worker secrets; without them sign-in and the browser prompt are off.

## AI use (never trusted blindly)

The report is built deterministically from the fetched pages. Then one optional Workers AI call (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, free allocation) classifies them. Its output is kept only if all of these hold:
- it matches a strict schema;
- its confidence is at least 50;
- it doesn’t claim OAuth that the scan didn’t find;
- every “yes” is a quote found **word for word** in a fetched page.

Otherwise it is discarded. The model never writes conclusions, scopes, prices or review times. A review time appears only when a page sentence states one, and it is quoted.

## Data provenance

- **Anchor guides (6):** claim-level sources. Microsoft and Salesforce were checked against live pages on 2026-12-04; Google’s two key claims and GitHub’s were tested first-hand.
- **Concise guides (94):**
  - **Source pages:** `scripts/verify-sources.ts` fetched every source page on 2026-12-05. 85 of 95 loaded and discuss authorization (`lib/source-checks.ts`); the other 10 are labelled *not checked*.
  - **Blockers:** 51 of 98 are backed by a verbatim official sentence (`lib/blocker-sources.ts`, matched by script and read by hand); the rest are labelled as notes.
  - **Waits:** no wait duration is stated anywhere. “Provider approval needed” appears only when a quoted blocker supports it.
- **Composio status** (`lib/composio-catalog.ts`): read from `docs.composio.dev/toolkits/<slug>` on 2026-12-05. 48 apps have managed OAuth, 26 are bring-your-own OAuth app, 14 use keys or client credentials, 1 has only a related toolkit, and 11 aren’t listed. Re-check before relying on it later.

## Run and deploy

```bash
npm install
npm run dev      # http://localhost:3000 — no secrets or bindings needed; nothing is rate-limited locally
npm test         # node:test, no network
npm run lint
npm run deploy   # OpenNext build + Cloudflare deploy (needs a logged-in Wrangler)
```

`wrangler.toml` declares:
- the `authpilot` worker;
- the `AI`, `RESEARCH_LIMITER` (10 / 60 s) and `QUOTA_DB` (D1 `authpilot-quota`) bindings;
- assets, observability, and the custom domain.

Every response carries a CSP, HSTS, `X-Frame-Options: DENY`, nosniff, a strict referrer policy and COOP.

## Architecture

- **Investigator:** `lib/research.ts` handles target validation, SSRF-safe fetching (every redirect hop re-checked, size-capped streams), the deterministic scan, AI validation and the report.
- **API:** `app/api/research/route.ts` is the handler. It returns the library guide first, then applies the rate limit and daily cap.
- **Guide data:**
  - `lib/guides.ts` — the anchor guides and matching.
  - `lib/providers.ts` — concise guides as typed rows.
  - `lib/guide-types.ts` — the schema.
  - `lib/blocker-sources.ts`, `lib/composio-catalog.ts`, `lib/source-checks.ts` — provenance data.
- **Client data:** `lib/catalog.ts` holds data-free card, search and related helpers. Client components get slim cards, so full guide data never ships to the browser.
- **UI:** `components/` holds the home page, search combobox, live result, guide view, sign-in dialog and motion. Every animation is decorative and honours `prefers-reduced-motion`.
- **Previews and 404:** `app/**/opengraph-image.tsx` are prerendered link previews; `app/not-found.tsx` is a 404 page with search.
- **Tests:** `tests/` cover:
  - library and provenance integrity;
  - matching;
  - the investigator (with injected fetch, including the Partner-Program false positive);
  - AI validation, Markdown output, the sign-in gate and auth;
  - the quota;
  - security.

## Limitations

- Difficulty and effort are estimates, except Google basic sign-in, which was tested.
- 47 concise-guide blockers are unconfirmed notes.
- Live checks read public HTML only. JavaScript-rendered, login-gated or bot-blocking docs give thin answers, and absence of a finding isn’t proof of absence.
- Only Google and GitHub are field-tested.
- Provider-console sign-in, accepting terms and review submissions remain human steps.
