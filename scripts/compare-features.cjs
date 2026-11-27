const fs = require('fs');
const f1 = fs.readFileSync('public/features/index.html', 'utf8');
const f2 = fs.readFileSync('public/features.html', 'utf8');
console.log('f1 length:', f1.length, 'f2 length:', f2.length);
console.log('f1 includes AdSense:', f1.includes('ca-pub-7683641548248831'));
console.log('f2 includes AdSense:', f2.includes('ca-pub-7683641548248831'));
