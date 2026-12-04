// Key facts for 15 widely used apps: verbatim sentences from each provider's official OAuth docs, fetched on
// 2026-12-05 and kept only after a person read them (the investigator's topic matcher proposed candidates).
// Only whitespace before punctuation was normalised.
export type KeyFact = { topic: string; quote: string; url: string };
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
 ]
};
