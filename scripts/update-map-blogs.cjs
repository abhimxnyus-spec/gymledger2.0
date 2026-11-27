const fs = require('fs');
const path = require('path');

const indexPath = path.resolve('src/index.js');
let content = fs.readFileSync(indexPath, 'utf8');

const oldMapStart = 'const CLEAN_PAGE_MAP = {';
const oldMapEnd = 'if (CLEAN_PAGE_MAP[normPath]) {';

const startIdx = content.indexOf(oldMapStart);
const mapEndIdx = content.indexOf(oldMapEnd);

if (startIdx !== -1 && mapEndIdx !== -1) {
  const newMapSection = `const CLEAN_PAGE_MAP = {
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
      "/blog/annual-vs-monthly-gym-memberships": "/blog/annual-vs-monthly-gym-memberships.html",
      "/blog/biometric-vs-qr-gym-attendance": "/blog/biometric-vs-qr-gym-attendance.html",
      "/blog/collect-gym-fees-on-time": "/blog/collect-gym-fees-on-time.html",
      "/blog/gst-rules-for-gyms-india": "/blog/gst-rules-for-gyms-india.html",
      "/blog/gym-attendance-tracking-guide": "/blog/gym-attendance-tracking-guide.html",
      "/blog/gym-budget-cashflow-forecast": "/blog/gym-budget-cashflow-forecast.html",
      "/blog/gym-community-building-ideas": "/blog/gym-community-building-ideas.html",
      "/blog/gym-equipment-maintenance-checklist": "/blog/gym-equipment-maintenance-checklist.html",
      "/blog/gym-front-desk-sop": "/blog/gym-front-desk-sop.html",
      "/blog/gym-member-onboarding-first-30-days": "/blog/gym-member-onboarding-first-30-days.html",
      "/blog/gym-membership-agreement-waiver-guide": "/blog/gym-membership-agreement-waiver-guide.html",
      "/blog/handle-gym-fee-defaulters": "/blog/handle-gym-fee-defaulters.html",
      "/blog/personal-trainer-commission-models": "/blog/personal-trainer-commission-models.html",
      "/blog/reduce-gym-member-churn": "/blog/reduce-gym-member-churn.html",
      "/blog/whatsapp-scripts-gym-renewals": "/blog/whatsapp-scripts-gym-renewals.html",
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
    }

    `;

  content = content.slice(0, startIdx) + newMapSection + content.slice(mapEndIdx);
  fs.writeFileSync(indexPath, content, 'utf8');
  console.log("Updated CLEAN_PAGE_MAP with all blog routes");
} else {
  console.error("Could not find startIdx or mapEndIdx");
}
