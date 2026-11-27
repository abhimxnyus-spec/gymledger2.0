async function verify() {
  const r1 = await fetch('https://gymledger.online/');
  const t1 = await r1.text();
  console.log('Root status:', r1.status);
  console.log('Root title check:', t1.includes('<title>GymLedger - Gym Management Software for Membership, Fees &amp; Attendance</title>'));
  console.log('Root meta description check:', t1.includes('Simple gym management app for Indian gyms: track memberships, monthly fees, attendance check-ins and receipts in one private workspace. Start a free 30-day trial.'));
  console.log('Root JSON-LD check:', t1.includes('"SoftwareApplication"') && t1.includes('"FAQPage"'));
  console.log('Root noscript check:', t1.includes('Simple Gym Management Software') && t1.includes('abhimxnyus@zohomail.in'));
  console.log('Root app shell intact:', t1.includes('<div id="app"><div class="loading">GYMLEDGER <span>LOADING WORKSPACE…</span></div></div>'));

  const r2 = await fetch('https://gymledger.online/features');
  const t2 = await r2.text();
  console.log('\nFeatures status:', r2.status);
  console.log('Features H1 check:', t2.includes('<h1>Gym management software for fees, members and attendance</h1>'));
  console.log('Features canonical check:', t2.includes('https://gymledger.online/features'));
  console.log('Features JSON-LD check:', t2.includes('"SoftwareApplication"') && t2.includes('"FAQPage"'));
  console.log('Features trial section check:', t2.includes('Start Your Free 30-Day Trial Today'));
  console.log('Features FAQ check:', t2.includes('Frequently Asked Questions'));

  const r3 = await fetch('https://gymledger.online/robots.txt');
  const t3 = await r3.text();
  console.log('\nRobots.txt check:', t3.includes('Allow: /features'));

  const r4 = await fetch('https://gymledger.online/sitemap.xml');
  const t4 = await r4.text();
  console.log('Sitemap.xml check:', t4.includes('https://gymledger.online/features'));
}

verify().catch(console.error);
