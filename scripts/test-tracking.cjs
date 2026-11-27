async function testTracking() {
  const res = await fetch('https://gymledger.online/?utm_medium=cpc&utm_source=google');
  const t = await res.text();
  const m = t.match(/<link[^>]*rel=["']canonical["'][^>]*>/i);
  console.log('Tracking Status:', res.status);
  console.log('Canonical Tag:', m ? m[0] : 'NONE');
}
testTracking();
