const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');

// 1. Definition of blog metadata & related articles
const BLOG_POSTS = {
  'annual-vs-monthly-gym-memberships': {
    file: 'blog-annual-vs-monthly-gym-memberships.html',
    title: 'Annual vs Monthly Gym Memberships: Pricing Guide | GymLedger',
    desc: 'Compare annual, quarterly, and monthly gym pricing. Learn pricing psychology to optimize gym cash flow, improve retention, and reduce member churn.',
    related: [
      { slug: 'gym-budget-cashflow-forecast', label: 'How to Build a Monthly Cash Flow Budget for a Small Gym' },
      { slug: 'reduce-gym-member-churn', label: 'How to Reduce Gym Member Churn: 7 Practical Steps' },
      { slug: 'collect-gym-fees-on-time', label: 'How to Collect Monthly Gym Fees on Time Without Awkward Talks' }
    ]
  },
  'biometric-vs-qr-gym-attendance': {
    file: 'blog-biometric-vs-qr-gym-attendance.html',
    title: 'Biometric vs QR Gym Attendance Comparison | GymLedger',
    desc: 'Biometric fingerprint vs QR code gym attendance comparison: costs, sweaty finger scan failures, check-in queue speed, and maintenance for gyms.',
    related: [
      { slug: 'gym-attendance-tracking-guide', label: 'Gym Attendance Tracking: What to Measure & Why It Matters' },
      { slug: 'gym-front-desk-sop', label: 'Front-Desk SOP: Standard Operating Procedures for Gym Receptionists' },
      { slug: 'gym-member-onboarding-first-30-days', label: 'Gym Member Onboarding Checklist: First 30 Days Retention Guide' }
    ]
  },
  'collect-gym-fees-on-time': {
    file: 'blog-collect-gym-fees-on-time.html',
    title: 'How to Collect Monthly Gym Fees on Time | GymLedger',
    desc: 'Practical fee collection system for gym owners: issue instant digital receipts, manage payment grace periods, and avoid uncomfortable front-desk talks.',
    related: [
      { slug: 'handle-gym-fee-defaulters', label: 'How to Handle Overdue Fee Defaulters Without Losing Members' },
      { slug: 'whatsapp-scripts-gym-renewals', label: '10 High-Converting WhatsApp Templates for Fee Reminders' },
      { slug: 'annual-vs-monthly-gym-memberships', label: 'Annual vs Monthly Gym Memberships: Pricing Psychology' }
    ]
  },
  'gst-rules-for-gyms-india': {
    file: 'blog-gst-rules-for-gyms-india.html',
    title: 'GST Rules & Tax Compliance for Gyms in India | GymLedger',
    desc: 'Complete GST guide for Indian gyms: 18% tax rate, SAC code 999723, turnover registration thresholds, input tax credit on equipment, and invoicing rules.',
    related: [
      { slug: 'gym-budget-cashflow-forecast', label: 'How to Build a Monthly Cash Flow Budget for a Small Gym' },
      { slug: 'gym-membership-agreement-waiver-guide', label: 'Gym Membership Agreement & Liability Waiver Key Clauses' },
      { slug: 'handle-gym-fee-defaulters', label: 'How to Handle Defaulters and Collect Overdue Gym Fees' }
    ]
  },
  'gym-attendance-tracking-guide': {
    file: 'blog-gym-attendance-tracking-guide.html',
    title: 'Gym Attendance Tracking Guide for Owners | GymLedger',
    desc: 'Why gym attendance predicts membership renewal: peak capacity planning, trainer accountability, early churn detection, and QR check-in workflows.',
    related: [
      { slug: 'biometric-vs-qr-gym-attendance', label: 'Biometric vs. QR-Code Attendance: Full Comparison for Gyms' },
      { slug: 'reduce-gym-member-churn', label: 'How to Reduce Gym Member Churn: 7 Practical Steps' },
      { slug: 'gym-member-onboarding-first-30-days', label: 'Gym Member Onboarding: First 30 Days Retention Guide' }
    ]
  },
  'gym-budget-cashflow-forecast': {
    file: 'blog-gym-budget-cashflow-forecast.html',
    title: 'How to Build a Monthly Gym Cash Flow Budget | GymLedger',
    desc: 'Monthly financial forecasting guide for gym owners: calculate overhead expenses, handle seasonal membership slumps, and build cash flow reserves.',
    related: [
      { slug: 'annual-vs-monthly-gym-memberships', label: 'Annual vs Monthly Gym Memberships: Pricing Psychology' },
      { slug: 'gst-rules-for-gyms-india', label: 'GST Rules, Invoicing & Tax Compliance Guide for Indian Gyms' },
      { slug: 'personal-trainer-commission-models', label: 'Personal Trainer Salary & Commission Models: Complete Guide' }
    ]
  },
  'gym-community-building-ideas': {
    file: 'blog-gym-community-building-ideas.html',
    title: '8 Low-Cost Ways to Build a Strong Gym Community | GymLedger',
    desc: '8 low-cost community-building ideas for gyms: consistency challenges, Member of the Month spotlights, milestone badges, and bring-a-friend workouts.',
    related: [
      { slug: 'gym-member-onboarding-first-30-days', label: 'Gym Member Onboarding Checklist: First 30 Days Retention' },
      { slug: 'reduce-gym-member-churn', label: 'How to Reduce Gym Member Churn: 7 Practical Steps' },
      { slug: 'whatsapp-scripts-gym-renewals', label: '10 WhatsApp Templates for Gym Fee Renewals & Win-Backs' }
    ]
  },
  'gym-equipment-maintenance-checklist': {
    file: 'blog-gym-equipment-maintenance-checklist.html',
    title: 'Gym Equipment Maintenance Checklist & SOP | GymLedger',
    desc: 'Preventative equipment maintenance checklist for gym owners: daily cable inspections, treadmill belt lubrication, bolt torque checks, and servicing logs.',
    related: [
      { slug: 'gym-front-desk-sop', label: 'Front-Desk SOP: Standard Operating Procedures for Gym Staff' },
      { slug: 'gym-membership-agreement-waiver-guide', label: 'Gym Membership Agreement & Liability Waiver Key Clauses' },
      { slug: 'gym-budget-cashflow-forecast', label: 'How to Build a Monthly Cash Flow Budget for a Small Gym' }
    ]
  },
  'gym-front-desk-sop': {
    file: 'blog-gym-front-desk-sop.html',
    title: 'Front-Desk SOP for Gym Receptionists | GymLedger',
    desc: 'Standard operating procedure (SOP) template for gym receptionists: opening checklists, walk-in tour scripts, fee collection, and shift handovers.',
    related: [
      { slug: 'gym-member-onboarding-first-30-days', label: 'Gym Member Onboarding Checklist: How to Keep New Joiners' },
      { slug: 'collect-gym-fees-on-time', label: 'How to Collect Monthly Gym Fees on Time (Without Awkward Talks)' },
      { slug: 'biometric-vs-qr-gym-attendance', label: 'Biometric vs. QR-Code Attendance: Full Comparison for Gyms' }
    ]
  },
  'gym-member-onboarding-first-30-days': {
    file: 'blog-gym-member-onboarding-first-30-days.html',
    title: 'Gym Member Onboarding: First 30 Days Guide | GymLedger',
    desc: '30-day member onboarding framework for gyms: Day 1 orientation, Day 7 soreness check-in, Day 14 habit formation, and Day 30 retention milestones.',
    related: [
      { slug: 'reduce-gym-member-churn', label: 'How to Reduce Gym Member Churn: 7 Practical Steps' },
      { slug: 'gym-community-building-ideas', label: '8 Low-Cost Ways to Build a Strong Community in Your Gym' },
      { slug: 'gym-front-desk-sop', label: 'Front-Desk SOP: Standard Operating Procedures for Receptionists' }
    ]
  },
  'gym-membership-agreement-waiver-guide': {
    file: 'blog-gym-membership-agreement-waiver-guide.html',
    title: 'Gym Membership Agreement & Waiver Guide | GymLedger',
    desc: 'Essential legal clauses for gym contracts: liability waivers, assumption of risk, freeze policies, locker rules, and member safety disclosures.',
    related: [
      { slug: 'gst-rules-for-gyms-india', label: 'GST Rules, Invoicing & Tax Compliance Guide for Indian Gyms' },
      { slug: 'handle-gym-fee-defaulters', label: 'How to Handle Defaulters and Collect Overdue Gym Fees' },
      { slug: 'gym-front-desk-sop', label: 'Front-Desk SOP: Standard Operating Procedures for Gym Staff' }
    ]
  },
  'handle-gym-fee-defaulters': {
    file: 'blog-handle-gym-fee-defaulters.html',
    title: 'How to Handle Overdue Gym Fee Defaulters | GymLedger',
    desc: 'Step-by-step framework to collect overdue gym dues politely, eliminate front-desk awkwardness, and recover pending payments without losing members.',
    related: [
      { slug: 'collect-gym-fees-on-time', label: 'How to Collect Monthly Gym Fees on Time (Without Awkward Talks)' },
      { slug: 'whatsapp-scripts-gym-renewals', label: '10 High-Converting WhatsApp Message Templates for Renewals' },
      { slug: 'annual-vs-monthly-gym-memberships', label: 'Annual vs Monthly Gym Memberships: Pricing Psychology' }
    ]
  },
  'personal-trainer-commission-models': {
    file: 'blog-personal-trainer-commission-models.html',
    title: 'Personal Trainer Commission Models for Gyms | GymLedger',
    desc: 'Personal trainer compensation models for gym owners: base salary, percentage splits (50/50, 60/40), floor duty retainers, and tiered bonuses.',
    related: [
      { slug: 'gym-budget-cashflow-forecast', label: 'How to Build a Monthly Cash Flow Budget for a Small Gym' },
      { slug: 'gym-front-desk-sop', label: 'Front-Desk SOP: Standard Operating Procedures for Gym Receptionists' },
      { slug: 'reduce-gym-member-churn', label: 'How to Reduce Gym Member Churn: 7 Practical Steps' }
    ]
  },
  'reduce-gym-member-churn': {
    file: 'blog-reduce-gym-member-churn.html',
    title: 'How to Reduce Gym Member Churn: 7 Steps | GymLedger',
    desc: '7 practical strategies for independent gym owners to reduce member drop-off, spot unengaged members early, and boost annual retention rates.',
    related: [
      { slug: 'gym-member-onboarding-first-30-days', label: 'Gym Member Onboarding Checklist: First 30 Days Retention Guide' },
      { slug: 'gym-attendance-tracking-guide', label: 'Gym Attendance Tracking: What to Measure and Why It Matters' },
      { slug: 'whatsapp-scripts-gym-renewals', label: '10 High-Converting WhatsApp Templates for Gym Fee Reminders' }
    ]
  },
  'whatsapp-scripts-gym-renewals': {
    file: 'blog-whatsapp-scripts-gym-renewals.html',
    title: '10 WhatsApp Templates for Gym Renewals | GymLedger',
    desc: 'Copy-and-paste WhatsApp scripts for gym owners: polite renewal reminders, expired member win-backs, 14-day absence check-ins, and milestone messages.',
    related: [
      { slug: 'collect-gym-fees-on-time', label: 'How to Collect Monthly Gym Fees on Time (Without Awkward Talks)' },
      { slug: 'handle-gym-fee-defaulters', label: 'How to Handle Defaulters and Collect Overdue Gym Fees' },
      { slug: 'reduce-gym-member-churn', label: 'How to Reduce Gym Member Churn: 7 Practical Steps' }
    ]
  }
};

// 2. Definition of Marketing Pages metadata
const MARKETING_PAGES = {
  'features.html': {
    cleanUrl: '/features',
    title: 'Gym Management Software Features | GymLedger',
    desc: 'Track member records, monthly fee collection, front-desk attendance check-in, and instant digital receipts with GymLedger. Start your free trial.'
  },
  'pricing.html': {
    cleanUrl: '/pricing',
    title: 'Gym Management Software Pricing — Flat ₹149/mo | GymLedger',
    desc: 'Transparent gym software pricing in India. Free 30-day trial, then ₹149/mo flat. Unlimited members, attendance check-ins, and digital receipts.'
  },
  'about.html': {
    cleanUrl: '/about',
    title: 'About GymLedger — Gym Software for Indian Gyms',
    desc: 'Learn about GymLedger: simple, transparent gym management software built to help independent gym and fitness studio owners across India streamline daily ops.'
  },
  'contact.html': {
    cleanUrl: '/contact',
    title: 'Contact GymLedger — Support & Inquiries',
    desc: 'Get in touch with the GymLedger team. Reach us for product queries, account support, or feedback on our gym management platform.'
  },
  'gym-churn-calculator.html': {
    cleanUrl: '/gym-churn-calculator',
    title: 'Gym Member Churn Calculator | GymLedger',
    desc: 'Free churn calculator: measure monthly gym churn rate, annualized revenue lost to cancellations, and projected profit gains from improved member retention.'
  },
  'gym-pricing-calculator.html': {
    cleanUrl: '/gym-pricing-calculator',
    title: 'Gym Membership Pricing Calculator | GymLedger',
    desc: 'Free gym pricing calculator: calculate monthly operating costs, member break-even point, and recommended membership fees for monthly and annual plans.'
  },
  'faq.html': {
    cleanUrl: '/faq',
    title: 'Frequently Asked Questions — GymLedger FAQ',
    desc: 'Frequently asked questions about GymLedger gym management software: pricing, hardware setup, QR check-ins, member data security, and free trials.'
  },
  'what-is-gymledger.html': {
    cleanUrl: '/what-is-gymledger',
    title: 'What is GymLedger? Gym Software Overview',
    desc: 'GymLedger is gym management software for Indian gyms. It handles member records, QR check-ins, fee collections, and receipts with a free 30-day trial.'
  },
  'best-gym-management-software-india.html': {
    cleanUrl: '/best-gym-management-software-india',
    title: 'Best Gym Management Software in India | GymLedger',
    desc: 'Factual comparison of gym management software in India: pricing, offline reliability, ease of use, and key features for independent fitness clubs.'
  },
  'gym-software-for-small-gyms-india.html': {
    cleanUrl: '/gym-software-for-small-gyms-india',
    title: 'Gym Software for Small Gyms in India | GymLedger',
    desc: 'Affordable, easy gym management software for small gyms in India. Flat ₹149/mo, no hardware required, fast mobile attendance, and instant receipts.'
  },
  'compare/gymledger-vs-excel.html': {
    cleanUrl: '/compare/gymledger-vs-excel',
    title: 'GymLedger vs Excel for Gym Management | GymLedger',
    desc: 'Compare GymLedger vs Excel spreadsheets for gym management: automated expiry alerts, QR attendance check-ins, payment tracking, and data security.'
  },
  'compare/gymledger-vs-paper-register.html': {
    cleanUrl: '/compare/gymledger-vs-paper-register',
    title: 'GymLedger vs Paper Register for Gyms | GymLedger',
    desc: 'Why Indian gyms are upgrading from paper registers to GymLedger: prevent fee fraud, stop manual check-in logbooks, and automate fee renewal reminders.'
  },
  'blog.html': {
    cleanUrl: '/blog',
    title: 'Gym Management Guides & Free Tools | GymLedger',
    desc: 'Actionable gym management guides and free calculators for Indian gym owners: fee collection, member retention, GST compliance, and front-desk SOPs.'
  },
  'terms.html': {
    cleanUrl: '/terms',
    title: 'Terms of Service — GymLedger',
    desc: 'The terms that apply when you use the GymLedger website and gym management workspace.',
    noindex: true
  },
  'privacy.html': {
    cleanUrl: '/privacy',
    title: 'Privacy Policy — GymLedger',
    desc: 'How GymLedger collects, uses and protects information, including cookies and third-party advertising on our public pages.',
    noindex: true
  },
  'cookies.html': {
    cleanUrl: '/cookies',
    title: 'Cookie Policy & Session Info — GymLedger',
    desc: 'Technical documentation of cookies, security controls and zero-tracking storage technologies used in GymLedger.',
    noindex: true
  },
  'data-deletion.html': {
    cleanUrl: '/data-deletion',
    title: 'Data Deletion & Account Closure — GymLedger',
    desc: 'Procedures and guidelines for exporting records, removing members, and permanent account closure on GymLedger under DPDP Act 2023.',
    noindex: true
  },
  'request-account.html': {
    cleanUrl: '/request-account',
    title: 'Request an Account — GymLedger',
    desc: 'Request account access for GymLedger gym management software. Start your 30-day free trial with full feature access.'
  },
  'index.html': {
    cleanUrl: '/',
    title: 'GymLedger | Gym Management Software India',
    desc: 'Simple, transparent gym management software for Indian gyms. Manage members, attendance check-in, and fee receipts with a free 30-day trial.'
  }
};

// 3. Helper to replace all internal links from .html to clean URLs
function cleanInternalLinks(html) {
  // Replace blog post links
  for (const slug of Object.keys(BLOG_POSTS)) {
    html = html.replace(new RegExp(`/blog-${slug}\\.html`, 'g'), `/blog/${slug}`);
    html = html.replace(new RegExp(`/blog-${slug}(?![\\w\\-])`, 'g'), `/blog/${slug}`);
  }
  // Replace blog hub link
  html = html.replace(/\/blog\.html/g, '/blog');
  
  // Replace marketing & legal page links
  const pageMap = [
    ['/features.html', '/features'],
    ['/pricing.html', '/pricing'],
    ['/about.html', '/about'],
    ['/contact.html', '/contact'],
    ['/gym-churn-calculator.html', '/gym-churn-calculator'],
    ['/gym-pricing-calculator.html', '/gym-pricing-calculator'],
    ['/faq.html', '/faq'],
    ['/what-is-gymledger.html', '/what-is-gymledger'],
    ['/best-gym-management-software-india.html', '/best-gym-management-software-india'],
    ['/gym-software-for-small-gyms-india.html', '/gym-software-for-small-gyms-india'],
    ['/compare/gymledger-vs-excel.html', '/compare/gymledger-vs-excel'],
    ['/compare/gymledger-vs-paper-register.html', '/compare/gymledger-vs-paper-register'],
    ['/terms.html', '/terms'],
    ['/privacy.html', '/privacy'],
    ['/cookies.html', '/cookies'],
    ['/data-deletion.html', '/data-deletion'],
    ['/request-account.html', '/request-account']
  ];

  for (const [oldUrl, newUrl] of pageMap) {
    html = html.replace(new RegExp(oldUrl, 'g'), newUrl);
  }

  return html;
}

// 4. Update Blog Post Files
console.log('--- Updating 15 Blog Post HTML Files ---');
for (const [slug, info] of Object.entries(BLOG_POSTS)) {
  const filePath = path.join(publicDir, info.file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Update Title
  content = content.replace(/<title>[\s\S]*?<\/title>/i, `<title>${info.title}</title>`);

  // Update Meta Description
  if (content.match(/<meta\s+name=["']description["']/i)) {
    content = content.replace(/<meta\s+name=["']description["']\s+content=["'][^"']*["']/i, `<meta name="description" content="${info.desc}">`);
  } else {
    content = content.replace('</title>', `</title>\n  <meta name="description" content="${info.desc}">`);
  }

  // Update Canonical
  const canonicalUrl = `https://gymledger.online/blog/${slug}`;
  if (content.match(/<link\s+rel=["']canonical["']/i)) {
    content = content.replace(/<link\s+rel=["']canonical["']\s+href=["'][^"']*["']/i, `<link rel="canonical" href="${canonicalUrl}">`);
  } else {
    content = content.replace('</title>', `</title>\n  <link rel="canonical" href="${canonicalUrl}">`);
  }

  // Clean internal links
  content = cleanInternalLinks(content);

  // Insert or Update Related Articles Section
  const relatedHtml = `
    <!-- Related Articles -->
    <section class="related-articles" style="margin:40px 0 24px;padding:24px;border:1px solid rgba(255,255,255,0.1);border-radius:12px;background:rgba(255,255,255,0.02)">
      <h3 style="margin-top:0;font-size:1.15rem;color:var(--text,#fff)">Related Guides &amp; Resources</h3>
      <ul style="list-style:none;padding:0;margin:14px 0 16px;display:flex;flex-direction:column;gap:12px">
${info.related.map(r => `        <li>&rarr; <a href="/blog/${r.slug}" style="color:var(--accent,#3ddc84);font-weight:600;text-decoration:underline">${r.label}</a></li>`).join('\n')}
        <li style="margin-top:4px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08)">&rarr; <a href="/features" style="color:var(--text,#fff);font-weight:600">Explore GymLedger Features: Fees, Attendance &amp; Receipts &rarr;</a></li>
      </ul>
    </section>`;

  // Remove existing related-articles section if any
  content = content.replace(/<!-- Related Articles -->[\s\S]*?<\/section>/i, '');
  content = content.replace(/<section class="related-articles"[\s\S]*?<\/section>/i, '');

  // Place relatedHtml right before the "Back to all guides" or author box or </article>
  if (content.includes('class="author-box"')) {
    content = content.replace(/(<div class="author-box">)/, `${relatedHtml}\n\n      $1`);
  } else if (content.includes('</article>')) {
    content = content.replace('</article>', `${relatedHtml}\n    </article>`);
  }

  // Ensure "Back to all guides" link is /blog
  content = content.replace(/href=["']\/blog\.html["']/g, 'href="/blog"');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated blog: ${info.file} -> /blog/${slug}`);
}

// 5. Update Marketing & Legal Pages
console.log('\n--- Updating Marketing and Legal Pages ---');
for (const [fileRel, info] of Object.entries(MARKETING_PAGES)) {
  const filePath = path.join(publicDir, fileRel);
  if (!fs.existsSync(filePath)) {
    console.warn(`File does not exist: ${filePath}`);
    continue;
  }
  let content = fs.readFileSync(filePath, 'utf8');

  // Update Title
  content = content.replace(/<title>[\s\S]*?<\/title>/i, `<title>${info.title}</title>`);

  // Update Meta Description
  if (content.match(/<meta\s+name=["']description["']/i)) {
    content = content.replace(/<meta\s+name=["']description["']\s+content=["'][^"']*["']/i, `<meta name="description" content="${info.desc}">`);
  } else {
    content = content.replace('</title>', `</title>\n  <meta name="description" content="${info.desc}">`);
  }

  // Update Canonical
  const canonicalUrl = `https://gymledger.online${info.cleanUrl === '/' ? '/' : info.cleanUrl}`;
  if (content.match(/<link\s+rel=["']canonical["']/i)) {
    content = content.replace(/<link\s+rel=["']canonical["']\s+href=["'][^"']*["']/i, `<link rel="canonical" href="${canonicalUrl}">`);
  } else {
    content = content.replace('</title>', `</title>\n  <link rel="canonical" href="${canonicalUrl}">`);
  }

  // Handle Noindex
  if (info.noindex) {
    if (content.match(/<meta\s+name=["']robots["']/i)) {
      content = content.replace(/<meta\s+name=["']robots["']\s+content=["'][^"']*["']/i, `<meta name="robots" content="noindex, follow">`);
    } else {
      content = content.replace('</title>', `</title>\n  <meta name="robots" content="noindex, follow">`);
    }
  }

  // Clean internal links
  content = cleanInternalLinks(content);

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated page: ${fileRel} -> canonical ${canonicalUrl}`);
}

// 6. Update public/app.js to use clean URLs
console.log('\n--- Updating public/app.js internal links ---');
const appJsPath = path.join(publicDir, 'app.js');
let appJsContent = fs.readFileSync(appJsPath, 'utf8');
appJsContent = cleanInternalLinks(appJsContent);
fs.writeFileSync(appJsPath, appJsContent, 'utf8');
console.log('Updated public/app.js.');

console.log('\nAll HTML files and public/app.js processed successfully.');
