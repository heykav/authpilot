# Directory listings: prepared, not submitted

Nothing in this folder has been submitted anywhere. No accounts were created. Each entry needs the owner's approval
before anyone submits it. Directory rules change, so confirm the current form and terms on each site before submitting.

## Shared listing text

- **Name:** AuthPilot
- **URL:** https://authpilot.krishnaanubhav.com
- **Source:** https://github.com/heykav/authpilot
- **One line (under 100 characters):** OAuth setup guides for AI-agent developers, with every blocker quoted or flagged.
- **Short description (about 50 words):** AuthPilot tells you what it takes to get a provider OAuth app ready for an AI agent: difficulty, effort, approval wait, blockers and whether Composio already provides the app. 101 guides; blockers either quote the provider's own docs or are marked unconfirmed. Free, read-only JSON and Markdown API, plus an llms.txt.
- **Tags:** oauth, authentication, ai-agents, developer-tools, api-integration, llms-txt
- **Machine-readable entry points:** `/llms.txt`, `/api/guides`, `/api/guides/{slug}/markdown`, `/openapi.json` (added in this PR; live only after the owner deploys).
- **Pricing:** free. Library guides need no account; live checks need a free Google sign-in.

Every number above comes from the repo (`SUBMISSION.md`, `lib/`). Update them if the library changes before submitting.

## Directories, in suggested order

| # | Directory | What it lists | Ready? | Owner steps |
|---|-----------|---------------|--------|-------------|
| 1 | llms.txt directories, e.g. directory.llmstxt.cloud and llmstxt.site | Sites that publish `/llms.txt` | Yes: `/llms.txt` is live | Open the site's submit form, give the site URL and the llms.txt URL, paste the one-line description. |
| 2 | APIs.guru OpenAPI directory (github.com/APIs-guru/openapi-directory) | Public APIs with an OpenAPI description | After deploy: needs `/openapi.json` live | Deploy this PR, check `https://authpilot.krishnaanubhav.com/openapi.json` loads, then follow the repo's contribution guide (usually an issue or PR with the spec URL). |
| 3 | GitHub repository topics on heykav/authpilot | GitHub topic search | Yes | Repo page → About → gear icon → add the tags above. Not a directory submission, but free discovery. |
| 4 | Official MCP Registry (registry.modelcontextprotocol.io) | MCP servers | **No** | AuthPilot has no MCP server today, so there is nothing to register. See "MCP directories" below. |
| 5 | Smithery, Glama, PulseMCP, mcp.so | MCP servers | **No** | Same: these list MCP servers. |

## MCP directories (blocked until there is an MCP server)

The MCP directories list servers that speak the Model Context Protocol. AuthPilot exposes a plain HTTP API, not MCP.
Listing it there would be inaccurate. To become eligible, AuthPilot would need a small remote MCP endpoint (for example
`/mcp`) with read-only tools that wrap the existing API:

- `list_guides` → `GET /api/guides`
- `get_guide(slug)` → `GET /api/guides/{slug}/markdown`
- `resolve_app(target)` → `POST /api/research` (library matches only; live checks need sign-in)

That is a product decision and a deploy, so it is left for the owner. `server.json.draft` in this folder is a starting
point for the official registry once such an endpoint exists; its field names follow the registry's published schema
as the owner should re-check on the day, and it must not be published before the endpoint is live.
