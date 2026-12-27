// Board access is already gated by knowing its code, not by cookies or origin,
// so there is no session for a hostile origin to ride on — wide-open CORS costs
// nothing here. It's load-bearing, not just courtesy: the desktop build calls
// this API from Tauri's own origin, not the Worker's, so without these headers
// its fetches would fail CORS even pointed at the right URL.
const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type",
};

/** Answers the preflight a cross-origin POST/DELETE triggers. */
export function preflight() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

// Every /api response goes through here so `no-store` can never be forgotten —
// clipboards hold whatever people paste, and none of it should sit in a cache.
export function json(body, init = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...CORS_HEADERS,
      ...init.headers,
    },
  });
}
