/* eslint-disable @next/next/no-html-link-for-pages -- plain links: text/API routes and static pages */
const REPO = "https://github.com/heykav/authpilot";

/** One footer for every page: the deliverables (code, README, evidence) are always one click away. */
export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="container foot-inner">
        <span>Built for Composio · <a href="/evidence">Evidence &amp; known misses</a> · <a href="/for-composio">For Composio</a> · <a href="/compare">Compare apps</a> · <a href={REPO}>Code</a> · <a href={`${REPO}#readme`}>README</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span>
        <span className="built-by">Built by Krishna Anubhav · <a href="https://www.linkedin.com/in/krishnaanubhav/">LinkedIn</a> · <a href="https://github.com/heykav">GitHub</a> · <a href="https://x.com/heykav">X @heykav</a> · <a href="https://krishnaanubhav.com">krishnaanubhav.com</a></span>
        <span>For agents: <a href="/llms.txt">llms.txt</a> · <a href="/api/guides">JSON API</a></span>
      </div>
    </footer>
  );
}
