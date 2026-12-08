// Only the public artist feed is proxied. Fan requests never carry portal cookies to the label.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/artist") return env.ASSETS.fetch(request);
    if (!["GET", "POST"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
    }
    const feed = new URL("/a/" + encodeURIComponent(env.ARTIST_SLUG) + "/feed", env.LABEL_ORIGIN);
    // Workers only accept "follow" or "manual"; a redirect from the label is treated as unavailable.
    const init = { method: request.method, redirect: "manual" };
    if (request.method === "POST") {
      if (request.headers.get("origin") !== url.origin) return new Response(null, { status: 403 });
      init.headers = { "Content-Type": request.headers.get("content-type") || "" };
      init.body = request.body;
    }
    try {
      const response = await env.LABEL.fetch(feed.toString(), init);
      if (response.status >= 300 && response.status < 400) {
        return Response.json({ error: "Artist site unavailable." }, { status: 502 });
      }
      if (!response.headers.get("content-type")?.includes("application/json")) {
        return Response.json({ error: "Artist site unavailable." }, { status: 502 });
      }
      const payload = await response.json();
      if (response.ok && request.method === "GET") payload.labelOrigin = feed.origin;
      return Response.json(payload, { status: response.status, headers: { "Cache-Control": "no-store" } });
    } catch {
      return Response.json({ error: "Artist site unavailable." }, { status: 503 });
    }
  },
};
