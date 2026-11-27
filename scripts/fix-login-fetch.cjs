const fs = require('fs');
const path = require('path');

const indexPath = path.resolve('src/index.js');
let content = fs.readFileSync(indexPath, 'utf8');

const oldLoginBlock = `    // Handle /login clean route with noindex headers and self-canonical
    if (normPath === "/login") {
      const targetUrl = new URL("/index.html", request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));
      let bodyText = await assetRes.text();
      bodyText = bodyText.replace(/<link[^>]*rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="https://gymledger.online/login">');
      if (!bodyText.includes('name="robots"')) {
        bodyText = bodyText.replace('</title>', '</title>\\n  <meta name="robots" content="noindex, follow">');
      }
      const secured = withSecurityHeaders(new Response(bodyText, { status: 200, headers: assetRes.headers }));
      const h = new Headers(secured.headers);
      h.set("content-type", "text/html; charset=utf-8");
      h.set("cache-control", "no-cache, must-revalidate");
      h.set("x-robots-tag", "noindex, follow");
      return new Response(bodyText, { status: 200, statusText: "OK", headers: h });
    }`;

const newLoginBlock = `    // Handle /login clean route with noindex headers and self-canonical
    if (normPath === "/login") {
      const targetUrl = new URL("/", request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));
      if (assetRes.status >= 300 && assetRes.status < 400 && assetRes.headers.get("location")) {
        const redirUrl = new URL(assetRes.headers.get("location"), request.url);
        assetRes = await env.ASSETS.fetch(new Request(redirUrl.toString(), request));
      }
      let bodyText = await assetRes.text();
      bodyText = bodyText.replace(/<link[^>]*rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="https://gymledger.online/login">');
      if (!bodyText.includes('name="robots"')) {
        bodyText = bodyText.replace('</title>', '</title>\\n  <meta name="robots" content="noindex, follow">');
      }
      const secured = withSecurityHeaders(new Response(bodyText, { status: 200, headers: assetRes.headers }));
      const h = new Headers(secured.headers);
      h.set("content-type", "text/html; charset=utf-8");
      h.set("cache-control", "no-cache, must-revalidate");
      h.set("x-robots-tag", "noindex, follow");
      return new Response(bodyText, { status: 200, statusText: "OK", headers: h });
    }`;

if (content.includes(oldLoginBlock)) {
  content = content.replace(oldLoginBlock, newLoginBlock);
  fs.writeFileSync(indexPath, content, 'utf8');
  console.log("Updated login block in src/index.js");
} else {
  console.error("Could not find oldLoginBlock");
}
