const fs = require('fs');

function cleanFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Map neutrals & brand colors
  const colorMap = [
    // Text colors
    [/#ffffff\b/gi, 'var(--text)'],
    [/#fff\b/gi, 'var(--text)'],
    [/#f3f4f6\b/gi, 'var(--text)'],
    [/#eef4f0\b/gi, 'var(--text)'],
    [/#e2e8f0\b/gi, 'var(--text)'],
    [/#c1f0d0\b/gi, 'var(--text)'],
    [/#a7f3d0\b/gi, 'var(--text)'],
    [/#d1fae5\b/gi, 'var(--text)'],
    [/#86efac\b/gi, 'var(--text)'],

    // Text dim / muted
    [/#6e8074\b/gi, 'var(--text-dim)'],
    [/#94a3b8\b/gi, 'var(--text-muted)'],

    // Surfaces & background darks
    [/#000000\b/gi, 'var(--bg)'],
    [/#000\b/gi, 'var(--bg)'],
    [/#070c09\b/gi, 'var(--surface)'],
    [/#101913\b/gi, 'var(--surface)'],
    [/#0a110d\b/gi, 'var(--surface)'],
    [/#0d1811\b/gi, 'var(--surface-2)'],
    [/#0d1812\b/gi, 'var(--surface-2)'],
    [/#0d1813\b/gi, 'var(--surface-2)'],
    [/#10281a\b/gi, 'var(--surface-2)'],
    [/#111d16\b/gi, 'var(--surface-2)'],
    [/#0c1310\b/gi, 'var(--surface)'],
    [/#0e1612\b/gi, 'var(--surface)'],
    [/#132b1d\b/gi, 'var(--surface-2)'],
    [/#102519\b/gi, 'var(--surface-2)'],
    [/#0e1711\b/gi, 'var(--surface)'],
    [/#0d1510\b/gi, 'var(--surface)'],
    [/#1c2e22\b/gi, 'var(--surface-2)'],
    [/#1e452c\b/gi, 'var(--surface-2)'],
    [/#111714\b/gi, 'var(--surface)'],
    [/#1f3527\b/gi, 'var(--surface-2)'],
    [/#15221c\b/gi, 'var(--surface-2)'],
    [/#1c1917\b/gi, 'var(--surface)'],
    [/#0d1f14\b/gi, 'var(--surface-2)'],
    [/#090d0a\b/gi, 'var(--surface)'],
    [/#1a291f\b/gi, 'var(--surface-2)'],
    [/#223829\b/gi, 'var(--surface-2)'],
    [/#13120e\b/gi, 'var(--surface)'],
    [/#091a11\b/gi, 'var(--surface-2)'],
    [/#1a1408\b/gi, 'var(--surface)'],
    [/#0d0a04\b/gi, 'var(--surface)'],
    [/#1f2d24\b/gi, 'var(--border)'],
    [/#1a2a20\b/gi, 'var(--surface-2)'],

    // Borders
    [/#234730\b/gi, 'var(--border)'],
    [/#294334\b/gi, 'var(--border)'],
    [/#1e3325\b/gi, 'var(--border)'],
    [/#1f3d28\b/gi, 'var(--border)'],
    [/#204b31\b/gi, 'var(--border-strong)'],
    [/#166534\b/gi, 'var(--border-strong)'],
    [/#235637\b/gi, 'var(--border)'],
    [/#1f3828\b/gi, 'var(--border)'],
    [/#225433\b/gi, 'var(--border)'],
    [/#234b33\b/gi, 'var(--border)'],
    [/#4a3d1c\b/gi, 'var(--border)'],
    [/#38250e\b/gi, 'var(--border)'],

    // Accents
    [/#064e3b\b/gi, 'var(--accent)'],
    [/#059669\b/gi, 'var(--accent)'],
    [/#6ee7b7\b/gi, 'var(--accent)']
  ];

  for (const [pat, rep] of colorMap) {
    content = content.replace(pat, rep);
  }

  fs.writeFileSync(filePath, content, 'utf8');
}

cleanFile('public/styles.css');
cleanFile('public/app.js');
console.log('Complete cleanup applied to styles.css and app.js');
