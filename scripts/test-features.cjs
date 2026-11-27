async function check() {
  const res = await fetch('https://gymledger.online/features');
  const t = await res.text();
  console.log('Features Title:', (t.match(/<title>([^<]*)<\/title>/i) || [])[1]);
  console.log('Features H1:', (t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]);
}
check();
