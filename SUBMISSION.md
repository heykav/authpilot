# AuthPilot — APM Integrations take-home

**Live:** https://authpilot.krishnaanubhav.com · **Code:** https://github.com/heykav/authpilot

A developer building an AI agent types an app’s name or website and learns what it will take to get a provider OAuth app ready. The answer covers how hard it is, their hands-on effort, any approval wait, the blockers, which steps an agent can do and where a person takes over, and how sure we are about each claim.

## Try it in two minutes

1. **Field-tested guides:** [/guides/google](https://authpilot.krishnaanubhav.com/guides/google) and [/guides/github](https://authpilot.krishnaanubhav.com/guides/github). Scroll to “We tried it”.
2. **A deep, sourced guide:** [/guides/microsoft](https://authpilot.krishnaanubhav.com/guides/microsoft) (admin consent, publisher verification) or [/guides/salesforce](https://authpilot.krishnaanubhav.com/guides/salesforce) (Spring ’26 connected-app restriction, security review).
3. **A live check of an app outside the library:** click **Calendly**, **Webflow** or **Eventbrite** on the home page, or type any app. Read “What the agent tried” and “Requirements and nuances · quoted from the docs”.
4. **Share it:** “Copy link” or “Copy Markdown” on any guide or result.
5. **For agents:** [/llms.txt](https://authpilot.krishnaanubhav.com/llms.txt), [/api/guides](https://authpilot.krishnaanubhav.com/api/guides), `/api/guides/<app>/markdown`.

## How it maps to the brief

| The brief asks | AuthPilot |
|---|---|
| Look up an app, get a guide you can use and share | 100 guides at stable URLs; a copyable link and Markdown on every guide and live result |
| Library of ready-to-use guides (goal 100; a few varied apps) | **100** across 10 categories: 6 deep guides with several setup paths, 94 concise guides |
| Submit any name or website; an agent investigates in real time | `POST /api/research`. It reads the site and its docs, follows auth links, runs a second pass if needed, and quotes requirements word for word. An AI cross-check is kept only when it quotes the pages exactly |
| How easy or hard; time, effort, approval wait | Kept separate on every guide and result. A wait is shown only when a source states one, or when we observed it ourselves |
| Requirements and nuances | Deep guides: blockers per path. Live results: verbatim sentences on review, admin approval, scopes, PKCE, tokens, rate limits, sandbox and more |
| What an agent can do vs. where a person takes over | Every step is marked “agent can prepare” or “you do this”; the field test lists both |
| Agents attempt as much of the setup as practical | Google: an agent created the project, consent screen and OAuth client, published, and tested sign-in (below) |
| Be clear about tested / sourced / uncertain | Every claim is labelled *Tested*, *From official source*, *Official link · not checked* or *Our estimate*; live results use *Found on the page*, *Our estimate* or *Not confirmed* |
| Understand provider OAuth app vs. integration vs. user connection | A “How OAuth apps fit together” section on the home page, and a “Do you need your own OAuth app?” section on each guide |

## What was tested first-hand

**Google OAuth app, 5 December 2026.** We set up AuthPilot’s own “Sign in with Google” (scopes `openid email profile`), going from an empty Cloud project to production sign-in.

- **The agent did:** created the project and the Auth Platform configuration; completed Branding (home page, privacy, terms, authorized domain); created the Web client with an exact redirect URI; moved the client ID and secret straight into Cloudflare secrets without displaying them; published; and ran sign-in → consent → sign-out on the live site.
- **A person had to:** be signed in to the owning Google account, and accept the Google API Services User Data Policy.
- **What we saw:**
  - Basic scopes needed no verification, and publishing was immediate.
  - “Publish” stayed unavailable until Branding was complete, so privacy and terms pages must exist first.
  - Until brand verification, the sign-in screen shows the domain, not the app name.
  - Branding is per project, so a second product in the same project would change another product’s sign-in screen.
  - The client secret is shown once.
  - The new redirect URI worked within about 10 minutes, though the console warns it can take hours.

**GitHub OAuth app, 5 December 2026.** We registered a real OAuth app with no scopes and signed a real account in through it.

- **The agent did:** registered the app (exact redirect URI, wildcard matching off, device flow on); ran the device flow with only the public client ID, so no client secret was ever created; authorized the public-data-only grant; called `GET /user` without displaying the token; refreshed the token; and revoked the grant, confirming a 401.
- **A person had to:** sign in to GitHub in the browser.
- **What we saw:**
  - There was no review or wait: the app worked as soon as it was registered.
  - "Expire user access tokens" is on by default: 8-hour access tokens plus a refresh token of about 6 months.
  - Each refresh immediately invalidated the previous access token. Reusing an old refresh token failed with a misleading `incorrect_client_credentials` error.
  - With no scopes, `GET /user/emails` returned 404, not 403.
  - The registration form now allows up to 10 redirect URIs, with an opt-in wildcard match.
  - The consent screen shows trust signals such as "Created less than a day ago".

**Live investigator, 5 December 2026.** Checks run against the production site:

| App | Result |
|---|---|
| Calendly | Found the exact “creating an OAuth app” page; quoted scopes, PKCE and the sandbox/production choice; AI cross-check confirmed |
| Webflow | Found the docs and auth reference; quoted scope and refresh-token guidance; AI-confirmed |
| Eventbrite | Found the API docs; AI-confirmed |
| Slack | AI-confirmed registration |
| Typeform, Dropbox (homepage only) | “Not confirmed”: their public HTML gave nothing usable, so the investigator says so rather than guessing |

**Bugs found and fixed while testing:**
- The Workers AI model had been retired by Cloudflare in May 2026, so every AI cross-check silently fell back to the page scan. We switched to `llama-3.3-70b-instruct-fp8-fast` and wrote a clearer prompt.
- Early nuance quotes picked up menu text, treated a vendor’s own “SOC 2” badge as a security-assessment requirement, and treated a passing “Marketplace” mention as review. Fixed, with regression tests.

The test suite has 48 tests. They cover library integrity, guide matching, the investigator (with injected fetch, no network), AI validation, quote quality, the Markdown export, the sign-in gate, sign-in session security, and a dedicated security suite.

**Security review, 5 December 2026.** Checked with unit tests and again against the live site:
- **Open redirect, found and fixed.** The post-sign-in `next` value accepted `/<tab>/evil.com`, which browsers resolve off-site. It now accepts only same-site paths with no control characters.
- **SSRF.** Redirects are followed one hop at a time, and every hop is re-checked for private, loopback, link-local, metadata, numeric-IP and `localhost` hosts. Live, `169.254.169.254`, `0x7f000001` and `127.1` are refused. Pages are read as a stream with a size cap.
- **Abuse.** The live investigator has a per-IP rate limit (about 10 a minute, enforced by Cloudflare) and a 2 KB request-body cap. Live, a 40-request burst received HTTP 429s.
- **Headers.** CSP (no third-party scripts except Cloudflare's analytics beacon), HSTS, `frame-ancestors 'none'`, nosniff, a strict referrer policy and COOP.

## What the sources support

- **Deep guides:** Microsoft and Salesforce claims were read on the live official pages (Microsoft Learn; Salesforce developer docs). Google, Slack, GitHub and Notion cite official pages per claim; two Google claims are first-hand tested.
- **Concise guides:** each links first-party documentation. Steps and difficulty are AuthPilot’s reading of those docs, labelled as such. On 5 December 2026 `scripts/verify-sources.ts` fetched all 95 source pages: 85 loaded and discuss authorization (titles checked by hand) and are labelled *From official source*. The other 10 are labelled *Official link · not checked*: Airtable, QuickBooks and Xero render with JavaScript; TikTok, eBay and Segment block automated requests; ServiceNow, Ramp, AWS and Rippling pages could not be confirmed. The check also caught four dead links (Gusto, Gorgias, NetSuite, Rippling), which were replaced.
- **No approval duration is ever invented.** Only Google’s published estimates, quoted per claim, appear.

## What remains uncertain

- Difficulty and effort are estimates everywhere except the Google basic-sign-in path.
- Whether Composio offers managed auth is not verified for most apps; guides say “Check catalog”.
- Live checks read public HTML only. JavaScript-rendered, login-gated or bot-blocking docs give thin answers, and a missing finding is not proof the requirement doesn’t exist.
- Google and GitHub have field tests. Slack was not field-tested because no Slack workspace was available. Sensitive-scope verification, Slack Marketplace, Microsoft publisher verification and Salesforce security review were not attempted, since each needs real accounts, a submission, or days of waiting.

## Reaching 100, and what comes next

The library reached 100 guides on 5 December 2026. Each concise guide is a typed data row (`lib/providers.ts`) checked by integrity tests, and every source link is checked by `scripts/verify-sources.ts`. The highest-value next steps:

1. Promote the most-requested concise guides to deep guides with claim-level quotes.
2. Field-test one provider per remaining pattern: Slack distribution, GitHub App, Microsoft multitenant, and an API-key-only provider.
3. Let a live result be promoted into a reviewed library guide.
