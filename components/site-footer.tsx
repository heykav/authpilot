/* eslint-disable @next/next/no-html-link-for-pages -- plain links: text/API routes and static pages */
const REPO = "https://github.com/heykav/authpilot";

/** One footer for every page: the deliverables (code, README, evidence) are always one click away. */
export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="container foot-inner">
        <span>Built for Composio · <a href="/evidence">Evidence &amp; known misses</a> · <a href={REPO}>Code</a> · <a href={`${REPO}#readme`}>README</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span>
        <span>For agents: <a href="/llms.txt">llms.txt</a> · <a href="/api/guides">JSON API</a></span>
      </div>
    </footer>
  );
}
