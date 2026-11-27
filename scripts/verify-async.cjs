const fs = require('fs');

const PAGES = [
  // Core pages
  { oldUrl: 'https://gymledger.online/features.html', cleanUrl: 'https://gymledger.online/features', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/pricing.html', cleanUrl: 'https://gymledger.online/pricing', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/about.html', cleanUrl: 'https://gymledger.online/about', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/contact.html', cleanUrl: 'https://gymledger.online/contact', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/gym-churn-calculator.html', cleanUrl: 'https://gymledger.online/gym-churn-calculator', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/gym-pricing-calculator.html', cleanUrl: 'https://gymledger.online/gym-pricing-calculator', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/faq.html', cleanUrl: 'https://gymledger.online/faq', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/what-is-gymledger.html', cleanUrl: 'https://gymledger.online/what-is-gymledger', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/best-gym-management-software-india.html', cleanUrl: 'https://gymledger.online/best-gym-management-software-india', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/gym-software-for-small-gyms-india.html', cleanUrl: 'https://gymledger.online/gym-software-for-small-gyms-india', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/compare/gymledger-vs-excel.html', cleanUrl: 'https://gymledger.online/compare/gymledger-vs-excel', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/compare/gymledger-vs-paper-register.html', cleanUrl: 'https://gymledger.online/compare/gymledger-vs-paper-register', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog.html', cleanUrl: 'https://gymledger.online/blog', inSitemap: 'yes', indexable: 'yes' },

  // All 15 Blog Posts
  { oldUrl: 'https://gymledger.online/blog-annual-vs-monthly-gym-memberships.html', cleanUrl: 'https://gymledger.online/blog/annual-vs-monthly-gym-memberships', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-biometric-vs-qr-gym-attendance.html', cleanUrl: 'https://gymledger.online/blog/biometric-vs-qr-gym-attendance', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-collect-gym-fees-on-time.html', cleanUrl: 'https://gymledger.online/blog/collect-gym-fees-on-time', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gst-rules-for-gyms-india.html', cleanUrl: 'https://gymledger.online/blog/gst-rules-for-gyms-india', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-attendance-tracking-guide.html', cleanUrl: 'https://gymledger.online/blog/gym-attendance-tracking-guide', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-budget-cashflow-forecast.html', cleanUrl: 'https://gymledger.online/blog/gym-budget-cashflow-forecast', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-community-building-ideas.html', cleanUrl: 'https://gymledger.online/blog/gym-community-building-ideas', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-equipment-maintenance-checklist.html', cleanUrl: 'https://gymledger.online/blog/gym-equipment-maintenance-checklist', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-front-desk-sop.html', cleanUrl: 'https://gymledger.online/blog/gym-front-desk-sop', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-member-onboarding-first-30-days.html', cleanUrl: 'https://gymledger.online/blog/gym-member-onboarding-first-30-days', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-membership-agreement-waiver-guide.html', cleanUrl: 'https://gymledger.online/blog/gym-membership-agreement-waiver-guide', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-handle-gym-fee-defaulters.html', cleanUrl: 'https://gymledger.online/blog/handle-gym-fee-defaulters', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-personal-trainer-commission-models.html', cleanUrl: 'https://gymledger.online/blog/personal-trainer-commission-models', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-reduce-gym-member-churn.html', cleanUrl: 'https://gymledger.online/blog/reduce-gym-member-churn', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-whatsapp-scripts-gym-renewals.html', cleanUrl: 'https://gymledger.online/blog/whatsapp-scripts-gym-renewals', inSitemap: 'yes', indexable: 'yes' },

  // Legal & Utility Pages (noindex)
  { oldUrl: 'https://gymledger.online/terms.html', cleanUrl: 'https://gymledger.online/terms', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/privacy.html', cleanUrl: 'https://gymledger.online/privacy', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/cookies.html', cleanUrl: 'https://gymledger.online/cookies', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/data-deletion.html', cleanUrl: 'https://gymledger.online/data-deletion', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/login/', cleanUrl: 'https://gymledger.online/login', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/index.html', cleanUrl: 'https://gymledger.online/', inSitemap: 'yes', indexable: 'yes' }
];

async function main() {
  console.log(`Auditing ${PAGES.length} pages against live production...`);
  
  const results = await Promise.all(PAGES.map(async (item) => {
    // 1. Check oldUrl redirect status
    let redirStatus = 0;
    let redirLoc = '';
    try {
      const res = await fetch(item.oldUrl, { method: 'GET', redirect: 'manual' });
      redirStatus = res.status;
      redirLoc = res.headers.get('location') || '';
    } catch (e) {
      redirStatus = 'ERR';
    }

    // 2. Check cleanUrl
    let cleanStatus = 0;
    let canonical = '';
    let title = '';
    let h1 = '';
    let robots = '';
    let hasRawText = false;

    try {
      const resClean = await fetch(item.cleanUrl, { method: 'GET', redirect: 'manual' });
      cleanStatus = resClean.status;
      robots = resClean.headers.get('x-robots-tag') || '';
      const text = await resClean.text();

      const canonMatch = text.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
      if (canonM = canonMatch) canonical = canonM[1];

      const titleMatch = text.match(/<title>([^<]*)<\/title>/i);
      if (titleMatch) title = titleMatch[1];

      const h1Match = text.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      if (h1Match) h1 = h1Match[1].replace(/<[^>]+>/g, '').trim();

      const robotsMatch = text.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i);
      if (robotsMatch) robots = (robots ? robots + ', ' : '') + robotsMatch[1];

      hasRawText = text.length > 500;
    } catch (e) {
      cleanStatus = 'ERR';
    }

    return {
      oldUrl: item.oldUrl.replace('https://gymledger.online', '') || '/',
      redirectStatus: redirStatus,
      redirectLocation: redirLoc.replace('https://gymledger.online', '') || '/',
      cleanUrl: item.cleanUrl.replace('https://gymledger.online', '') || '/',
      finalStatus: cleanStatus,
      canonical: canonical.replace('https://gymledger.online', '') || '/',
      inSitemap: item.inSitemap,
      indexable: item.indexable,
      title: title.slice(0, 50),
      h1: h1.slice(0, 40),
      hasRawText
    };
  }));

  console.log(JSON.stringify(results, null, 2));
  fs.writeFileSync('scripts/audit-final.json', JSON.stringify(results, null, 2));
}

main();
