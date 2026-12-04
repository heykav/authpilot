// What Composio's own toolkit catalog says for each guide, read from docs.composio.dev/toolkits/<slug> on CHECKED.
// "managed" = the page says "Composio-managed OAuth available". A guide missing here had no toolkit page under the
// names we tried. Regenerate with the same check before relying on it later — the catalog changes.
export const COMPOSIO_CHECKED = "2026-12-05";
export type ComposioToolkit = { slug: string; managed: boolean; schemes: string[] };
export type ComposioEntry = { toolkits: ComposioToolkit[]; related?: string };
export const composioUrl = (slug: string) => `https://docs.composio.dev/toolkits/${slug}`;

export const composioCatalog: Record<string, ComposioEntry> = {
  "google": {"toolkits": [{"slug": "gmail", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}, {"slug": "googlecalendar", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}, {"slug": "googledrive", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}]},
  "spotify": {"toolkits": [{"slug": "spotify", "managed": false, "schemes": ["OAuth2"]}]},
  "slack": {"toolkits": [{"slug": "slack", "managed": true, "schemes": ["OAuth2"]}]},
  "github": {"toolkits": [{"slug": "github", "managed": true, "schemes": ["OAuth2"]}]},
  "notion": {"toolkits": [{"slug": "notion", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "microsoft": {"toolkits": [{"slug": "outlook", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}, {"slug": "microsoft_teams", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}, {"slug": "one_drive", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}]},
  "salesforce": {"toolkits": [{"slug": "salesforce", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}]},
  "atlassian": {"toolkits": [{"slug": "atlassian", "managed": false, "schemes": ["OAuth2"]}]},
  "asana": {"toolkits": [{"slug": "asana", "managed": true, "schemes": ["OAuth2"]}]},
  "trello": {"toolkits": [{"slug": "trello", "managed": true, "schemes": ["OAuth1"]}]},
  "monday": {"toolkits": [{"slug": "monday", "managed": true, "schemes": ["OAuth2"]}]},
  "clickup": {"toolkits": [{"slug": "clickup", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "airtable": {"toolkits": [{"slug": "airtable", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "linear": {"toolkits": [{"slug": "linear", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "figma": {"toolkits": [{"slug": "figma", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "dropbox": {"toolkits": [{"slug": "dropbox", "managed": true, "schemes": ["OAuth2"]}]},
  "box": {"toolkits": [{"slug": "box", "managed": true, "schemes": ["OAuth2"]}]},
  "docusign": {"toolkits": [{"slug": "docusign", "managed": false, "schemes": ["OAuth2"]}]},
  "hubspot": {"toolkits": [{"slug": "hubspot", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "pipedrive": {"toolkits": [{"slug": "pipedrive", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "zoho-crm": {"toolkits": [{"slug": "zoho", "managed": true, "schemes": ["OAuth2"]}]},
  "gitlab": {"toolkits": [{"slug": "gitlab", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "bitbucket": {"toolkits": [{"slug": "bitbucket", "managed": true, "schemes": ["OAuth2"]}]},
  "vercel": {"toolkits": [{"slug": "vercel", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "sentry": {"toolkits": [{"slug": "sentry", "managed": true, "schemes": ["OAuth2"]}]},
  "pagerduty": {"toolkits": [{"slug": "pagerduty", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "datadog": {"toolkits": [{"slug": "datadog", "managed": false, "schemes": ["OAuth2", "Bearer Token", "API Key"]}]},
  "zoom": {"toolkits": [{"slug": "zoom", "managed": true, "schemes": ["OAuth2"]}]},
  "discord": {"toolkits": [{"slug": "discord", "managed": true, "schemes": ["OAuth2"]}]},
  "twilio": {"toolkits": [{"slug": "twilio", "managed": false, "schemes": ["BASIC", "API Key", "S2S_OAUTH2"]}]},
  "zendesk": {"toolkits": [{"slug": "zendesk", "managed": true, "schemes": ["OAuth2"]}]},
  "intercom": {"toolkits": [{"slug": "intercom", "managed": true, "schemes": ["OAuth2"]}]},
  "mailchimp": {"toolkits": [{"slug": "mailchimp", "managed": true, "schemes": ["OAuth2"]}]},
  "klaviyo": {"toolkits": [{"slug": "klaviyo", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "linkedin": {"toolkits": [{"slug": "linkedin", "managed": true, "schemes": ["OAuth2"]}]},
  "quickbooks": {"toolkits": [{"slug": "quickbooks", "managed": true, "schemes": ["OAuth2"]}]},
  "xero": {"toolkits": [{"slug": "xero", "managed": false, "schemes": ["OAuth2"]}]},
  "stripe": {"toolkits": [{"slug": "stripe", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "paypal": {"toolkits": [{"slug": "paypal", "managed": false, "schemes": ["S2S_OAUTH2"]}]},
  "square": {"toolkits": [{"slug": "square", "managed": true, "schemes": ["OAuth2"]}]},
  "shopify": {"toolkits": [{"slug": "shopify", "managed": false, "schemes": ["OAuth2", "S2S_OAUTH2"]}]},
  "bigcommerce": {"toolkits": [{"slug": "bigcommerce", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "snowflake": {"toolkits": [{"slug": "snowflake", "managed": false, "schemes": ["OAuth2"]}]},
  "databricks": {"toolkits": [{"slug": "databricks", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "cloudflare": {"toolkits": [{"slug": "cloudflare", "managed": false, "schemes": ["API Key"]}]},
  "bamboohr": {"toolkits": [{"slug": "bamboohr", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "gusto": {"toolkits": [{"slug": "gusto", "managed": false, "schemes": ["OAuth2"]}]},
  "greenhouse": {"toolkits": [{"slug": "greenhouse", "managed": true, "schemes": ["OAuth2", "S2S_OAUTH2"]}]},
  "smartsheet": {"toolkits": [{"slug": "smartsheet", "managed": false, "schemes": ["OAuth2", "Bearer Token"]}]},
  "todoist": {"toolkits": [{"slug": "todoist", "managed": true, "schemes": ["OAuth2"]}]},
  "miro": {"toolkits": [{"slug": "miro", "managed": true, "schemes": ["OAuth2"]}]},
  "wrike": {"toolkits": [{"slug": "wrike", "managed": true, "schemes": ["OAuth2"]}]},
  "basecamp": {"toolkits": [{"slug": "basecamp", "managed": true, "schemes": ["OAuth2"]}]},
  "typeform": {"toolkits": [{"slug": "typeform", "managed": true, "schemes": ["OAuth2"]}]},
  "canva": {"toolkits": [{"slug": "canva", "managed": true, "schemes": ["OAuth2"]}]},
  "gong": {"toolkits": [{"slug": "gong", "managed": true, "schemes": ["OAuth2", "BASIC"]}]},
  "attio": {"toolkits": [{"slug": "attio", "managed": true, "schemes": ["OAuth2"]}]},
  "copper": {"toolkits": [{"slug": "copper", "managed": false, "schemes": ["API Key"]}]},
  "apollo": {"toolkits": [{"slug": "apollo", "managed": false, "schemes": ["API Key"]}]},
  "circleci": {"toolkits": [{"slug": "circleci", "managed": false, "schemes": ["API Key"]}]},
  "supabase": {"toolkits": [{"slug": "supabase", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "telegram": {"toolkits": [{"slug": "telegram", "managed": false, "schemes": ["API Key"]}]},
  "whatsapp": {"toolkits": [{"slug": "whatsapp", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "webex": {"toolkits": [{"slug": "webex", "managed": true, "schemes": ["OAuth2"]}]},
  "aircall": {"toolkits": [{"slug": "aircall", "managed": true, "schemes": ["OAuth2", "BASIC"]}]},
  "freshdesk": {"toolkits": [{"slug": "freshdesk", "managed": false, "schemes": ["API Key"]}]},
  "front": {"toolkits": [{"slug": "front", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "help-scout": {"toolkits": [{"slug": "help_scout", "managed": false, "schemes": ["OAuth2"]}]},
  "gorgias": {"toolkits": [{"slug": "gorgias", "managed": true, "schemes": ["OAuth2", "API Key"]}]},
  "servicenow": {"toolkits": [{"slug": "servicenow", "managed": false, "schemes": ["OAuth2", "BASIC", "S2S_OAUTH2"]}]},
  "facebook": {"toolkits": [{"slug": "facebook", "managed": true, "schemes": ["OAuth2"]}]},
  "x": {"toolkits": [{"slug": "twitter", "managed": false, "schemes": ["OAuth2"]}]},
  "reddit": {"toolkits": [{"slug": "reddit", "managed": true, "schemes": ["OAuth2"]}]},
  "pinterest": {"toolkits": [{"slug": "pinterest", "managed": true, "schemes": ["OAuth2"]}]},
  "tiktok": {"toolkits": [{"slug": "tiktok", "managed": false, "schemes": ["OAuth2"]}]},
  "sendgrid": {"toolkits": [{"slug": "sendgrid", "managed": false, "schemes": ["API Key"]}]},
  "plaid": {"toolkits": [{"slug": "plaid", "managed": false, "schemes": ["API Key"]}]},
  "freshbooks": {"toolkits": [{"slug": "freshbooks", "managed": true, "schemes": ["OAuth2"]}]},
  "netsuite": {"toolkits": [{"slug": "netsuite", "managed": false, "schemes": ["OAuth2"]}]},
  "brex": {"toolkits": [{"slug": "brex", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "ramp": {"toolkits": [{"slug": "ramp", "managed": false, "schemes": ["OAuth2"]}]},
  "amazon-seller": {"toolkits": [{"slug": "amazon", "managed": true, "schemes": ["OAuth2"]}], "related": "Composio’s Amazon toolkit — its page doesn’t say whether it covers the Selling Partner API"},
  "ebay": {"toolkits": [{"slug": "ebay", "managed": false, "schemes": ["S2S_OAUTH2"]}]},
  "wix": {"toolkits": [{"slug": "wix", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "mongodb-atlas": {"toolkits": [{"slug": "mongodb", "managed": false, "schemes": ["S2S_OAUTH2"]}]},
  "auth0": {"toolkits": [{"slug": "auth0", "managed": false, "schemes": ["OAuth2"]}]},
  "segment": {"toolkits": [{"slug": "segment", "managed": false, "schemes": ["API Key"]}]},
  "personio": {"toolkits": [{"slug": "personio", "managed": false, "schemes": ["S2S_OAUTH2"]}]},
  "lever": {"toolkits": [{"slug": "lever", "managed": false, "schemes": ["OAuth2", "API Key"]}]},
  "deel": {"toolkits": [{"slug": "deel", "managed": false, "schemes": ["OAuth2"]}]},
};

/** managed: Composio provides the OAuth app · own-app: Composio lists it but you register the OAuth app ·
 *  keys: Composio connects it with keys, tokens or client credentials — no user-facing OAuth app · related: only a broader toolkit · absent: not found. */
export type ComposioKind = "managed" | "own-app" | "keys" | "related" | "absent";
export type ComposioStatus = { kind: ComposioKind; toolkits: ComposioToolkit[]; note?: string };

export function composioFor(slug: string): ComposioStatus {
  const e = composioCatalog[slug];
  if (!e) return { kind: "absent", toolkits: [] };
  if (e.related) return { kind: "related", toolkits: e.toolkits, note: e.related };
  if (e.toolkits.some((t) => t.managed)) return { kind: "managed", toolkits: e.toolkits };
  if (e.toolkits.some((t) => t.schemes.some((s) => /oauth/i.test(s) && s !== "S2S_OAUTH2"))) return { kind: "own-app", toolkits: e.toolkits };
  return { kind: "keys", toolkits: e.toolkits };
}

const readable = (s: string) => ({ OAuth2: "OAuth 2.0", OAuth1: "OAuth 1.0a", S2S_OAUTH2: "server-to-server OAuth", BASIC: "basic auth", "API Key": "API keys", "Bearer Token": "bearer tokens" })[s] ?? s;
export const composioSchemes = (st: ComposioStatus) => [...new Set(st.toolkits.flatMap((t) => t.schemes.map(readable)))].join(", ");

export const composioShort: Record<ComposioKind, string> = {
  managed: "Managed OAuth available",
  "own-app": "Listed · bring your own OAuth app",
  keys: "Listed · keys or client credentials",
  related: "Related toolkit only",
  absent: "Not in the catalog",
};
