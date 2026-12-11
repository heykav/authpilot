// Key facts for 39 apps: verbatim sentences from each provider's official OAuth docs. The first 15 were fetched on
// 2026-12-05; the 24 marked `retrieved: "2026-12-11"` were fetched on that date from pages already in lib/source-checks.ts.
// The 2026-12-05 set was kept after a person read them. The 2026-12-11 set was selected by an AI assistant (Claude) from
// candidates a topic matcher proposed, each checked to appear word for word in the fetched page; the owner should spot-check
// them before relying on them.
// Only whitespace before punctuation was normalised.
export type KeyFact = { topic: string; quote: string; url: string; /** ISO date the page was fetched; defaults to KEY_FACTS_CHECKED. */ retrieved?: string };
export const KEY_FACTS_CHECKED = "2026-12-05";
export const keyFacts: Record<string, KeyFact[]> = {
 "hubspot": [
  {
   "topic": "Review",
   "quote": "Please note: Any app designed for installation by multiple HubSpot accounts or listing on the HubSpot Marketplace must use OAuth.",
   "url": "https://developers.hubspot.com/docs/api/working-with-oauth"
  },
  {
   "topic": "Token lifetime",
   "quote": "Please note: The access token will expire after the number of seconds given in the expires_in field of the response, currently 30 minutes.",
   "url": "https://developers.hubspot.com/docs/api/oauth-quickstart-guide"
  }
 ],
 "zoom": [
  {
   "topic": "PKCE",
   "quote": "If your app has no backend server, use PKCE with a public client ID instead.",
   "url": "https://developers.zoom.us/docs/integrations/oauth/"
  },
  {
   "topic": "Refresh tokens",
   "quote": "You should always use the latest refresh token for the next refresh request.",
   "url": "https://developers.zoom.us/docs/integrations/oauth/"
  },
  {
   "topic": "Scopes",
   "quote": "If this is the user's first time authorizing your app, or if you've updated scopes or webhook settings, Zoom will prompt the user to authorize again before issuing a new authorization code.",
   "url": "https://developers.zoom.us/docs/integrations/oauth/"
  }
 ],
 "dropbox": [
  {
   "topic": "User cap",
   "quote": "Your app then functions the same as any production status app except that it can only be linked with up to 500 total Dropbox users.",
   "url": "https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide"
  },
  {
   "topic": "Testing",
   "quote": "You can enable a limited number of other accounts to also be connected to your app while it’s still in development mode.",
   "url": "https://www.dropbox.com/developers/reference/developer-guide"
  },
  {
   "topic": "Token lifetime",
   "quote": "Dropbox access tokens are short lived, and will expire after a short period of time.",
   "url": "https://www.dropbox.com/developers/reference/oauth-guide"
  },
  {
   "topic": "Review",
   "quote": "Requesting more scope and content access than required may result in end users not accepting your OAuth request and could impact your app review process.",
   "url": "https://www.dropbox.com/developers/reference/oauth-guide"
  }
 ],
 "atlassian": [
  {
   "topic": "Review",
   "quote": "Note, you don't need an informative Atlassian Marketplace listing to submit your integration for approval.",
   "url": "https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/"
  },
  {
   "topic": "Admins",
   "quote": "Organization admins and site administrators can see who authorized the app and when on the Connected apps page at admin.atlassian.com.",
   "url": "https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/"
  },
  {
   "topic": "Refresh tokens",
   "quote": "Use a refresh token to get another access token and refresh token pair.",
   "url": "https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/"
  }
 ],
 "linkedin": [
  {
   "topic": "Access",
   "quote": "The scopes available to your app depend on which Products or Partner Programs your app has access to.",
   "url": "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow"
  }
 ],
 "discord": [
  {
   "topic": "PKCE",
   "quote": "Any application can use none for an authorization code exchange, as long as the request includes an S256 PKCE code_verifier.",
   "url": "https://discord.com/developers/docs/topics/oauth2"
  },
  {
   "topic": "Rate limits",
   "quote": "Bots have an entirely separate set of rate limits.",
   "url": "https://discord.com/developers/docs/topics/oauth2"
  }
 ],
 "asana": [
  {
   "topic": "Scopes",
   "quote": "(OAuth) Permission scopes: You'll need to specify which OAuth scopes your app can request during this registration step.",
   "url": "https://developers.asana.com/docs/oauth"
  },
  {
   "topic": "Redirect URL",
   "quote": "If either the client_id or redirect_uri do not match, the user will simply see a plain-text error.",
   "url": "https://developers.asana.com/docs/oauth"
  }
 ],
 "stripe": [
  {
   "topic": "Scopes",
   "quote": "Starting in June 2021, Platforms using OAuth with read_write scope won’t be able to connect to accounts that are controlled by another platform.",
   "url": "https://docs.stripe.com/connect/oauth-reference"
  },
  {
   "topic": "Refresh tokens",
   "quote": "When using a refresh token to request an access token, you can use either a test or live API key to obtain a test or live access token respectively.",
   "url": "https://docs.stripe.com/connect/oauth-reference"
  }
 ],
 "shopify": [
  {
   "topic": "Scopes",
   "quote": "Call the GraphQL Admin API as an installed app, limited to the access scopes a merchant approved.",
   "url": "https://shopify.dev/docs/apps/build/authentication-authorization"
  }
 ],
 "square": [
  {
   "topic": "Token lifetime",
   "quote": "Square OAuth access tokens expire after 30 days.",
   "url": "https://developer.squareup.com/docs/oauth-api/overview"
  },
  {
   "topic": "PKCE",
   "quote": "Refresh tokens obtained using the PKCE flow are single-use tokens and expire after 90 days.",
   "url": "https://developer.squareup.com/docs/oauth-api/overview"
  },
  {
   "topic": "Testing",
   "quote": "For testing purposes using the Square Sandbox, you can use HTTP with localhost.",
   "url": "https://developer.squareup.com/docs/oauth-api/overview"
  }
 ],
 "pipedrive": [
  {
   "topic": "Token lifetime",
   "quote": "refresh_token will expire if it isn't used in 60 days.",
   "url": "https://pipedrive.readme.io/docs/marketplace-oauth-authorization"
  },
  {
   "topic": "Testing",
   "quote": "Request a developer sandbox account to get access to the Developer Hub.",
   "url": "https://pipedrive.readme.io/docs/marketplace-app-approval-process"
  }
 ],
 "x": [
  {
   "topic": "PKCE",
   "quote": "By default, the access token you create through the Authorization Code Flow with PKCE will only stay valid for two hours unless you’ve used the offline.access scope.",
   "url": "https://docs.x.com/resources/fundamentals/authentication/oauth-2-0/authorization-code"
  }
 ],
 "clickup": [
  {
   "topic": "Admins",
   "quote": "Only Workspace owners or admins can create OAuth apps.",
   "url": "https://developer.clickup.com/docs/authentication"
  },
  {
   "topic": "Token lifetime",
   "quote": "The access token currently does not expire.",
   "url": "https://developer.clickup.com/docs/authentication"
  }
 ],
 "pinterest": [
  {
   "topic": "Token lifetime",
   "quote": "Refresh your access token before it expires-–within 30 days (2592000 seconds) after it is issued–-to ensure uninterrupted access for your app users.",
   "url": "https://developers.pinterest.com/docs/getting-started/authentication-and-scopes/"
  },
  {
   "topic": "Redirect URL",
   "quote": "Redirect URI used during registration, which must match exactly.",
   "url": "https://developers.pinterest.com/docs/getting-started/authentication-and-scopes/"
  }
 ],
 "gitlab": [
  {
   "topic": "PKCE",
   "quote": "GitLab supports the following authorization flows: Authorization code with Proof Key for Code Exchange (PKCE): Most secure.",
   "url": "https://docs.gitlab.com/api/oauth2/"
  },
  {
   "topic": "Redirect URL",
   "quote": "The redirect_uri must match the redirect_uri used in the original authorization request.",
   "url": "https://docs.gitlab.com/api/oauth2/"
  }
 ],

 "monday": [
  {
   "topic": "Redirect URL",
   "quote": "The redirect_uri in an authorization request must exactly match one of your registered URLs.",
   "url": "https://developer.monday.com/apps/docs/oauth",
   "retrieved": "2026-12-11"
  },
  {
   "topic": "Scopes",
   "quote": "Adding scopes later requires a new app version, and users must approve the new scopes.",
   "url": "https://developer.monday.com/apps/docs/oauth",
   "retrieved": "2026-12-11"
  }
 ],
 "linear": [
  {
   "topic": "Token lifetime",
   "quote": "The access token is valid for 24 hours and will need to be refreshed when it expires.",
   "url": "https://linear.app/developers/oauth-2-0-authentication",
   "retrieved": "2026-12-11"
  },
  {
   "topic": "Refresh tokens",
   "quote": "A successful refresh returns a new access token and refresh token, with a new 30-day refresh-token lifetime.",
   "url": "https://linear.app/developers/oauth-2-0-authentication",
   "retrieved": "2026-12-11"
  }
 ],
 "docusign": [
  {
   "topic": "Token lifetime",
   "quote": "It provides an access token with a lifetime of eight hours by default.",
   "url": "https://developers.docusign.com/platform/auth/authcode/",
   "retrieved": "2026-12-11"
  },
  {
   "topic": "PKCE",
   "quote": "You can optionally include a Proof Key for Code Exchange (PKCE) challenge to add an additional layer of security.",
   "url": "https://developers.docusign.com/platform/auth/authcode/",
   "retrieved": "2026-12-11"
  }
 ],
 "salesloft": [
  {
   "topic": "Refresh tokens",
   "quote": "Upon receipt of a refresh token, all old refresh tokens are revoked.",
   "url": "https://developers.salesloft.com/docs/platform/api-basics/oauth-authentication/",
   "retrieved": "2026-12-11"
  }
 ],
 "bitbucket": [
  {
   "topic": "Refresh tokens",
   "quote": "A refresh token which is not used to generate an access token will expire after 3 months.",
   "url": "https://developer.atlassian.com/cloud/bitbucket/oauth-2/",
   "retrieved": "2026-12-11"
  }
 ],
 "klaviyo": [
  {
   "topic": "Token lifetime",
   "quote": "Access tokens are valid for 1 hour (this is subject to change).",
   "url": "https://developers.klaviyo.com/en/docs/set_up_oauth",
   "retrieved": "2026-12-11"
  },
  {
   "topic": "Review",
   "quote": "Doing so will help you meet our requirement of 5 active installs if you plan to submit your app to Klaviyo's App Marketplace.",
   "url": "https://developers.klaviyo.com/en/docs/set_up_oauth",
   "retrieved": "2026-12-11"
  }
 ],
 "snowflake": [
  {
   "topic": "PKCE",
   "quote": "PKCE can be used to lessen the possibility of an authorization code interception attack, and is suitable for clients that might not be able to fully keep the client secret secure.",
   "url": "https://docs.snowflake.com/en/user-guide/oauth-custom",
   "retrieved": "2026-12-11"
  }
 ],
 "databricks": [
  {
   "topic": "Token lifetime",
   "quote": "Each access token is valid for one hour, after which a new token is automatically requested.",
   "url": "https://docs.databricks.com/en/dev-tools/auth/oauth-u2m.html",
   "retrieved": "2026-12-11"
  }
 ],
 "bamboohr": [
  {
   "topic": "Redirect URL",
   "quote": "Make sure the Redirect URI you use in your requests exactly matches the one you registered — even small differences (such as an extra slash or capitalization change) can cause authentication errors.",
   "url": "https://documentation.bamboohr.com/docs/getting-started",
   "retrieved": "2026-12-11"
  }
 ],
 "smartsheet": [
  {
   "topic": "Token lifetime",
   "quote": "Note: Access tokens expire after 604799 seconds, which is approximately 7 days.",
   "url": "https://developers.smartsheet.com/api/smartsheet/guides/advanced-topics/oauth",
   "retrieved": "2026-12-11"
  }
 ],
 "todoist": [
  {
   "topic": "Token lifetime",
   "quote": "Access tokens issued to these applications expire one hour after they are issued, and clients must exchange the refresh token for a new access token to continue making requests.",
   "url": "https://developer.todoist.com/guides/#authorization",
   "retrieved": "2026-12-11"
  },
  {
   "topic": "Refresh tokens",
   "quote": "Always store the latest refresh token from each response.",
   "url": "https://developer.todoist.com/guides/#authorization",
   "retrieved": "2026-12-11"
  }
 ],
 "miro": [
  {
   "topic": "Token lifetime",
   "quote": "By default, an access token is valid for 60 minutes and includes a refresh token that remains valid for 60 days.",
   "url": "https://developers.miro.com/docs/getting-started-with-oauth",
   "retrieved": "2026-12-11"
  }
 ],
 "wrike": [
  {
   "topic": "Redirect URL",
   "quote": "Redirect URI should comply with OAuth2 standard requirements and utilize HTTPS protocol.",
   "url": "https://developers.wrike.com/oauth-20-authorization/",
   "retrieved": "2026-12-11"
  }
 ],
 "basecamp": [
  {
   "topic": "Token lifetime",
   "quote": "Use them to request a new access token when it expires (2 week lifetime, currently).",
   "url": "https://github.com/basecamp/api/blob/master/sections/authentication.md",
   "retrieved": "2026-12-11"
  }
 ],
 "typeform": [
  {
   "topic": "Refresh tokens",
   "quote": "NOTE: For security purposes, the refresh procedure will invalidate the old refresh token.",
   "url": "https://www.typeform.com/developers/get-started/applications/",
   "retrieved": "2026-12-11"
  }
 ],
 "outreach": [
  {
   "topic": "Token lifetime",
   "quote": "We do not impose any arbitrary block to enforce fair usage but we expire the grant provided by users and revoke all tokens, so users need to re-authorize the app once in a while.",
   "url": "https://developers.outreach.io/api/oauth/",
   "retrieved": "2026-12-11"
  }
 ],
 "attio": [
  {
   "topic": "Admins",
   "quote": "If your app is not installed yet, a workspace member who is not an admin can send an install request, which a workspace admin must approve.",
   "url": "https://docs.attio.com/rest-api/guides/authentication",
   "retrieved": "2026-12-11"
  }
 ],
 "heroku": [
  {
   "topic": "Token lifetime",
   "quote": "Personal direct-authorization tokens don’t expire, but team-owned direct authorizations expire after one year.",
   "url": "https://devcenter.heroku.com/articles/oauth",
   "retrieved": "2026-12-11"
  }
 ],
 "circleci": [
  {
   "topic": "Token lifetime",
   "quote": "You receive an email 30 days, 15 days, seven days, and one day before the token expires.",
   "url": "https://circleci.com/docs/managing-api-tokens/",
   "retrieved": "2026-12-11"
  }
 ],
 "front": [
  {
   "topic": "Token lifetime",
   "quote": "The access token expires in 60 minutes, and the refresh token in 6 months.",
   "url": "https://dev.frontapp.com/docs/oauth",
   "retrieved": "2026-12-11"
  }
 ],
 "reddit": [
  {
   "topic": "Refresh tokens",
   "quote": "If your app requires access after that time, it must request a refresh token by including duration=permanent with the authorization request (see above).",
   "url": "https://github.com/reddit-archive/reddit/wiki/OAuth2",
   "retrieved": "2026-12-11"
  }
 ],
 "freshbooks": [
  {
   "topic": "Refresh tokens",
   "quote": "Refresh Tokens live forever, but are one-time-use, and only one Refresh Token can be alive at any time per user per application.",
   "url": "https://www.freshbooks.com/api/authentication",
   "retrieved": "2026-12-11"
  }
 ],
 "netsuite": [
  {
   "topic": "Redirect URL",
   "quote": "Important: The redirect URI must be configured as either the https:// scheme or a custom URL scheme (for example, myapp://callback).",
   "url": "https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157771733782.html",
   "retrieved": "2026-12-11"
  }
 ],
 "spotify": [
  {
   "topic": "Refresh tokens",
   "quote": "Refreshing an access token does not extend the refresh token's lifetime.",
   "url": "https://developer.spotify.com/documentation/web-api/concepts/authorization",
   "retrieved": "2026-12-11"
  }
 ]
};
