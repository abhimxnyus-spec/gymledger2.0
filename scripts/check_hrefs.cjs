const fs = require('fs');
['public/app.js', 'src/index.js'].forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('href="${') || l.includes("href='${")) {
      console.log(`${file}:${i + 1}: ${l.trim()}`);
    }
  });
});
