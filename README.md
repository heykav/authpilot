# AuthPilot

AuthPilot is a focused working slice of an OAuth onboarding intelligence layer for Composio. It helps a developer answer the question that generic setup docs usually skip: **which path applies to my app, what can block it, and which claims can I trust?**

## What works

- Four scope-aware guides for Google, Slack, GitHub and Notion.
- Managed-versus-custom auth recommendation for every provider.
- Branching setup paths instead of one generic checklist.
- Active setup effort separated from external approval waiting.
- Claim-level evidence status: verified, tested, estimated or unverified.
- Persistent checklist progress in the browser and shareable guide URLs.
- A keyless live investigation endpoint for an unfamiliar provider website. It fetches the entered public URL, detects OAuth/developer signals and candidate evidence links, records the actual fetch result, and leaves deeper claims unverified.

## Product decisions

1. **Decision before documentation.** Composio managed auth is the default. Custom OAuth is recommended only when branding, scopes, quota or provider policy requires it.
2. **Scopes change the path.** A Gmail restricted-scope app and a basic Google identity app cannot share one timeline.
3. **Waiting is not effort.** Provider review time is shown separately from developer work.
4. **Unknown is a product state.** The app never converts an absent source into a confident timeline.
5. **A real narrow agent beats a simulated broad one.** Without a search/LLM key, live research performs and reports a reproducible website investigation rather than playing fake progress messages.

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Production verification:

```bash
npm run build
npm run start
```

No secrets are required for the implemented slice. If this is extended with search or an LLM, keep keys server-side and add source-domain allowlisting, request budgets and an evidence review step.

## Architecture

- Next.js App Router + TypeScript
- Edge-compatible research route
- Native dashboard design (no runtime component library)
- Browser local storage for checklist/run persistence
- Static provider guides in `lib/guides.ts`

## Limitations

- The live investigator needs a provider domain or direct documentation URL; it does not perform general web search because no research API key was available.
- Candidate links are heuristics until reviewed. The result says so explicitly.
- Provider-console login, credential creation, CAPTCHA, email follow-up and approval submission remain human handoffs.
- Curated guides are a four-app sample, not the target 100-app library.
- Browser-local persistence is sufficient for the take-home slice but not multi-device collaboration. A production version would use D1/Postgres with authenticated workspaces and immutable evidence snapshots.
- The repository and production deployment depend on valid GitHub and Cloudflare sessions; no credential is included here.

## Evidence and research notes

Primary sources encoded in the product include Composio authentication docs, Google OAuth verification requirements/FAQ, Slack distribution and app-approval documentation, GitHub OAuth organization approval documentation, and Notion authorization documentation. Product estimates are labelled as estimates and are not provider SLAs.
