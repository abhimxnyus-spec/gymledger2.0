const fs = require('fs');

const files = ['public/terms.html', 'public/privacy.html', 'public/cookies.html', 'public/data-deletion.html'];
for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  console.log(`=== ${f} ===`);
  const head = content.slice(0, content.indexOf('</head>'));
  console.log(head);
}
