# AuthPilot

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/card-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/img/card-light.svg">
  <img src="docs/img/card-dark.svg" width="640" alt="authpilot card in a terminal window">
</picture>
</p>

<p align="center">
  <a href="https://authpilot.krishnaanubhav.com"><img src="https://img.shields.io/badge/Open%20the%20live%20demo-authpilot-00FF66?style=for-the-badge&labelColor=0d0e0c" alt="Open the live authpilot demo"></a>
  &nbsp;&nbsp;
  <a href="#run-and-deploy"><img src="https://img.shields.io/badge/Run%20locally-Run%20and%20deploy-161715?style=for-the-badge&labelColor=0d0e0c" alt="Run authpilot locally"></a>
  &nbsp;&nbsp;
  <a href="https://github.com/heykav"><img src="https://img.shields.io/badge/More%20by-heykav-161715?style=for-the-badge&labelColor=0d0e0c" alt="More projects by heykav"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/showreel.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/img/showreel-light.svg">
  <img src="docs/img/showreel.svg" width="100%" alt="An animated terminal that walks through authpilot's pipeline stage by stage, beside an animated sketch of what it does. Decorative, not output.">
</picture>



**Live:** https://authpilot.krishnaanubhav.com · **Submission note:** [SUBMISSION.md](SUBMISSION.md)

AuthPilot answers one question for a developer building an AI agent: **what will it take to let users connect this app?** Type an app name or website. You get how hard it is, your hands-on effort, any approval wait, the blockers, whether Composio already provides the OAuth app, and which steps an agent can do versus a person, all with first-party sources.

## How it works

1. **Known apps open a guide.** There are 101 guides at `/guides/<slug>`, each with the provider’s official icon. Names, aliases and the app’s own domains all resolve to the right guide. Ambiguous names (“Meta”, “Amazon”) ask which app you mean; likely typos (“Slak”) suggest the guide first, with an option to check the name live anyway.
2. **Anything else runs a live check** (`POST /api/research`), and the answer appears in the same window. A result link (`/?investigate=<site>`) reruns the check; it is not a snapshot.

**Guides** show:
- difficulty (Easy / Moderate / Hard), effort and approval wait;
- the app’s status in Composio’s toolkit catalog, and a recommended start that follows from it;
- setup steps with a saved checklist, each step marked as agent-preparable or a person’s job;
- blockers and labelled sources.

39 apps (HubSpot, Zoom, Dropbox, Stripe, Linear, Miro, Todoist, …) also show **Key facts from the docs**: sentences quoted word for word from their official OAuth docs and read by a person (`lib/key-facts.ts`).

Concise-guide blockers either quote an official page (“From the docs”) or say “Our note · not confirmed in the docs”. Google and GitHub also have a **“We tried it”** field-test record.

**Live checks** read the site and its first-party docs. They follow the most auth-specific links, and if nothing turns up they try the usual `developer.` / `docs.` locations. A live result shows:
- the steps the agent tried and where each was found;
- one verbatim sentence per requirement topic (review, admin approval, scopes, PKCE, tokens, rate limits, sandbox and more);
- estimate-labelled difficulty and effort, plus the next steps and what you need to do. These steps follow from what the pages said, not from a template.

Review counts only when a prose sentence about apps or integrations states it; a “Partner Program” menu link doesn’t count. 32 well-known apps outside the library (Spotify, YouTube, Instagram, Twitch, Strava, …) start at their official developer docs (`lib/portals.ts`). Any other bare name is resolved as a `.com` guess, and the result says so, including that it may be the wrong site. Facts a live check finds are labelled “Found on the page”, never “tested”. Wait quotes must be about reviewing an app, and code-like or template text is never quoted.

Every guide and result can be copied as Markdown.

## For agents

- `GET /llms.txt` — the library by category, with Markdown links.
- `GET /api/guides` — JSON index (difficulty, effort, wait, Composio status, links). `GET /api/guides/<slug>` and `/api/guides/<slug>/markdown` give one guide.
- `POST /api/research` with `{"target": "<name or website>"}`. A library app returns `{"kind": "guide", …}` with its reviewed guide and uses none of your daily live checks. An ambiguous name returns `{"kind": "choose", "options": […]}` and a likely typo returns `{"kind": "suggest", …}`; add `"live": true` to check the name anyway. Anything else returns `{"kind": "live", …}`.
- `/evidence` — what was tested first-hand, provenance counts, method and known misses.

## Limits and sign-in

- **Server-enforced:**
  - about 10 checks a minute per IP (Cloudflare rate limiting, approximate per location);
  - Library guides are open to everyone. Live checks need a free Google sign-in and then have no daily cap; the per-minute burst limiter stays on (`RESEARCH_LIMITER`).

  In production a missing or failing limiter binding **blocks** the request instead of allowing it.
- **No browser-side wall.** The server returns 401 for a live check without a session, and the page then shows the Google sign-in dialog. Library guides never need it.
- **Google sign-in:** state, nonce and PKCE are kept in a signed short-lived cookie. The callback checks state and the ID-token claims (issuer, audience, nonce, expiry, verified email), then sets a signed `httpOnly`, `Secure`, `SameSite=Lax` session cookie (30 days). Only same-site `next` paths are honoured. Code: `lib/auth.ts`, `app/api/auth/*`. Secrets (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`) are Worker secrets; without them sign-in is off.

## AI use (never trusted blindly)

The report is built deterministically from the fetched pages. Then one optional Workers AI call (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, free allocation) classifies them. Its output is kept only if all of these hold:
- it matches a strict schema;
- its confidence is at least 50;
- it doesn’t claim OAuth that the scan didn’t find;
- every “yes” is a quote found **word for word** in a fetched page.

Otherwise it is discarded. The model never writes conclusions, scopes, prices or review times. A review time appears only when a page sentence states one, and it is quoted.

## Data provenance

- **Anchor guides (6):** claim-level sources. Microsoft and Salesforce were checked against live pages on 2026-12-04; Google’s two key claims and GitHub’s were tested first-hand.
- **Starter guides (95):**
  - **Source pages:** `scripts/verify-sources.ts` fetched every source page on 2026-12-05. 85 of 95 loaded and discuss authorization (`lib/source-checks.ts`); the other 10 are labelled *not checked*.
  - **Blockers:** 54 of 101 are backed by a verbatim official sentence (`lib/blocker-sources.ts`, matched by script and read by hand); the rest are labelled as notes.
  - **Waits:** no wait duration is stated anywhere. “Provider approval needed” appears only when a quoted blocker supports it.
- **Composio status** (`lib/composio-catalog.ts`): read from `docs.composio.dev/toolkits/<slug>` on 2026-12-05. 49 apps have managed OAuth, 26 are bring-your-own OAuth app, 14 use keys or client credentials, 1 has only a related toolkit, and 11 aren’t listed. Re-check before relying on it later.

## Run and deploy

```bash
npm install
npm run dev      # http://localhost:3000 — no secrets or bindings needed; nothing is rate-limited locally
npm test         # node:test, no network
npm run lint
npm run deploy   # OpenNext build + static pages + Cloudflare deploy (needs a logged-in Wrangler)
```

**Static pages.** The home page, all guides, `/evidence` and the legal pages are prerendered. `scripts/static-pages.mjs` copies that HTML into the asset directory and writes `_headers` with the same security headers, so Cloudflare serves those pages without running the Worker (no CPU limit). The Worker handles only the APIs, sign-in and 404s.

`wrangler.toml` declares:
- the `authpilot` worker;
- the `AI` and `RESEARCH_LIMITER` (10 / 60 s) bindings;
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
- **Icons:** `public/logos/` holds each provider’s official icon, taken from its own website (apple-touch-icon, manifest icon or favicon) and checked by eye; `lib/logos.ts` maps them. Trademarks belong to their owners.
- **UI:** `components/` holds the home page, search combobox, live result, guide view, sign-in dialog and motion. Every animation is decorative and honours `prefers-reduced-motion`.
- **Previews and 404:** `app/**/opengraph-image.tsx` are prerendered link previews; `app/not-found.tsx` is a 404 page with search.
- **Tests:** `tests/` cover:
  - library and provenance integrity;
  - matching;
  - the investigator (with injected fetch, including the Partner-Program false positive);
  - AI validation, Markdown output and auth;
  - name resolution (“Meta”, typos, Teams), the docs map for known apps, junk-quote filters, key facts and icon coverage;
  - security.

## Limitations

- Difficulty and effort are estimates, except Google basic sign-in, which was tested.
- 47 concise-guide blockers are unconfirmed notes.
- Live checks read public HTML only. JavaScript-rendered, login-gated or bot-blocking docs give thin answers, and absence of a finding isn’t proof of absence.
- Only Google and GitHub are field-tested. Slack was not (no workspace was available).
- Freshdesk’s icon is the Freshworks mark, because that is what Freshdesk’s own site serves.
- Provider-console sign-in, accepting terms and review submissions remain human steps.

## More

- [For Composio: where customers get stuck](https://authpilot.krishnaanubhav.com/for-composio): eight apps with no managed OAuth and a gate quoted from the provider’s docs.
- [Decisions](docs/DECISIONS.md): why it is built this way and what was cut.
- [Evidence and known misses](https://authpilot.krishnaanubhav.com/evidence).

## Built by

Krishna Anubhav · [LinkedIn](https://www.linkedin.com/in/krishnaanubhav/) · [GitHub](https://github.com/heykav) · [X @heykav](https://x.com/heykav) · [krishnaanubhav.com](https://krishnaanubhav.com)

## Keeping guides current

`.github/workflows/docs-recheck.yml` runs every Monday (and on demand). It re-fetches every official page the guides cite (`scripts/recheck-docs.ts`), checks that each quoted sentence is still on its page, and compares page text with `docs/doc-snapshots.json`. Findings open or update one `docs-recheck` issue, and a PR refreshes the snapshots. It never edits guide text; a person reviews each finding.

## More from heykav

Other things I have built, in the same spirit: each README says what the code does not do.

<p align="center">
<a href="https://github.com/heykav/openresume-live"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/openresume-live.svg"><source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/openresume-live-light.svg"><img src="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/openresume-live.svg" width="49%" alt="openresume-live"></picture></a>
<a href="https://tend.krishnaanubhav.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/tend.svg"><source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/tend-light.svg"><img src="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/tend.svg" width="49%" alt="Tend"></picture></a>
<a href="https://github.com/heykav/photoface"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/photoface.svg"><source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/photoface-light.svg"><img src="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/photoface.svg" width="49%" alt="photoface"></picture></a>
<a href="https://github.com/heykav/pe-financial-calculator"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/pe-financial-calculator.svg"><source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/pe-financial-calculator-light.svg"><img src="https://raw.githubusercontent.com/heykav/heykav/main/assets/cards/pe-financial-calculator.svg" width="49%" alt="Rivet"></picture></a>
</p>

<p align="center"><a href="https://github.com/heykav">github.com/heykav</a> · <a href="https://krishnaanubhav.com">krishnaanubhav.com</a> · <a href="https://krishnaanubhav.com/newsletter/">Newsletter</a></p>
