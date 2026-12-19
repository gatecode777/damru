// One "who am I?" request per site load. Header, CartContext, ReservationForm, blog and
// profile pages all call fetchMe(); they share the first response instead of each hitting
// /api/user/me on every page. The cache is dropped when auth/profile changes, so the next
// caller refetches. Listeners are registered here (module load) so they run before the
// components' own auth listeners, which call fetchMe() again.
let cached: Promise<Response> | null = null;

export function invalidateMe() { cached = null; }

if (typeof window !== "undefined") {
  window.addEventListener("auth-state-changed", invalidateMe);
  window.addEventListener("user-profile-updated", invalidateMe);
}

export function fetchMe(): Promise<Response> {
  if (!cached) {
    const p = fetch("/api/user/me").then(r => {
      if (r.status >= 500) invalidateMe(); // don't pin a server error for the whole session
      return r;
    });
    p.catch(invalidateMe); // network failure: next call retries
    cached = p;
  }
  return cached.then(r => r.clone());
}
