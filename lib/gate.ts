// Soft gate for the anonymous check. It only applies when signing in is actually possible: a gate with no working
// sign-in is a dead end, and AuthPilot is meant to stay free. `used` is the newline-separated list stored by the browser.
export function shouldGate(opts: { shared: boolean; authenticated: boolean; googleAvailable: boolean; used: string | null; value: string }): boolean {
  const { shared, authenticated, googleAvailable, used, value } = opts;
  if (shared || authenticated || !googleAvailable || !used) return false;
  return !used.split("\n").includes(value.toLowerCase());
}
