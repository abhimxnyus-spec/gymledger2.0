const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');
for (const f of fs.readdirSync(publicDir)) {
  if (f.endsWith('.html')) {
    let content = fs.readFileSync(path.join(publicDir, f), 'utf8');
    if (content.includes('>>')) {
      console.log(`Found >> in ${f}`);
      content = content.replace(/>>/g, '>');
      fs.writeFileSync(path.join(publicDir, f), content, 'utf8');
    }
  }
}
const compareDir = path.join(publicDir, 'compare');
if (fs.existsSync(compareDir)) {
  for (const f of fs.readdirSync(compareDir)) {
    if (f.endsWith('.html')) {
      let content = fs.readFileSync(path.join(compareDir, f), 'utf8');
      if (content.includes('>>')) {
        console.log(`Found >> in compare/${f}`);
        content = content.replace(/>>/g, '>');
        fs.writeFileSync(path.join(compareDir, f), content, 'utf8');
      }
    }
  }
}
console.log('Checked and cleaned all >>');
