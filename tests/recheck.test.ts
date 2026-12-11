import test from "node:test";
import assert from "node:assert/strict";
import { collect, fold, fullText, pageText } from "../scripts/recheck-docs.ts";

test("quote matching ignores inline tags, entities and curly quotes", () => {
  const html = `<p>Platforms using OAuth with <code>read</code><em>_</em><code>write</code> scope won&#x2019;t connect .</p>`;
  assert.ok(fold(fullText(html)).includes(fold("Platforms using OAuth with read_write scope won't connect.")));
  assert.ok(!fold(fullText(html)).includes(fold("Platforms using OAuth with read scope")));
});

test("change hash text drops navigation chrome but keeps content", () => {
  const t = pageText(`<nav>Menu</nav><main>Body text</main><footer>© 2026</footer><script>x()</script>`);
  assert.equal(t, "Body text");
});

test("every key fact and quoted blocker is re-checked", async () => {
  const { keyFacts } = await import("../lib/key-facts.ts");
  const urls = collect();
  for (const facts of Object.values(keyFacts)) for (const f of facts) assert.ok(urls.get(f.url)?.quotes.some((q) => q.quote === f.quote), f.url);
});
