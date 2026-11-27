// Cloudflare Pages Function: Transparent proxy for /api to Cloudflare Workers backend
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const backendUrl = new URL(url.pathname + url.search, "https://gymledger.abhimxnyus.workers.dev");
  
  // Forward request with all headers, method, body
  const init = {
    method: context.request.method,
    headers: new Headers(context.request.headers),
    redirect: "manual"
  };

  // Only pass body for non-GET / non-HEAD requests
  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    init.body = context.request.body;
    // Duplex streaming required in some fetch implementations
    init.duplex = "half";
  }

  try {
    const res = await fetch(backendUrl.toString(), init);
    // Forward response with headers (including set-cookie)
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Backend proxy error: " + err.message }), {
      status: 502,
      headers: { "content-type": "application/json" }
    });
  }
}
