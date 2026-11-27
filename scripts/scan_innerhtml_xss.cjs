const fs = require('fs');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

// Match all .innerHTML = `...` or .innerHTML += `...`
const regex = /\.innerHTML\s*\+?=\s*`([\s\S]*?)`/g;
let match;
const suspicious = [];

while ((match = regex.exec(code)) !== null) {
  const content = match[1];
  const offset = match.index;
  const lineNum = code.slice(0, offset).split('\n').length;
  
  const exprs = content.match(/\$\{([^}]+)\}/g) || [];
  for (const exp of exprs) {
    const raw = exp.slice(2, -1).trim();
    if (
      !raw.startsWith('esc(') &&
      !raw.startsWith('money(') &&
      !raw.startsWith('Number(') &&
      !raw.startsWith('formatDate') &&
      !raw.startsWith('Math.') &&
      !raw.startsWith('today()') &&
      !raw.startsWith('t(') &&
      !raw.match(/^\d+$/) &&
      !raw.includes('.length') &&
      !raw.includes('.map(') &&
      !raw.includes('render') &&
      !raw.includes('Html') &&
      !raw.includes('HTML') &&
      !raw.includes('svg') &&
      !raw.includes('Svg')
    ) {
      suspicious.push({ line: lineNum, raw });
    }
  }
}

console.log(`Found ${suspicious.length} candidate expressions:`);
suspicious.forEach(s => console.log(`L~${s.line}: ${s.raw}`));
