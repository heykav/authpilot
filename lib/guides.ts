import type { Category, Guide, Step } from "./guide-types.ts";
import { conciseGuides } from "./providers.ts";
import { matchGuide } from "./catalog.ts";
import { composioFor } from "./composio-catalog.ts";
import { keyFacts } from "./key-facts.ts";
export type { Category, Evidence, EvidenceStatus, Guide, Step } from "./guide-types.ts";
export { categories } from "./guide-types.ts";

// `a` = AuthPilot or your agent can prepare/check it. `h` = needs a person (a login, a submission, a recording).
const a = (text: string): Step => ({ text });
const h = (text: string): Step => ({ text, human: true });

const anchorGuides: Omit<Guide, "composio">[] = [
  {
    slug:"google", tier:"anchor", category:"Productivity", authType:"OAuth 2.0", name:"Google", domain:"console.cloud.google.com", hosts:["google.com","googleapis.com"], aliases:["google cloud","gmail","google workspace","google drive","google calendar","google oauth"], accent:"#4285F4", initials:"G", difficulty:"Hard", effort:"15 min (basic sign-in, tested) to 3 hours", wait:"None for basic sign-in (tested); 2 days to 6+ weeks with sensitive or restricted scopes", managed:true,
    decision:"Start managed unless you need your own brand, dedicated quota, or scopes outside Composio’s defaults.",
    summary:"Google is straightforward for basic identity scopes — we did it end to end in about 15 minutes — but the path branches sharply once an app requests sensitive or restricted user data.",
    scopeNote:"The scope set is the decision point: non-sensitive can avoid scope verification; sensitive adds review; restricted can add an annual security assessment.",
    fieldTest:{
      date:"2026-12-05",
      goal:"Ship real “Sign in with Google” (openid, email, profile) for AuthPilot itself, from an empty Google Cloud project to a working production sign-in.",
      outcome:"Worked. Production sign-in, consent and sign-out all succeeded on the first try. No Google review was needed for these basic scopes; total console time was roughly 15 minutes.",
      agentDid:["Created the Google Cloud project and the Google Auth Platform configuration (app name, support email, External audience, contact email)","Filled in Branding: home page, privacy policy and terms links, authorized domain","Created the Web application OAuth client with one exact redirect URI","Copied the client ID and secret straight into the app’s secret store without displaying them","Published the app to production and ran the full sign-in → consent → sign-out test"],
      humanDid:["Was already signed in to the Google account that owns the project (an agent should never type that password)","Agreed to the Google API Services User Data Policy — accepting terms is the account owner’s decision"],
      observations:[
        {kind:"worked",text:"With only openid, email and profile, Google’s Verification Center said verification is not required, and publishing to production took effect immediately."},
        {kind:"nuance",text:"“Publish app” stayed unavailable until the Branding page was completed. We had to add a home page, privacy policy and terms links, and an authorized domain — so have those pages live before you start."},
        {kind:"nuance",text:"Until branding is verified, Google’s sign-in screen shows your domain (“krishnaanubhav.com”), not your app name. Showing the app name needs a separate brand verification."},
        {kind:"nuance",text:"The app name and branding belong to the whole Cloud project, not to one OAuth client. Renaming would have changed the sign-in screen of another live product in the same project, so we created a separate project per product."},
        {kind:"nuance",text:"The client secret is shown once, at creation. Copy it into a secret store immediately; afterwards you can only create a new one."},
        {kind:"nuance",text:"The console warns settings can take “5 minutes to a few hours”; our new redirect URI worked within about 10 minutes."},
        {kind:"blocker",text:"A new project starts in Testing, where only listed test users can sign in. Until you publish, everyone else is blocked."}
      ]
    },
    paths:[
      {label:"Prototype",when:"Testing with a small set of named users",steps:[h("Create a Google Cloud project — one per product, because branding is project-wide"),h("Configure the OAuth consent screen in testing"),a("Pick the narrowest scopes and the named test users"),h("Create a Web application OAuth client and store the secret immediately (it is shown once)"),a("Register Composio’s exact callback URI and double-check it matches")]},
      {label:"Production · basic sign-in",when:"Public app that only needs openid, email and profile",steps:[a("Publish a home page, privacy policy and terms page on your domain"),a("Fill in Branding: home page, privacy, terms links and authorized domain"),h("Accept Google’s API Services User Data Policy"),h("Publish the app to production (no verification needed for these scopes)"),a("Run sign-in → consent → sign-out with a real account"),h("Optional: submit brand verification so users see your app name instead of your domain")]},
      {label:"Production · sensitive",when:"Public app requesting sensitive scopes",steps:[h("Complete brand configuration and domain verification"),h("Publish the app to production"),a("Draft the scope justifications"),h("Record an end-to-end demo video"),h("Submit for OAuth verification")]},
      {label:"Production · restricted",when:"Gmail or Drive restricted scopes",steps:[a("Complete the sensitive-scope requirements"),a("Confirm the use case is permitted"),h("Arrange the annual third-party security assessment"),a("Collect production data-handling evidence"),h("Submit and answer Google’s review questions")]}
    ],
    blockers:[
      {title:"Still in Testing",detail:"New projects start in Testing; anyone who isn’t a listed test user can’t sign in.",action:"Publish to production once Branding is complete (tested on 5 Dec 2026)."},
      {title:"Scope expansion resets work",detail:"Adding an unapproved sensitive or restricted scope can show users an unverified-app warning and trigger re-verification.",action:"Freeze the minimum production scope set before submission."},
      {title:"Brand evidence mismatch",detail:"The submitted app, consent screen, URLs and demo must represent the same production experience.",action:"Use a preflight checklist before recording the demo."}
    ],
    evidence:[
      {claim:"Google estimates brand verification at 2–3 business days, sensitive scope verification at 10 business days, and restricted scope verification at 6 weeks; estimates are not guaranteed.",source:"Google Cloud OAuth FAQ",url:"https://support.google.com/cloud/answer/13463817?hl=en",status:"verified"},
      {claim:"Restricted scopes require an annual security assessment by an empanelled assessor.",source:"Google verification requirements",url:"https://support.google.com/cloud/answer/13464321?hl=en",status:"verified"},
      {claim:"The developer must request the narrowest scopes needed and justify why narrower scopes do not work.",source:"Google verification requirements",url:"https://support.google.com/cloud/answer/13464321?hl=en",status:"verified"},
      {claim:"An app requesting only openid, email and profile was published to production with no verification step, and real users could sign in immediately.",source:"AuthPilot field test, 5 Dec 2026",status:"tested"},
      {claim:"Publishing required a completed Branding page; until brand verification, the sign-in screen shows the domain instead of the app name.",source:"AuthPilot field test, 5 Dec 2026",status:"tested"},
      {claim:"Hands-on setup effort is estimated from the documented configuration and evidence steps; it is not a provider SLA.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"slack", tier:"anchor", category:"Communication", authType:"OAuth 2.0", name:"Slack", domain:"api.slack.com/apps", hosts:["slack.com"], aliases:["slack app"], accent:"#4A154B", initials:"S", difficulty:"Moderate", effort:"1–2 hours", wait:"Workspace admin approval may apply; Marketplace review for commercial distribution (no timeline published)", managed:true,
    decision:"Use managed auth for a prototype. Choose your own Slack app when you need your own identity or scopes — and plan for the Slack Marketplace if you will distribute it commercially, because unlisted apps get a 1-request-per-minute limit on reading message history.",
    summary:"An internal Slack app is quick. Distributing to other companies’ workspaces means workspace-admin approval and, since 2025, the Slack Marketplace: unlisted commercial apps are throttled on conversations.history and conversations.replies.",
    scopeNote:"Bot and user token scopes are separate. Ask only for the methods and events your shipped features require.",
    paths:[
      {label:"Single workspace",when:"Internal app or controlled pilot",steps:[h("Create an app from scratch"),a("Add redirect URLs"),a("Choose bot and user scopes"),h("Install to a development workspace"),h("Copy credentials into a custom Composio auth config")]},
      {label:"Distributed",when:"Customers install across workspaces",steps:[h("Enable OAuth distribution"),a("Write the privacy and support information"),a("Test admin-restricted workspace behavior"),a("Check whether your features read message history (conversations.history / replies) — unlisted apps are limited to 1 request per minute"),h("Reach 10 active workspace installs, then submit to the Slack Marketplace")]}
    ],
    blockers:[{title:"Workspace admin approval",detail:"A workspace can restrict which apps members may install.",action:"Test the request-and-approval path, not only an owner install."},{title:"Rate limits for unlisted commercial apps",detail:"Since 29 May 2025, commercially distributed apps outside the Slack Marketplace get 1 request per minute (15 objects per request) on conversations.history and conversations.replies. Internal customer-built apps are not affected.",action:"If your agent reads channel history, plan for Marketplace approval before you distribute.",source:{url:"https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps/",quote:"The new rate limits will be updated to allow 1 request per minute and will return a maximum of 15 objects per request."}},{title:"Marketplace entry bar",detail:"The Slack Marketplace only reviews apps with at least 10 active workspace installations.",action:"Get 10 real installs (e.g. design partners) before you submit.",source:{url:"https://api.slack.com/changelog/2021-02-24-how-we-broke-your-slack-app",quote:"New submissions to the Slack Marketplace are now required to have a minimum of 10 active workspace installations in order to be reviewed."}}],
    evidence:[
      {claim:"Slack workspace owners can require app approval and control who manages approved apps.",source:"Slack security recommendations",url:"https://api.slack.com/help/articles/360001670528-Security-recommendations-for-approving-apps",status:"verified"},
      {claim:"Slack’s 2025 terms make the Marketplace the only channel for commercial distribution, and unlisted commercial apps are limited to 1 request per minute on conversations.history and conversations.replies; internal apps are not affected.",source:"Slack changelog, 29 May 2025 (checked 5 Dec 2026)",url:"https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps/",status:"verified"},
      {claim:"Slack’s changelog says the limit reaches existing installs of unlisted apps on 3 March 2026, and that Marketplace submissions need 10 active workspace installs.",source:"Slack platform changelog feed (checked 5 Dec 2026)",url:"https://api.slack.com/changelog/2021-02-24-how-we-broke-your-slack-app",status:"verified"},
      {claim:"Hands-on setup effort is an AuthPilot estimate, not a Slack review SLA.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"github", tier:"anchor", category:"Developer", authType:"OAuth 2.0 or GitHub App", name:"GitHub", domain:"github.com/settings/developers", hosts:["github.com"], aliases:["git hub"], accent:"#111827", initials:"GH", difficulty:"Easy", effort:"20–45 minutes", wait:"Usually none; org approval varies", managed:true,
    decision:"Managed auth is the fastest path. Use your own OAuth app for branding and dedicated client identity; consider a GitHub App for finer repository permissions.",
    summary:"A basic OAuth app can be registered quickly — we did it and signed in end to end with no review — but organization access restrictions and SAML sessions create customer-specific blockers.",
    scopeNote:"Classic OAuth scopes can be broad. GitHub Apps provide a different, finer-grained permission and installation model.",
    fieldTest:{
      date:"2026-12-05",
      goal:"Register a real GitHub OAuth app, sign a real account in through it, call the API, refresh the token and revoke it — using the smallest possible access (no scopes, public data only).",
      outcome:"Worked. Registration took a few minutes, there was no review or approval step, and the device-flow sign-in, API call, token refresh and revocation all worked — with a few surprises worth knowing (below).",
      agentDid:["Registered the OAuth app (name, homepage, one exact redirect URI, wildcard matching left off, device flow on)","Started the device flow using only the public client ID — no client secret was ever created","Entered the one-time device code and authorized the app for public data only","Exchanged the device code for a token and called GET /user, never displaying the token","Refreshed the token, checked the old one stopped working, then revoked the grant and confirmed the token returned 401"],
      humanDid:["Signed in to GitHub in the browser — an agent should never type that password"],
      observations:[
        {kind:"worked",text:"No review, verification or waiting: the app worked the moment it was registered, and the consent screen said “Public data only” for an app with no scopes."},
        {kind:"worked",text:"The device flow needs only the client ID, so an agent or CLI can sign users in without ever holding a client secret. GitHub does not create a secret until you ask for one."},
        {kind:"nuance",text:"“Expire user access tokens” was on by default. Tokens lasted 8 hours and came with a refresh token valid for about 6 months — so store and use refresh tokens from day one."},
        {kind:"nuance",text:"Each refresh immediately invalidated the previous access token (it returned 401), and reusing an old refresh token failed with a misleading “incorrect_client_credentials” error."},
        {kind:"nuance",text:"With no scopes, a private endpoint (GET /user/emails) returned 404, not 403. A missing scope can look like “not found”."},
        {kind:"nuance",text:"The form now accepts up to 10 redirect URIs, with an opt-in wildcard match that sends tokens to every subdomain and path — leave it off unless you control all of them."},
        {kind:"nuance",text:"The consent screen shows trust signals to users: “Not owned or operated by GitHub”, “Created less than a day ago”, “Fewer than 10 GitHub users”. A brand-new app looks unfamiliar; a logo and clear description help."}
      ]
    },
    paths:[{label:"OAuth app",when:"User-level authorization is appropriate",steps:[h("Register an OAuth app (leave wildcard redirect matching off)"),a("Set the homepage and exact callback URL"),a("Select the narrowest OAuth scopes"),a("Keep token expiry on and store refresh tokens; each refresh replaces the old access token"),h("Create a Composio custom auth config"),a("Test personal and organization access")]},{label:"Enterprise organizations",when:"Target customers enforce app restrictions or SAML",steps:[a("Document the organization-owner approval step"),a("Test with an active SAML session"),a("Explain the public-only fallback before approval"),h("Send the owner an admin-ready permissions summary")]}],
    blockers:[{title:"Organization restriction",detail:"An OAuth app may access only public organization resources until an owner approves it.",action:"Expose the owner-approval request as a launch dependency."},{title:"SAML session",detail:"Users in SAML-protected organizations may need an active SAML session during authorization.",action:"Include re-authorization troubleshooting in support guidance."}],
    evidence:[
      {claim:"Organization members can request owner approval for an OAuth app.",source:"GitHub Docs",url:"https://docs.github.com/en/account-and-profile/how-tos/organization-membership/requesting-organization-approval-for-oauth-apps",status:"verified"},
      {claim:"OAuth app access restrictions can limit an unapproved app to public organization resources.",source:"GitHub Docs",url:"https://docs.github.com/en/apps/oauth-apps/using-oauth-apps/authorizing-oauth-apps",status:"verified"},
      {claim:"A new OAuth app with no scopes worked immediately — registration, consent (“Public data only”) and API access — with no review step.",source:"AuthPilot field test, 5 Dec 2026",status:"tested"},
      {claim:"With token expiry on (the default), access tokens lasted 8 hours with a refresh token of about 6 months; refreshing invalidated the previous access token.",source:"AuthPilot field test, 5 Dec 2026",status:"tested"},
      {claim:"The setup effort is an AuthPilot estimate based on the documented registration flow.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"notion", tier:"anchor", category:"Productivity", authType:"OAuth 2.0 or internal token", name:"Notion", domain:"developers.notion.com", hosts:["notion.com","notion.so"], aliases:["notion workspace"], accent:"#111111", initials:"N", difficulty:"Moderate", effort:"30–90 minutes", wait:"Review only for public integrations", managed:true,
    decision:"Use managed auth for speed. Choose a public custom integration when users outside one workspace must authorize your branded app.",
    summary:"Internal integrations are quick; public OAuth requires a distribution setup, redirect URIs and a review-ready product surface.",
    scopeNote:"Notion capabilities and the pages users explicitly share both constrain effective access.",
    paths:[{label:"Internal",when:"One workspace or controlled use",steps:[h("Create an internal integration"),a("Select the capabilities you need"),h("Share target pages with the integration"),h("Use the token through the chosen auth config"),a("Verify least-privilege access")]},{label:"Public OAuth",when:"Many customers connect their workspaces",steps:[h("Convert or create a public integration"),a("Add redirect URIs and organization details"),a("Implement and test OAuth authorization"),a("Prepare the public integration information"),h("Submit for review when ready")]}],
    blockers:[{title:"Page not shared",detail:"A token alone does not grant access to every workspace page.",action:"Add an explicit page-sharing check to onboarding."}],
    evidence:[{claim:"Effective access depends on the integration capabilities and the pages a user shares with it.",source:"Notion authorization documentation",url:"https://developers.notion.com/docs/authorization",status:"verified"},{claim:"Effort and review timing are not stated provider SLAs and remain estimates/unknown.",source:"AuthPilot estimate",status:"estimated"}]
  },
  {
    slug:"microsoft", tier:"anchor", category:"Productivity", authType:"OAuth 2.0 / OpenID Connect (Microsoft Entra)", name:"Microsoft", domain:"entra.microsoft.com", hosts:["microsoft.com","microsoftonline.com","office.com","microsoft365.com","azure.com"], aliases:["microsoft 365","office 365","entra","entra id","azure ad","azure active directory","microsoft graph","outlook","teams","onedrive","sharepoint","azure"], accent:"#0078D4", initials:"MS", difficulty:"Hard", effort:"1–3 hours", wait:"No timeline published in the sources we checked; customer admin consent depends on each tenant", managed:false,
    decision:"Composio provides managed OAuth for Outlook, Teams and OneDrive (catalog checked 5 Dec 2026), so start there for those services. Register your own Entra app when you need your own branding, a verified publisher name, or permissions outside the managed defaults.",
    summary:"Registering a Microsoft Entra app is quick. The real work is who can consent: some permissions need a tenant admin, and a multitenant app that isn’t publisher-verified shows an “Unverified” label and can be blocked by customer policy.",
    scopeNote:"The permission you request decides the path: low-risk delegated permissions can be consented to by users; high-privilege or application permissions need an administrator.",
    paths:[
      {label:"Prototype · one tenant",when:"Your own organization or a controlled test tenant",steps:[h("Sign in to Microsoft Entra and register an application"),a("Choose “single tenant” for supported account types"),a("Pick the smallest set of delegated Microsoft Graph permissions"),h("Add a redirect URI and create a client secret or certificate"),a("Run the sign-in flow and confirm the consent prompt lists only those permissions")]},
      {label:"Production · many customer tenants",when:"Customers from other organizations connect your app",steps:[h("Register the app as multitenant"),a("Prepare consent text, privacy and terms links"),h("Complete publisher verification with a verified Microsoft AI Cloud Partner Program account"),a("Document which permissions need admin consent"),h("Send customers an admin-consent link where their tenant requires it")]},
      {label:"Admin-only access",when:"Application permissions or high-privilege scopes",steps:[a("List each application permission and why it is needed"),h("Ask a customer tenant administrator to grant admin consent"),a("Test with an account that has no admin rights to confirm the failure is clear"),h("Customer admin reviews and approves in their own tenant")]}
    ],
    blockers:[
      {title:"Admin consent",detail:"Some permissions, including high-privilege ones, cannot be consented to by an ordinary user; an administrator must grant consent.",action:"Separate admin-required permissions from user-consentable ones before onboarding customers."},
      {title:"Unverified publisher",detail:"A multitenant app that isn’t publisher-verified shows “Unverified” in the consent prompt, and risk-based step-up consent can stop users from consenting to newly registered ones.",action:"Start publisher verification early; it needs a verified Microsoft AI Cloud Partner Program account."},
      {title:"Microsoft-account registrations",detail:"An app registered with a personal Microsoft account cannot be publisher-verified.",action:"Register production apps with a Microsoft Entra work or school account."}
    ],
    evidence:[
      {claim:"Registering an app in Microsoft Entra establishes a trust relationship with the Microsoft identity platform, and the “supported account types” setting decides who can use it (single tenant or multitenant).",source:"Microsoft Learn: Register an application",url:"https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app",status:"verified"},
      {claim:"Depending on the permissions an application requires, an administrator may need to be the one who grants consent.",source:"Microsoft Learn: Overview of user and admin consent",url:"https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/user-admin-consent-overview",status:"verified"},
      {claim:"Authentication requests are prompted for admin consent when consent wasn’t granted and a high-privilege permission is requested.",source:"Microsoft Learn: Permissions and consent overview",url:"https://learn.microsoft.com/en-us/entra/identity-platform/permissions-consent-overview",status:"verified"},
      {claim:"If an app isn’t publisher-verified, the consent prompt shows “Unverified” instead of a publisher name.",source:"Microsoft Learn: Application consent experience",url:"https://learn.microsoft.com/en-us/entra/identity-platform/application-consent-experience",status:"verified"},
      {claim:"Publisher verification uses a verified Microsoft AI Cloud Partner Program account, and an app registered with a Microsoft account cannot be publisher-verified.",source:"Microsoft Learn: Publisher verification",url:"https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview",status:"verified"},
      {claim:"If risk-based step-up consent is enabled, users can’t consent to most newly registered multitenant apps that aren’t publisher-verified (Microsoft’s note dates this from November 2020).",source:"Microsoft Learn: Publisher verification",url:"https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview",status:"verified"},
      {claim:"Hands-on effort and difficulty are AuthPilot estimates. The pages we read state no approval or verification timeline, so none is claimed.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"salesforce", tier:"anchor", category:"CRM & Sales", authType:"OAuth 2.0 (external client apps; connected apps for existing integrations)", name:"Salesforce", domain:"developer.salesforce.com", hosts:["salesforce.com","force.com","my.salesforce.com"], aliases:["sfdc","salesforce crm","sales cloud","service cloud","salesforce platform","appexchange","agentexchange"], accent:"#00A1E0", initials:"SF", difficulty:"Hard", effort:"2–4 hours", wait:"Security review applies to AgentExchange distribution; no timeline in the sources we checked", managed:false,
    decision:"Composio provides managed OAuth for Salesforce (catalog checked 5 Dec 2026), so you can start there. Use your own Salesforce external client app when you need your own branding, scopes, or a defined distribution model. Salesforce recommends external client apps over connected apps.",
    summary:"Salesforce authorizes API access through OAuth 2.0 with an external client app. New connected apps are restricted as of Spring ’26, so new integrations should start from an external client app. Selling through AgentExchange adds a security review.",
    scopeNote:"The path depends on where the app runs: your own org, customer orgs you are invited into, or a listing that must pass Salesforce’s security review.",
    paths:[
      {label:"Prototype · your own org",when:"Developer Edition org or sandbox",steps:[h("Create a Developer Edition org or use a development sandbox"),a("Use the Salesforce CLI to log in and read the access token for first API calls"),h("Create an external client app and enable its OAuth settings"),a("Choose the OAuth flow and the narrowest scopes"),a("Test REST API calls with the returned access token")]},
      {label:"Customer orgs",when:"Customers connect their own Salesforce orgs",steps:[a("Decide the OAuth flow and write down every scope"),h("Create the external client app in your org and set callback URLs"),h("Customer administrator installs or approves the app in their org"),a("Optionally require DPoP to bind tokens to your client"),a("Test with an admin and with a standard user")]},
      {label:"AgentExchange distribution",when:"Managed packages or Platform API solutions sold to many customers",steps:[a("Read Salesforce’s current security review requirements"),a("Prepare the solution and documentation for review"),h("Submit the solution for the AgentExchange security review"),h("Respond to Salesforce’s review findings")]}
    ],
    blockers:[
      {title:"Connected app creation is restricted",detail:"Salesforce states that creating new connected apps is restricted as of Spring ’26; existing connected apps continue to work and external client apps are recommended.",action:"Build new integrations on external client apps; contact Salesforce Support if you must create a connected app."},
      {title:"Org-level approval",detail:"Customer orgs control which apps may be installed and used, so an admin step is normal.",action:"Ship an admin-ready summary of the app, scopes and flow."},
      {title:"Security review for distribution",detail:"Managed packages and Salesforce Platform API solutions on AgentExchange must pass Salesforce’s security review. The page we read gives no review duration.",action:"Plan the submission as its own workstream and do not promise a date."}
    ],
    evidence:[
      {claim:"To authorize a client application for REST API access, Salesforce uses an external client app or a connected app together with an OAuth 2.0 flow.",source:"Salesforce REST API Developer Guide: Authorization",url:"https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_oauth_and_connected_apps.htm",status:"verified"},
      {claim:"Creating connected apps is restricted as of Spring ’26; existing connected apps keep working, and Salesforce recommends external client apps instead.",source:"Salesforce REST API Developer Guide: Authorization",url:"https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_oauth_and_connected_apps.htm",status:"verified"},
      {claim:"DPoP (binding a token to the client) is optional and is enabled in the OAuth settings of the external client app or connected app.",source:"Salesforce REST API Developer Guide: Authorization",url:"https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_oauth_and_connected_apps.htm",status:"verified"},
      {claim:"The REST API quick start uses the Salesforce CLI to obtain an access token, and is meant to be done in a Developer Edition org or development sandbox.",source:"Salesforce REST API Developer Guide: Quick Start, Step Two",url:"https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/quickstart_oauth.htm",status:"verified"},
      {claim:"Managed packages, Salesforce Platform API solutions and Marketing Cloud Engagement API solutions must pass the AgentExchange security review to be distributed there. The page states no review duration.",source:"Salesforce ISVforce Guide: Security review",url:"https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packagingGuide/security_review_overview.htm",status:"verified"},
      {claim:"Hands-on effort and difficulty are AuthPilot estimates; no approval wait is claimed because the pages we read give none.",source:"AuthPilot estimate",status:"estimated"}
    ]
  }
];

// Composio status for anchors comes from the same catalog check as the concise guides, never from hand-set flags.
const anchors: Guide[] = anchorGuides.map((g) => { const composio = composioFor(g.slug); return { ...g, composio, managed: composio.kind === "managed" }; });
export const guides: Guide[] = [...anchors, ...conciseGuides].map((g) => (keyFacts[g.slug] ? { ...g, facts: keyFacts[g.slug] } : g));
export const anchorCount = anchorGuides.length;

export const guideBySlug = (slug: string) => guides.find((guide) => guide.slug === slug);

export { liveExamples } from "./catalog.ts";

/** Absolute precedence rule: any input that resolves to a curated guide goes to its page, never to the live investigator. */
export const knownGuidePath = (input: string | null | undefined): string | undefined => {
  const guide = input ? findGuide(input) : undefined;
  return guide ? `/guides/${guide.slug}` : undefined;
};

/** Matches an app name, alias, or a website on one of the guide's own domains. Anything else is "not in the library". */
export const findGuide = (query: string): Guide | undefined => matchGuide(guides, query);
