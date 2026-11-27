const fs = require('fs');

function applyStrictPalette(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Specific hexes to strict palette mapping:
  const map = [
    // index.html noscript & accents
    [/#f5f7f6/gi, 'var(--text)'],
    [/#101713/gi, 'var(--surface)'],
    [/#1f2d24/gi, 'var(--border)'],
    [/#d1d5db/gi, 'var(--text-muted)'],
    [/#4ade80/gi, 'var(--accent)'],
    [/#6b7280/gi, 'var(--text-dim)'],

    // src/index.js selfie & public endpoints
    [/#1f3527/gi, 'var(--border)'],
    [/#10b981/gi, 'var(--accent)'],
    [/#34d399/gi, 'var(--accent)'],
    [/#059669/gi, 'var(--accent)'],
    [/#8ea195/gi, 'var(--text-muted)'],
    [/#a18e8e/gi, 'var(--text-muted)'],
    [/#351f1f/gi, 'var(--border)'],
    [/#f1f5f2/gi, 'var(--text)'],
    [/#1e3324/gi, 'var(--border)'],
    [/#a7b8ad/gi, 'var(--text-muted)'],
    [/#070d0a/gi, 'var(--input-bg)'],
    [/#234730/gi, 'var(--border)'],
    [/#83978a/gi, 'var(--text-dim)'],
    [/#042414/gi, 'var(--on-accent)'],
    [/#19241e/gi, 'var(--surface-2)'],
    [/#273e30/gi, 'var(--border)'],
    [/#203127/gi, 'var(--surface-2)'],
    [/#6e8074/gi, 'var(--text-dim)'],

    // styles.css specific hexes
    [/#d2ded6/gi, 'var(--text-muted)'],
    [/#e0e9e3/gi, 'var(--text)'],
    [/#3bf09b/gi, 'var(--accent)'],
    [/#9fb1a4/gi, 'var(--text-muted)'],
    [/#9dff74/gi, 'var(--accent)'],
    [/#1a3c27/gi, 'var(--border)'],
    [/#050a07/gi, 'var(--bg)'],
    [/#1a2b20/gi, 'var(--border)'],
    [/#111814/gi, 'var(--surface)'],
    [/#0c120f/gi, 'var(--surface)'],
    [/#2b563a/gi, 'var(--border)'],
    [/#15221b/gi, 'var(--surface-2)'],
    [/#11281c/gi, 'var(--surface-2)'],
    [/#10261a/gi, 'var(--surface-2)'],
    [/#223e2b/gi, 'var(--border)'],
    [/#192d21/gi, 'var(--surface-2)'],
    [/#131d17/gi, 'var(--surface)'],
    [/#1d2d23/gi, 'var(--border)'],
    [/#121b16/gi, 'var(--surface)'],
    [/#1b452d/gi, 'var(--surface-2)'],
    [/#0f2619/gi, 'var(--surface)'],
    [/#3b2226/gi, 'var(--border)'],
    [/#1a1012/gi, 'var(--surface)'],
    [/#142018/gi, 'var(--surface)'],
    [/#243d2c/gi, 'var(--border)'],
    [/#295a3a/gi, 'var(--border)'],
    [/#5a6b60/gi, 'var(--text-dim)'],
    [/#0d1110/gi, 'var(--surface)'],
    [/#111815/gi, 'var(--surface)'],
    [/#1a2c20/gi, 'var(--border)'],
    [/#132219/gi, 'var(--surface-2)'],
    [/#224d33/gi, 'var(--border)'],
    [/#101c15/gi, 'var(--surface)'],
    [/#38a169/gi, 'var(--border)'],
    [/#0f1712/gi, 'var(--surface)'],
    [/#2b1805/gi, 'var(--surface)'],
    [/#78350f/gi, 'var(--border)'],
    [/#330d11/gi, 'var(--surface)'],
    [/#7f1d1d/gi, 'var(--border)'],
    [/#0b1a11/gi, 'var(--surface)'],
    [/#1f3325/gi, 'var(--border)']
  ];

  for (const [p, r] of map) {
    content = content.replace(p, r);
  }

  fs.writeFileSync(filePath, content, 'utf8');
}

applyStrictPalette('public/index.html');
applyStrictPalette('src/index.js');
applyStrictPalette('public/styles.css');
console.log('Strict palette conversion complete.');
