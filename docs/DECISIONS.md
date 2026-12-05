# Decisions

Why AuthPilot is built the way it is, and what was cut.

## What it is for
Composio's integrations team needs to know, for any app, what it takes to get a provider OAuth app ready: how hard, how much hands-on work, how long any approval takes, and who has to do each step. AuthPilot answers that in one page per app, and shows where each claim came from.

## Decisions
1. **A reviewed library first, live research second.** 101 guides cover the apps people ask for most, so those answers are consistent and sourced. Anything else gets a live check that reads the public docs. A known app never gets a live guess.
2. **Every claim carries its provenance.** A blocker is either quoted from an official page or labelled "Our note · not confirmed in the docs". 54 of 101 starter blockers are quoted; 47 are not, and the UI says so. Two blockers were wrong when checked and were corrected.
3. **No invented timelines.** None of the providers I checked publish how long review takes, so the app says "not confirmed" instead of a number of days.
4. **Composio status comes from Composio's own catalog,** checked on 5 Dec 2026 for all 101 apps, not from memory.
5. **Static pages.** The home page and all guides are prebuilt and served as files, so a traffic burst cannot hit the Worker's CPU limit. The home page is about 23 KB compressed, so I did not lazy-load the catalog.
6. **Live checks need a Google sign-in, then have no daily cap.** An open anonymous endpoint that runs AI and fetches arbitrary sites is the part most worth protecting. The library stays open to everyone. A per-minute limiter (10 per 60 s per IP) stays on as the abuse guard. If cost becomes a problem, a daily cap is a small change.
7. **Safety:** every redirect hop is re-checked against private and metadata hosts, pages are size-capped, the CSP is strict, and OAuth responses are `private, no-store`.
8. **Honest accuracy.** The live checker was tested on 30 apps whose answers we know. It finds the right docs page for all of them but finds the review step for fewer than half of the apps that have one. That is published on /evidence, with the apps it got wrong.

## What was cut or left out
- **OAuth change radar** (a weekly diff of provider docs): good idea, not built. No claim in the app depends on it.
- **MCP endpoint and stack planner:** not built. `llms.txt` and the JSON API cover agent access.
- **More field tests:** only Google and GitHub were run end to end. Slack, Microsoft multi-tenant and an API-key-only provider are next.
- **The 47 unconfirmed blockers:** to be quoted or retired, high-friction ones first.
- **Live checks of JavaScript-rendered docs:** the checker reads public HTML only, so those give thin answers.
