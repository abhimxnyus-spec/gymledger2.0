const fs = require('fs');

async function testBlog() {
  const res = await fetch('https://gymledger.online/blog/annual-vs-monthly-gym-memberships');
  console.log('Status:', res.status);
  console.log('Headers:', Object.fromEntries(res.headers.entries()));
  const text = await res.text();
  console.log('First 300 chars:', text.slice(0, 300));
}

testBlog();
