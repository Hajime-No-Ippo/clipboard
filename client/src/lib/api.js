// The Worker serves this SPA and the API from the same origin on the web, so
// /api is relative there. The desktop build is the one real exception: Tauri
// serves the frontend from its own origin while the API stays on the deployed
// Worker, so VITE_API_ORIGIN (set only in that build) points fetches and the
// socket at it. Empty string there means "same origin" — the web build never
// sets this and never needs to.
const API_ORIGIN = import.meta.env.VITE_API_ORIGIN ?? "";

async function request(path, options) {
  const response = await fetch(`${API_ORIGIN}/api${path}`, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `request failed (${response.status})`);
  return body;
}

export const createClipboard = () => request("/clipboard", { method: "POST" });

export const getEntries = (slug) => request(`/c/${slug}`);

export const addEntry = (slug, content, ttl) =>
  request(`/c/${slug}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ content, ttl }),
  });

export const deleteEntry = (slug, id) => request(`/c/${slug}/${id}`, { method: "DELETE" });

/** Same origin as `request`, but as a ws(s):// URL for the realtime socket. */
export function socketUrl(path) {
  if (API_ORIGIN) return `${API_ORIGIN.replace(/^http/, "ws")}/api${path}`;
  const scheme = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${scheme}//${window.location.host}/api${path}`;
}
