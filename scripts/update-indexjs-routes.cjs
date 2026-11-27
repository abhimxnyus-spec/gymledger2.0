const fs = require('fs');
const path = require('path');

const indexPath = path.resolve('src/index.js');
let content = fs.readFileSync(indexPath, 'utf8');

// 1. Update renderSeoPrerenderedHtml internal links
content = content.replace(/href="\/features\.html"/g, 'href="/features"');
content = content.replace(/href="\/pricing\.html"/g, 'href="/pricing"');
content = content.replace(/href="\/about\.html"/g, 'href="/about"');
content = content.replace(/href="\/contact\.html"/g, 'href="/contact"');
content = content.replace(/href="\/gym-churn-calculator\.html"/g, 'href="/gym-churn-calculator"');
content = content.replace(/href="\/gym-pricing-calculator\.html"/g, 'href="/gym-pricing-calculator"');
content = content.replace(/href="\/blog\.html"/g, 'href="/blog"');
content = content.replace(/href="\/faq\.html"/g, 'href="/faq"');
content = content.replace(/href="\/privacy\.html"/g, 'href="/privacy"');
content = content.replace(/href="\/terms\.html"/g, 'href="/terms"');

// Replace blog links in renderSeoPrerenderedHtml
content = content.replace(/href="\/blog-([a-z0-9\-]+)\.html"/g, 'href="/blog/$1"');

// 2. Update /sitemap.xml handler in src/index.js
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://gymledger.online/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://gymledger.online/features</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/pricing</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/about</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/contact</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gym-churn-calculator</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gym-pricing-calculator</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/faq</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/what-is-gymledger</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/best-gym-management-software-india</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gym-software-for-small-gyms-india</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/compare/gymledger-vs-excel</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/compare/gymledger-vs-paper-register</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/gyms</loc><changefreq>daily</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/blog</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://gymledger.online/blog/annual-vs-monthly-gym-memberships</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/biometric-vs-qr-gym-attendance</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/collect-gym-fees-on-time</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gst-rules-for-gyms-india</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-attendance-tracking-guide</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-budget-cashflow-forecast</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-community-building-ideas</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-equipment-maintenance-checklist</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-front-desk-sop</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-member-onboarding-first-30-days</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/gym-membership-agreement-waiver-guide</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/handle-gym-fee-defaulters</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/personal-trainer-commission-models</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/reduce-gym-member-churn</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://gymledger.online/blog/whatsapp-scripts-gym-renewals</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
</urlset>`;

const oldSitemapBlockMatch = content.match(/if \(url\.pathname === "\/sitemap\.xml"\) \{[\s\S]*?return new Response\(`[\s\S]*?`,\s*\{\s*headers:\s*\{\s*"content-type":\s*"application\/xml;\s*charset=utf-8",\s*"cache-control":\s*"public,\s*max-age=86400",\s*\.\.\.SECURITY_HEADERS\s*\}\s*\}\);\s*\}/);

if (oldSitemapBlockMatch) {
  const newSitemapBlock = `if (url.pathname === "/sitemap.xml") {
      return new Response(\`${sitemapXml}\`, {
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=86400", ...SECURITY_HEADERS }
      });
    }`;
  content = content.replace(oldSitemapBlockMatch[0], newSitemapBlock);
  console.log("Updated /sitemap.xml handler in src/index.js");
} else {
  console.warn("Could not find old sitemap block match");
}

// 3. Update STATIC_PAGE_MAP and static page serving in src/index.js
const oldStaticPageMapIdx = content.indexOf('const STATIC_PAGE_MAP = {');
const oldStaticPageMapEnd = content.indexOf('if (STATIC_PAGE_MAP[normPath]) {');

if (oldStaticPageMapIdx !== -1 && oldStaticPageMapEnd !== -1) {
  // Find where the if (STATIC_PAGE_MAP[normPath]) block ends
  const blockEndStr = 'return new Response(secured.body, { status: 200, statusText: "OK", headers: h });\n    }';
  const blockEndIdx = content.indexOf(blockEndStr, oldStaticPageMapEnd);

  if (blockEndIdx !== -1) {
    const endOfEntireBlock = blockEndIdx + blockEndStr.length;
    const oldSection = content.slice(oldStaticPageMapIdx, endOfEntireBlock);

    const newSection = `const CLEAN_PAGE_MAP = {
      "/features": "/features.html",
      "/pricing": "/pricing.html",
      "/about": "/about.html",
      "/contact": "/contact.html",
      "/gym-churn-calculator": "/gym-churn-calculator.html",
      "/gym-pricing-calculator": "/gym-pricing-calculator.html",
      "/faq": "/faq.html",
      "/what-is-gymledger": "/what-is-gymledger.html",
      "/best-gym-management-software-india": "/best-gym-management-software-india.html",
      "/gym-software-for-small-gyms-india": "/gym-software-for-small-gyms-india.html",
      "/compare/gymledger-vs-excel": "/compare/gymledger-vs-excel.html",
      "/compare/gymledger-vs-paper-register": "/compare/gymledger-vs-paper-register.html",
      "/request-account": "/request-account.html",
      "/request-access": "/request-account.html",
      "/blog": "/blog.html",
      "/terms": "/terms.html",
      "/privacy": "/privacy.html",
      "/cookies": "/cookies.html",
      "/data-deletion": "/data-deletion.html"
    };

    const NOINDEX_PAGES = new Set(["/terms", "/privacy", "/cookies", "/data-deletion", "/login"]);

    const normPath = url.pathname.endsWith("/") && url.pathname.length > 1 ? url.pathname.slice(0, -1) : url.pathname;

    // Dynamic Rendering: Serve semantic SEO HTML only to search engines & audit crawlers on root
    if ((normPath === "" || normPath === "/" || normPath === "/index.html") && isSeoCrawler(request)) {
      return new Response(renderSeoPrerenderedHtml(request.url), {
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=3600",
          ...SECURITY_HEADERS
        }
      });
    }

    // Handle /login clean route with noindex headers and self-canonical
    if (normPath === "/login") {
      const targetUrl = new URL("/index.html", request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));
      let bodyText = await assetRes.text();
      // Inject noindex and self-canonical for /login
      bodyText = bodyText.replace(/<link\\s+rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="https://gymledger.online/login">');
      if (!bodyText.includes('name="robots"')) {
        bodyText = bodyText.replace('</title>', '</title>\\n  <meta name="robots" content="noindex, follow">');
      }
      const secured = withSecurityHeaders(new Response(bodyText, { status: 200, headers: assetRes.headers }));
      const h = new Headers(secured.headers);
      h.set("content-type", "text/html; charset=utf-8");
      h.set("cache-control", "no-cache, must-revalidate");
      h.set("x-robots-tag", "noindex, follow");
      return new Response(bodyText, { status: 200, statusText: "OK", headers: h });
    }

    // Handle clean blog routes: /blog/:slug -> fetch /blog-:slug.html
    if (normPath.startsWith("/blog/")) {
      const blogSlug = normPath.slice(6);
      const targetFile = \`/blog-\${blogSlug}.html\`;
      const targetUrl = new URL(targetFile, request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));

      if (assetRes.status >= 300 && assetRes.status < 400 && assetRes.headers.get("location")) {
        const redirUrl = new URL(assetRes.headers.get("location"), request.url);
        assetRes = await env.ASSETS.fetch(new Request(redirUrl.toString(), request));
      }

      if (assetRes.status === 200) {
        const secured = withSecurityHeaders(assetRes);
        const h = new Headers(secured.headers);
        h.set("content-type", "text/html; charset=utf-8");
        h.set("cache-control", "no-cache, must-revalidate");
        return new Response(secured.body, { status: 200, statusText: "OK", headers: h });
      }
    }

    // Handle clean static marketing and legal pages
    if (CLEAN_PAGE_MAP[normPath]) {
      const targetFile = CLEAN_PAGE_MAP[normPath];
      const targetUrl = new URL(targetFile, request.url);
      let assetRes = await env.ASSETS.fetch(new Request(targetUrl.toString(), request));

      if (assetRes.status >= 300 && assetRes.status < 400 && assetRes.headers.get("location")) {
        const redirUrl = new URL(assetRes.headers.get("location"), request.url);
        assetRes = await env.ASSETS.fetch(new Request(redirUrl.toString(), request));
      }

      const secured = withSecurityHeaders(assetRes);
      const h = new Headers(secured.headers);
      h.set("content-type", "text/html; charset=utf-8");
      h.set("cache-control", "no-cache, must-revalidate");
      if (NOINDEX_PAGES.has(normPath)) {
        h.set("x-robots-tag", "noindex, follow");
      }
      return new Response(secured.body, { status: 200, statusText: "OK", headers: h });
    }`;

    content = content.replace(oldSection, newSection);
    console.log("Successfully replaced CLEAN_PAGE_MAP and routing in src/index.js");
  } else {
    console.warn("Could not find blockEndStr");
  }
} else {
  console.warn("Could not find oldStaticPageMapIdx or oldStaticPageMapEnd");
}

fs.writeFileSync(indexPath, content, 'utf8');
console.log("Updated src/index.js successfully.");
