// Well-known apps that are NOT in the library, with their official developer-docs page (each fetched and confirmed to
// discuss authorization on 2026-12-05). A live check of one of these names starts at its docs instead of guessing
// <name>.com, and the name is never "corrected" to a similar library app (Spotify is not a typo of Shopify).
export const portals: Record<string, { name: string; docs: string }> = {
  "activecampaign": { name: "ActiveCampaign", docs: "https://developers.activecampaign.com/reference/authentication" },
  "brevo": { name: "Brevo", docs: "https://developers.brevo.com/docs/getting-started" },
  "close": { name: "Close", docs: "https://developer.close.com/api/overview/api-key-authentication" },
  "coinbase": { name: "Coinbase", docs: "https://docs.cdp.coinbase.com/coinbase-app/oauth2-integration/overview" },
  "constant contact": { name: "Constant Contact", docs: "https://developer.constantcontact.com/api_guide/server_flow.html" },
  "fitbit": { name: "Fitbit", docs: "https://dev.fitbit.com/build/reference/web-api/developer-guide/authorization/" },
  "freshsales": { name: "Freshsales", docs: "https://developers.freshworks.com/crm/api/" },
  "harvest": { name: "Harvest", docs: "https://help.getharvest.com/api-v2/authentication-api/authentication/authentication/" },
  "instagram": { name: "Instagram", docs: "https://developers.facebook.com/documentation/instagram-platform/overview" },
  "jotform": { name: "Jotform", docs: "https://api.jotform.com/docs/" },
  "kajabi": { name: "Kajabi", docs: "https://developers.kajabi.com/api-reference/authentication" },
  "keap": { name: "Keap", docs: "https://developer.keap.com/" },
  "lemon squeezy": { name: "Lemon Squeezy", docs: "https://docs.lemonsqueezy.com/api/getting-started/requests" },
  "mailgun": { name: "Mailgun", docs: "https://documentation.mailgun.com/docs/mailgun/api-reference/mg-auth" },
  "mastodon": { name: "Mastodon", docs: "https://docs.joinmastodon.org/spec/oauth/" },
  "paddle": { name: "Paddle", docs: "https://developer.paddle.com/api-reference/about/authentication/" },
  "postmark": { name: "Postmark", docs: "https://postmarkapp.com/developer/api/overview" },
  "soundcloud": { name: "SoundCloud", docs: "https://developers.soundcloud.com/docs/api/guide" },
  "spotify": { name: "Spotify", docs: "https://developer.spotify.com/documentation/web-api/concepts/authorization" },
  "strava": { name: "Strava", docs: "https://developers.strava.com/docs/authentication/" },
  "teachable": { name: "Teachable", docs: "https://docs.teachable.com/docs/authentication" },
  "toast": { name: "Toast", docs: "https://doc.toasttab.com/doc/devguide/authentication.html" },
  "tumblr": { name: "Tumblr", docs: "https://www.tumblr.com/docs/en/api/v2" },
  "twitch": { name: "Twitch", docs: "https://dev.twitch.tv/docs/authentication/" },
  "uber": { name: "Uber", docs: "https://developer.uber.com/docs/riders/guides/authentication/introduction" },
  "vonage": { name: "Vonage", docs: "https://developer.vonage.com/en/getting-started/concepts/authentication" },
  "webflow": { name: "Webflow", docs: "https://developers.webflow.com/data/reference/oauth-app" },
  "wordpress": { name: "WordPress.com", docs: "https://developer.wordpress.com/docs/api/oauth2/" },
  "yelp": { name: "Yelp", docs: "https://docs.developer.yelp.com/docs/places-authentication" },
  "youtube": { name: "YouTube", docs: "https://developers.google.com/youtube/v3/guides/authentication?hl=en" },
  "zapier": { name: "Zapier", docs: "https://docs.zapier.com/integrations/build/oauth" },
};

export const portalFor = (query: string) => portals[query.trim().toLowerCase().replace(/\s+/g, " ")];
