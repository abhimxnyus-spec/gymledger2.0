const { execSync } = require('child_process');
const fs = require('fs');

const PAGES_TO_TEST = [
  // Marketing & Calculators
  { oldUrl: 'https://gymledger.online/features.html', cleanUrl: 'https://gymledger.online/features', expectedCanonical: 'https://gymledger.online/features', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/pricing.html', cleanUrl: 'https://gymledger.online/pricing', expectedCanonical: 'https://gymledger.online/pricing', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/about.html', cleanUrl: 'https://gymledger.online/about', expectedCanonical: 'https://gymledger.online/about', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/contact.html', cleanUrl: 'https://gymledger.online/contact', expectedCanonical: 'https://gymledger.online/contact', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/gym-churn-calculator.html', cleanUrl: 'https://gymledger.online/gym-churn-calculator', expectedCanonical: 'https://gymledger.online/gym-churn-calculator', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/gym-pricing-calculator.html', cleanUrl: 'https://gymledger.online/gym-pricing-calculator', expectedCanonical: 'https://gymledger.online/gym-pricing-calculator', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/faq.html', cleanUrl: 'https://gymledger.online/faq', expectedCanonical: 'https://gymledger.online/faq', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/what-is-gymledger.html', cleanUrl: 'https://gymledger.online/what-is-gymledger', expectedCanonical: 'https://gymledger.online/what-is-gymledger', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/best-gym-management-software-india.html', cleanUrl: 'https://gymledger.online/best-gym-management-software-india', expectedCanonical: 'https://gymledger.online/best-gym-management-software-india', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/gym-software-for-small-gyms-india.html', cleanUrl: 'https://gymledger.online/gym-software-for-small-gyms-india', expectedCanonical: 'https://gymledger.online/gym-software-for-small-gyms-india', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/compare/gymledger-vs-excel.html', cleanUrl: 'https://gymledger.online/compare/gymledger-vs-excel', expectedCanonical: 'https://gymledger.online/compare/gymledger-vs-excel', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/compare/gymledger-vs-paper-register.html', cleanUrl: 'https://gymledger.online/compare/gymledger-vs-paper-register', expectedCanonical: 'https://gymledger.online/compare/gymledger-vs-paper-register', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog.html', cleanUrl: 'https://gymledger.online/blog', expectedCanonical: 'https://gymledger.online/blog', inSitemap: 'yes', indexable: 'yes' },

  // All 15 Blog Posts
  { oldUrl: 'https://gymledger.online/blog-annual-vs-monthly-gym-memberships.html', cleanUrl: 'https://gymledger.online/blog/annual-vs-monthly-gym-memberships', expectedCanonical: 'https://gymledger.online/blog/annual-vs-monthly-gym-memberships', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-biometric-vs-qr-gym-attendance.html', cleanUrl: 'https://gymledger.online/blog/biometric-vs-qr-gym-attendance', expectedCanonical: 'https://gymledger.online/blog/biometric-vs-qr-gym-attendance', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-collect-gym-fees-on-time.html', cleanUrl: 'https://gymledger.online/blog/collect-gym-fees-on-time', expectedCanonical: 'https://gymledger.online/blog/collect-gym-fees-on-time', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gst-rules-for-gyms-india.html', cleanUrl: 'https://gymledger.online/blog/gst-rules-for-gyms-india', expectedCanonical: 'https://gymledger.online/blog/gst-rules-for-gyms-india', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-attendance-tracking-guide.html', cleanUrl: 'https://gymledger.online/blog/gym-attendance-tracking-guide', expectedCanonical: 'https://gymledger.online/blog/gym-attendance-tracking-guide', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-budget-cashflow-forecast.html', cleanUrl: 'https://gymledger.online/blog/gym-budget-cashflow-forecast', expectedCanonical: 'https://gymledger.online/blog/gym-budget-cashflow-forecast', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-community-building-ideas.html', cleanUrl: 'https://gymledger.online/blog/gym-community-building-ideas', expectedCanonical: 'https://gymledger.online/blog/gym-community-building-ideas', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-equipment-maintenance-checklist.html', cleanUrl: 'https://gymledger.online/blog/gym-equipment-maintenance-checklist', expectedCanonical: 'https://gymledger.online/blog/gym-equipment-maintenance-checklist', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-front-desk-sop.html', cleanUrl: 'https://gymledger.online/blog/gym-front-desk-sop', expectedCanonical: 'https://gymledger.online/blog/gym-front-desk-sop', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-member-onboarding-first-30-days.html', cleanUrl: 'https://gymledger.online/blog/gym-member-onboarding-first-30-days', expectedCanonical: 'https://gymledger.online/blog/gym-member-onboarding-first-30-days', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-gym-membership-agreement-waiver-guide.html', cleanUrl: 'https://gymledger.online/blog/gym-membership-agreement-waiver-guide', expectedCanonical: 'https://gymledger.online/blog/gym-membership-agreement-waiver-guide', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-handle-gym-fee-defaulters.html', cleanUrl: 'https://gymledger.online/blog/handle-gym-fee-defaulters', expectedCanonical: 'https://gymledger.online/blog/handle-gym-fee-defaulters', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-personal-trainer-commission-models.html', cleanUrl: 'https://gymledger.online/blog/personal-trainer-commission-models', expectedCanonical: 'https://gymledger.online/blog/personal-trainer-commission-models', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-reduce-gym-member-churn.html', cleanUrl: 'https://gymledger.online/blog/reduce-gym-member-churn', expectedCanonical: 'https://gymledger.online/blog/reduce-gym-member-churn', inSitemap: 'yes', indexable: 'yes' },
  { oldUrl: 'https://gymledger.online/blog-whatsapp-scripts-gym-renewals.html', cleanUrl: 'https://gymledger.online/blog/whatsapp-scripts-gym-renewals', expectedCanonical: 'https://gymledger.online/blog/whatsapp-scripts-gym-renewals', inSitemap: 'yes', indexable: 'yes' },

  // Legal & Low-Value Pages
  { oldUrl: 'https://gymledger.online/terms.html', cleanUrl: 'https://gymledger.online/terms', expectedCanonical: 'https://gymledger.online/terms', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/privacy.html', cleanUrl: 'https://gymledger.online/privacy', expectedCanonical: 'https://gymledger.online/privacy', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/cookies.html', cleanUrl: 'https://gymledger.online/cookies', expectedCanonical: 'https://gymledger.online/cookies', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/data-deletion.html', cleanUrl: 'https://gymledger.online/data-deletion', expectedCanonical: 'https://gymledger.online/data-deletion', inSitemap: 'no', indexable: 'no (noindex)' },
  { oldUrl: 'https://gymledger.online/login/', cleanUrl: 'https://gymledger.online/login', expectedCanonical: 'https://gymledger.online/login', inSitemap: 'no', indexable: 'no (noindex)' }
];

console.log('Testing live endpoints on https://gymledger.online...\n');

const results = [];

for (const item of PAGES_TO_TEST) {
  let redirectStatus = 'N/A';
  let redirectLocation = 'none';
  let hops = 0;

  try {
    const rawHead = execSync(`curl -s -I "${item.oldUrl}"`).toString();
    const statusLine = rawHead.split('\n')[0].trim();
    const locMatch = rawHead.match(/location:\s*([^\r\n]+)/i);
    redirectStatus = statusLine.includes('301') ? '301' : (statusLine.includes('200') ? '200' : statusLine);
    redirectLocation = locMatch ? locMatch[1].trim() : 'none';
    hops = statusLine.includes('301') ? 1 : 0;
  } catch (e) {
    redirectStatus = 'ERR: ' + e.message;
  }

  let finalStatus = 'N/A';
  let foundCanonical = 'none';
  let foundTitle = 'none';
  let foundH1 = 'none';
  let foundRobots = 'none';

  try {
    const rawCleanHead = execSync(`curl -s -I "${item.cleanUrl}"`).toString();
    const firstLine = rawCleanHead.split('\n')[0].trim();
    finalStatus = firstLine.includes('200') ? '200' : firstLine;
    const robotsHdr = rawCleanHead.match(/x-robots-tag:\s*([^\r\n]+)/i);
    if (robotsHdr) foundRobots = robotsHdr[1].trim();

    const rawHtml = execSync(`curl -s "${item.cleanUrl}"`).toString();
    const canonM = rawHtml.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
    if (canonM) foundCanonical = canonM[1].trim();

    const titleM = rawHtml.match(/<title>([^<]*)<\/title>/i);
    if (titleM) foundTitle = titleM[1].trim();

    const h1M = rawHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1M) foundH1 = h1M[1].replace(/<[^>]+>/g, '').trim();

    const robotsM = rawHtml.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i);
    if (robotsM) foundRobots = robotsM[1].trim();
  } catch (e) {
    finalStatus = 'ERR: ' + e.message;
  }

  results.push({
    oldUrl: item.oldUrl.replace('https://gymledger.online', ''),
    redirectStatus,
    redirectLocation: redirectLocation.replace('https://gymledger.online', ''),
    cleanUrl: item.cleanUrl.replace('https://gymledger.online', ''),
    finalStatus,
    canonical: foundCanonical.replace('https://gymledger.online', ''),
    inSitemap: item.inSitemap,
    indexable: item.indexable,
    titleLen: foundTitle.length,
    h1: foundH1.slice(0, 30) + '...'
  });
}

console.log(JSON.stringify(results, null, 2));
fs.writeFileSync('scripts/live-results.json', JSON.stringify(results, null, 2));
