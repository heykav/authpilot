// Server-side daily cap on live checks, stored in Cloudflare D1. The row key is a salted SHA-256 of
// (who, day): an IP for anonymous visitors, the account email when signed in. Raw IPs and emails are never stored,
// and rows older than a day are deleted. This is the only limit: there is no browser-side sign-in wall.
export const ANON_DAILY_LIMIT = 0; // live checks need a Google sign-in; signed-in visitors are not capped (the per-minute limiter still applies)
export const SIGNED_IN_DAILY_LIMIT = 50;

export type QuotaDb = {
  prepare: (sql: string) => { bind: (...v: unknown[]) => { first: <T>() => Promise<T | null>; run: () => Promise<unknown> } };
};

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
export const quotaKey = async (who: string, day: string, salt: string) =>
  hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}\n${day}\n${who}`))).slice(0, 40);

let ready = false;
async function ensureTable(db: QuotaDb) {
  if (ready) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS checks (k TEXT PRIMARY KEY, day TEXT NOT NULL, n INTEGER NOT NULL)").bind().run();
  ready = true;
}

/** Counts one check and says whether it is within today's limit. Throws if the database fails (callers fail closed). */
export async function takeCheck(db: QuotaDb, opts: { who: string; signedIn: boolean; salt: string; now?: Date }): Promise<{ ok: boolean; used: number; limit: number }> {
  await ensureTable(db);
  const day = (opts.now ?? new Date()).toISOString().slice(0, 10);
  const limit = opts.signedIn ? SIGNED_IN_DAILY_LIMIT : ANON_DAILY_LIMIT;
  const k = await quotaKey(`${opts.signedIn ? "user" : "ip"}:${opts.who}`, day, opts.salt);
  const row = await db.prepare("INSERT INTO checks (k, day, n) VALUES (?1, ?2, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind(k, day).first<{ n: number }>();
  if (Math.random() < 0.05) await db.prepare("DELETE FROM checks WHERE day < ?1").bind(day).run();
  const used = row?.n ?? limit + 1;
  return { ok: used <= limit, used, limit };
}

/** Test helper: an in-memory stand-in with the same SQL surface the route uses. */
export function memoryDb(): QuotaDb & { rows: Map<string, { day: string; n: number }> } {
  const rows = new Map<string, { day: string; n: number }>();
  return {
    rows,
    prepare: (sql: string) => ({
      bind: (...v: unknown[]) => ({
        first: async <T,>() => {
          if (sql.startsWith("INSERT")) { const [k, day] = v as [string, string]; const r = rows.get(k) ?? { day, n: 0 }; r.n += 1; rows.set(k, r); return { n: r.n } as T; }
          return null;
        },
        run: async () => { if (sql.startsWith("DELETE")) for (const [k, r] of rows) if (r.day < (v[0] as string)) rows.delete(k); return {}; },
      }),
    }),
  };
}
