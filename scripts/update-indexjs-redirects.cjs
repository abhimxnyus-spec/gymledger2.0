const fs = require('fs');
const path = require('path');

const indexPath = path.resolve('src/index.js');
let content = fs.readFileSync(indexPath, 'utf8');

// 1. Replace top-level redirect logic in fetch()
const oldRedirectLogic = `    // 1. Enforce 301 Permanent Redirect for www to apex domain
    const host = url.hostname.toLowerCase();
    if (host === "www.gymledger.online" || host.startsWith("www.gymledger.")) {
      const canonicalUrl = new URL(request.url);
      canonicalUrl.hostname = "gymledger.online";
      canonicalUrl.protocol = "https:";
      return new Response(null, {
        status: 301,
        headers: {
          "Location": canonicalUrl.toString(),
          "Cache-Control": "public, max-age=31536000",
          ...SECURITY_HEADERS
        }
      });
    }

    // 2. Enforce 301 Permanent Redirect for HTTP to HTTPS in production
    const forwardedProto = request.headers.get("x-forwarded-proto");
    if (forwardedProto === "http" && !isLocalOrTest(request)) {
      const httpsUrl = new URL(request.url);
      httpsUrl.protocol = "https:";
      return new Response(null, {
        status: 301,
        headers: {
          "Location": httpsUrl.toString(),
          "Cache-Control": "public, max-age=31536000",
          ...SECURITY_HEADERS
        }
      });
    }`;

const newRedirectLogic = `    // 1. Canonical 301 Normalization (Single Hop: www -> apex, http -> https, .html / trailing-slash -> clean URL)
    const host = url.hostname.toLowerCase();
    const isWww = host === "www.gymledger.online" || host.startsWith("www.gymledger.");
    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isHttp = forwardedProto === "http" && !isLocalOrTest(request);

    let cleanPath = url.pathname;
    let pathChanged = false;

    // Never redirect Google search verification file
    if (cleanPath !== "/googlec093b58a3965856c.html") {
      if (cleanPath === "/index.html" || cleanPath === "/index") {
        cleanPath = "/";
        pathChanged = true;
      } else if (cleanPath === "/blog.html" || cleanPath === "/blog/") {
        cleanPath = "/blog";
        pathChanged = true;
      } else if (cleanPath.startsWith("/blog-")) {
        const slug = cleanPath.slice(6).replace(/\\.html$/, "").replace(/\\/+$/, "");
        cleanPath = \`/blog/\${slug}\`;
        pathChanged = true;
      } else if (cleanPath.startsWith("/blog/") && cleanPath.endsWith(".html")) {
        cleanPath = cleanPath.slice(0, -5);
        pathChanged = true;
      } else if (cleanPath.endsWith(".html")) {
        cleanPath = cleanPath.slice(0, -5);
        pathChanged = true;
      }

      // Remove trailing slash for non-root paths
      if (cleanPath.length > 1 && cleanPath.endsWith("/")) {
        cleanPath = cleanPath.replace(/\\/+$/, "");
        pathChanged = true;
      }
    }

    if (isWww || isHttp || pathChanged) {
      const targetUrl = new URL(request.url);
      if (!isLocalOrTest(request)) {
        targetUrl.protocol = "https:";
        targetUrl.hostname = "gymledger.online";
      }
      targetUrl.pathname = cleanPath;
      return new Response(null, {
        status: 301,
        headers: {
          "Location": targetUrl.toString(),
          "Cache-Control": "public, max-age=31536000",
          ...SECURITY_HEADERS
        }
      });
    }`;

if (!content.includes(oldRedirectLogic)) {
  console.error("Could not find oldRedirectLogic in src/index.js");
  process.exit(1);
}
content = content.replace(oldRedirectLogic, newRedirectLogic);
console.log("Replaced top-level redirect logic in src/index.js");

fs.writeFileSync(indexPath, content, 'utf8');
