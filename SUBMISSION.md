# AuthPilot: APM Integrations take-home

**Live:** https://authpilot.krishnaanubhav.com · **Code:** https://github.com/heykav/authpilot

Type an app’s name or website and see what it takes to get a provider OAuth app ready. You get how hard it is, your hands-on effort, any approval wait, the blockers, whether Composio already provides the OAuth app, and which steps an agent can do versus a person. Every claim says where it came from.

## Try it in two minutes

1. **Field-tested:** [/guides/google](https://authpilot.krishnaanubhav.com/guides/google) and [/guides/github](https://authpilot.krishnaanubhav.com/guides/github). See “We tried it”.
2. **Deep and sourced:** [/guides/microsoft](https://authpilot.krishnaanubhav.com/guides/microsoft) and [/guides/salesforce](https://authpilot.krishnaanubhav.com/guides/salesforce).
3. **Concise, with quoted blockers:** [/guides/dropbox](https://authpilot.krishnaanubhav.com/guides/dropbox). The 50-user production deadline is quoted from Dropbox’s own docs.
4. **Live check of an app outside the library:** sign in with Google (free), then click Calendly, Webflow or Eventbrite, or type any app.
5. **For Composio’s team:** [/for-composio](https://authpilot.krishnaanubhav.com/for-composio) lists eight apps where Composio-managed OAuth is missing and the provider’s docs state a gate. [Decisions note](https://github.com/heykav/authpilot/blob/main/docs/DECISIONS.md).
6. **Evidence and known misses:** [/evidence](https://authpilot.krishnaanubhav.com/evidence).
7. **For agents:** [/llms.txt](https://authpilot.krishnaanubhav.com/llms.txt), [/api/guides](https://authpilot.krishnaanubhav.com/api/guides), `POST /api/research`.

## What’s in it

- **101 guides, each with the provider’s official icon.** 6 are deep guides with several setup paths and claim-level sources. 95 are starter guides built on official docs (their blockers are marked quoted or unconfirmed). 15 widely used apps add “Key facts from the docs”: verbatim sentences from their OAuth docs, read by a person.
- **Blockers with provenance.** In the concise guides, 54 of 101 blockers quote a sentence from an official page. The other 47 are marked “Our note · not confirmed in the docs”. Two blockers turned out to be wrong when checked against the docs (PagerDuty’s admin step, Personio’s attribute rule) and were corrected.
- **Composio status for every app.** Each guide was checked against Composio’s toolkit catalog on 5 Dec 2026:
  - 48 have Composio-managed OAuth.
  - 26 are listed, but you bring your own OAuth app.
  - 14 connect with keys or client credentials.
  - 1 (Amazon Selling Partner) has only a related toolkit.
  - 11 aren’t in the catalog.

  The “recommended start” on each guide follows from that check.
- **Live investigator.** It reads the site and its docs and follows auth links. It counts a review requirement only when a real sentence about apps states it, and it quotes requirements word for word. An AI cross-check is kept only if it quotes the pages exactly. Known apps return their library guide instead of a live guess. “Meta” asks which app you mean, “Slak” suggests Slack, and 32 well-known apps outside the library (Spotify, YouTube, Instagram…) start at their official docs instead of a `.com` guess.
- **Field tests.** Two were run end to end on 5 Dec 2026:
  - **Google:** an agent created the project, consent screen and client, then published and signed in.
  - **GitHub:** a real OAuth app, device-flow sign-in, refresh and revoke.

  Both pages record what the agent did, what a person had to do, and the surprises.

## Safety and limits

- **SSRF protection.** Every redirect hop is re-checked against private, loopback, link-local and metadata hosts. Pages are size-capped.
- **Headers.** Strict CSP, HSTS and `frame-ancestors 'none'`.
- **Static pages.** The home page and all 101 guides are served as prebuilt files, so a burst of traffic doesn’t hit the Worker’s CPU limit.
- **Limits, enforced on the server:**
  - about 10 checks a minute per IP;
  - library guides are open to everyone. Live checks need a free Google sign-in and then have no daily cap; a per-minute burst limiter stays on.

  Protections fail closed in production.
- **Google sign-in** is real (OAuth with PKCE, verified ID token, signed httpOnly cookie).

## What remains uncertain

- Difficulty and effort are estimates, except Google basic sign-in, which was tested.
- 47 concise-guide blockers are unconfirmed notes; X’s paid tiers and TikTok’s app review are the most important ones still unquoted.
- Live checks read public HTML only. Docs that render with JavaScript, need a login or block bots give thin answers, and a missing finding is not proof the requirement doesn’t exist.
- Only Google and GitHub are field-tested. Slack wasn’t, because no workspace was available.

## Next

1. Quote or retire the 47 unconfirmed notes, starting with the high-friction ones.
2. Field-test one app per pattern: Slack distribution, Microsoft multitenant, an API-key-only provider.
3. Re-run the Composio catalog check on a schedule.
