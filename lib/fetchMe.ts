// Header, CartContext and ReservationForm all ask "who am I?" on mount. Concurrent callers
// share one request (cleared on settle, so later calls — e.g. after login — hit the server).
let inflight: Promise<Response> | null = null;

export function fetchMe(): Promise<Response> {
  inflight ??= fetch("/api/user/me").finally(() => { inflight = null; });
  return inflight.then(r => r.clone());
}
