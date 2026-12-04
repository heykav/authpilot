export type Evidence = { claim: string; source: string; url?: string; status: "verified" | "estimated" | "tested" };
export type Step = { text: string; human?: boolean };
export type Guide = {
  slug: string; name: string; domain: string; hosts: string[]; aliases: string[]; accent: string; initials: string;
  difficulty: "Low" | "Medium" | "High"; effort: string; wait: string;
  managed: boolean; decision: string; summary: string; scopeNote: string;
  paths: { label: string; when: string; steps: Step[] }[];
  blockers: { title: string; detail: string; action: string }[];
  evidence: Evidence[];
};

// `a` = AuthPilot or your agent can prepare/check it. `h` = needs a person (a login, a submission, a recording).
const a = (text: string): Step => ({ text });
const h = (text: string): Step => ({ text, human: true });

export const guides: Guide[] = [
  {
    slug:"google", name:"Google", domain:"console.cloud.google.com", hosts:["google.com","googleapis.com"], aliases:["google cloud","gmail","google workspace","google drive","google calendar","google oauth"], accent:"#4285F4", initials:"G", difficulty:"High", effort:"1–3 hours", wait:"2 days–6+ weeks", managed:true,
    decision:"Start managed unless you need your own brand, dedicated quota, or scopes outside Composio’s defaults.",
    summary:"Google is straightforward for basic identity scopes, but the path branches sharply once an app requests sensitive or restricted user data.",
    scopeNote:"The scope set is the decision point: non-sensitive can avoid scope verification; sensitive adds review; restricted can add an annual security assessment.",
    paths:[
      {label:"Prototype",when:"Testing with a small set of named users",steps:[h("Create a Google Cloud project"),h("Configure the OAuth consent screen in testing"),a("Pick the narrowest scopes and the named test users"),h("Create a Web application OAuth client"),a("Register Composio’s exact callback URI and double-check it matches")]},
      {label:"Production · sensitive",when:"Public app requesting sensitive scopes",steps:[h("Complete brand configuration and domain verification"),h("Publish the app to production"),a("Draft the scope justifications"),h("Record an end-to-end demo video"),h("Submit for OAuth verification")]},
      {label:"Production · restricted",when:"Gmail or Drive restricted scopes",steps:[a("Complete the sensitive-scope requirements"),a("Confirm the use case is permitted"),h("Arrange the annual third-party security assessment"),a("Collect production data-handling evidence"),h("Submit and answer Google’s review questions")]}
    ],
    blockers:[
      {title:"Scope expansion resets work",detail:"Adding an unapproved sensitive or restricted scope can show users an unverified-app warning and trigger re-verification.",action:"Freeze the minimum production scope set before submission."},
      {title:"Brand evidence mismatch",detail:"The submitted app, consent screen, URLs and demo must represent the same production experience.",action:"Use a preflight checklist before recording the demo."}
    ],
    evidence:[
      {claim:"Google estimates brand verification at 2–3 business days, sensitive scope verification at 10 business days, and restricted scope verification at 6 weeks; estimates are not guaranteed.",source:"Google Cloud OAuth FAQ",url:"https://support.google.com/cloud/answer/13463817?hl=en",status:"verified"},
      {claim:"Restricted scopes require an annual security assessment by an empanelled assessor.",source:"Google verification requirements",url:"https://support.google.com/cloud/answer/13464321?hl=en",status:"verified"},
      {claim:"The developer must request the narrowest scopes needed and justify why narrower scopes do not work.",source:"Google verification requirements",url:"https://support.google.com/cloud/answer/13464321?hl=en",status:"verified"},
      {claim:"Hands-on setup effort is estimated from the documented configuration and evidence steps; it is not a provider SLA.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"slack", name:"Slack", domain:"api.slack.com/apps", hosts:["slack.com"], aliases:["slack app"], accent:"#4A154B", initials:"S", difficulty:"Medium", effort:"1–2 hours", wait:"Scope and distribution dependent", managed:true,
    decision:"Use managed auth for a prototype. Choose custom auth when you need your own Slack app identity, scopes, or commercial distribution.",
    summary:"Creating an internal Slack app is fast; cross-workspace distribution introduces workspace-admin approval and Marketplace policy branches.",
    scopeNote:"Bot and user token scopes are separate. Ask only for the methods and events your shipped features require.",
    paths:[
      {label:"Single workspace",when:"Internal app or controlled pilot",steps:[h("Create an app from scratch"),a("Add redirect URLs"),a("Choose bot and user scopes"),h("Install to a development workspace"),h("Copy credentials into a custom Composio auth config")]},
      {label:"Distributed",when:"Customers install across workspaces",steps:[h("Enable OAuth distribution"),a("Write the privacy and support information"),a("Test admin-restricted workspace behavior"),a("Check Slack’s current commercial distribution terms"),h("Submit to the Marketplace if required")]}
    ],
    blockers:[{title:"Workspace admin approval",detail:"A workspace can restrict which apps members may install.",action:"Test the request-and-approval path, not only an owner install."},{title:"Distribution policy",detail:"Commercial cross-workspace distribution may require Slack Marketplace compliance.",action:"Confirm the current terms before launch."}],
    evidence:[
      {claim:"Slack workspace owners can require app approval and control who manages approved apps.",source:"Slack security recommendations",url:"https://api.slack.com/help/articles/360001670528-Security-recommendations-for-approving-apps",status:"verified"},
      {claim:"Slack announced that commercially distributed apps must use the Slack Marketplace under its updated terms.",source:"Slack platform changelog",url:"https://api.slack.com/changelog/2021-02-24-how-we-broke-your-slack-app",status:"verified"},
      {claim:"Hands-on setup effort is an AuthPilot estimate, not a Slack review SLA.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"github", name:"GitHub", domain:"github.com/settings/developers", hosts:["github.com"], aliases:["git hub"], accent:"#111827", initials:"GH", difficulty:"Low", effort:"20–45 minutes", wait:"Usually none; org approval varies", managed:true,
    decision:"Managed auth is the fastest path. Use your own OAuth app for branding and dedicated client identity; consider a GitHub App for finer repository permissions.",
    summary:"A basic OAuth app can be registered quickly, but organization access restrictions and SAML sessions create customer-specific blockers.",
    scopeNote:"Classic OAuth scopes can be broad. GitHub Apps provide a different, finer-grained permission and installation model.",
    paths:[{label:"OAuth app",when:"User-level authorization is appropriate",steps:[h("Register an OAuth app"),a("Set the homepage and callback URL"),a("Select the narrowest OAuth scopes"),h("Create a Composio custom auth config"),a("Test personal and organization access")]},{label:"Enterprise organizations",when:"Target customers enforce app restrictions or SAML",steps:[a("Document the organization-owner approval step"),a("Test with an active SAML session"),a("Explain the public-only fallback before approval"),h("Send the owner an admin-ready permissions summary")]}],
    blockers:[{title:"Organization restriction",detail:"An OAuth app may access only public organization resources until an owner approves it.",action:"Expose the owner-approval request as a launch dependency."},{title:"SAML session",detail:"Users in SAML-protected organizations may need an active SAML session during authorization.",action:"Include re-authorization troubleshooting in support guidance."}],
    evidence:[
      {claim:"Organization members can request owner approval for an OAuth app.",source:"GitHub Docs",url:"https://docs.github.com/en/account-and-profile/how-tos/organization-membership/requesting-organization-approval-for-oauth-apps",status:"verified"},
      {claim:"OAuth app access restrictions can limit an unapproved app to public organization resources.",source:"GitHub Docs",url:"https://docs.github.com/en/apps/oauth-apps/using-oauth-apps/authorizing-oauth-apps",status:"verified"},
      {claim:"The setup effort is an AuthPilot estimate based on the documented registration flow.",source:"AuthPilot estimate",status:"estimated"}
    ]
  },
  {
    slug:"notion", name:"Notion", domain:"developers.notion.com", hosts:["notion.com","notion.so"], aliases:["notion workspace"], accent:"#111111", initials:"N", difficulty:"Medium", effort:"30–90 minutes", wait:"Review only for public integrations", managed:true,
    decision:"Use managed auth for speed. Choose a public custom integration when users outside one workspace must authorize your branded app.",
    summary:"Internal integrations are quick; public OAuth requires a distribution setup, redirect URIs and a review-ready product surface.",
    scopeNote:"Notion capabilities and the pages users explicitly share both constrain effective access.",
    paths:[{label:"Internal",when:"One workspace or controlled use",steps:[h("Create an internal integration"),a("Select the capabilities you need"),h("Share target pages with the integration"),h("Use the token through the chosen auth config"),a("Verify least-privilege access")]},{label:"Public OAuth",when:"Many customers connect their workspaces",steps:[h("Convert or create a public integration"),a("Add redirect URIs and organization details"),a("Implement and test OAuth authorization"),a("Prepare the public integration information"),h("Submit for review when ready")]}],
    blockers:[{title:"Page not shared",detail:"A token alone does not grant access to every workspace page.",action:"Add an explicit page-sharing check to onboarding."}],
    evidence:[{claim:"Effective access depends on the integration capabilities and the pages a user shares with it.",source:"Notion authorization documentation",url:"https://developers.notion.com/docs/authorization",status:"verified"},{claim:"Effort and review timing are not stated provider SLAs and remain estimates/unknown.",source:"AuthPilot estimate",status:"estimated"}]
  }
];

export const guideBySlug = (slug: string) => guides.find((guide) => guide.slug === slug);

const clean = (value: string) =>
  value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0].replace(/\s+/g, " ");

/** Live-check chips: human label plus an explicit canonical site, so a bare name is never guessed (linear.com is not Linear). */
export const liveExamples = [
  { label: "Linear", target: "https://linear.app" },
  { label: "HubSpot", target: "https://hubspot.com" },
  { label: "Asana", target: "https://asana.com" },
] as const;

/** Matches an app name, alias, or a website on one of the guide's own domains. Anything else is "not in the library". */
export function findGuide(query: string): Guide | undefined {
  const q = clean(query);
  if (!q) return undefined;
  return guides.find((guide) => {
    if (q === guide.slug || q === guide.name.toLowerCase() || guide.aliases.includes(q)) return true;
    return q.includes(".") && guide.hosts.some((host) => q === host || q.endsWith(`.${host}`));
  });
}
