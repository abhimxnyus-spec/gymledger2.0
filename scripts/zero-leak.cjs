const fs = require('fs');

let css = fs.readFileSync('public/styles.css', 'utf8');

const finalPass = [
  // Trial badges & status pills -> var(--border-strong) / var(--surface-2) / var(--accent)
  [/#1a1908/gi, 'var(--surface-2)'],
  [/#4a3e14/gi, 'var(--border)'],
  [/#fde047/gi, 'var(--accent)'],
  [/#93c5fd/gi, 'var(--text)'],
  [/#172554/gi, 'var(--surface-2)'],
  [/#3b82f6/gi, 'var(--accent)'],
  [/#d8b4fe/gi, 'var(--accent)'],
  [/#2e1065/gi, 'var(--surface-2)'],
  [/#7c3aed/gi, 'var(--accent)'],
  [/#2e2205/gi, 'var(--surface-2)'],
  [/#ca8a04/gi, 'var(--accent)'],
  [/#60a5fa/gi, 'var(--accent)'],
  [/#2e2305/gi, 'var(--surface-2)'],
  [/#d97706/gi, 'var(--border-strong)'],
  [/#cbd5e1/gi, 'var(--text-muted)'],
  [/#1e293b/gi, 'var(--surface-2)'],
  [/#475569/gi, 'var(--border)'],
  [/#991b1b/gi, 'var(--border)'],
  [/#311313/gi, 'var(--surface)'],
  [/#221316/gi, 'var(--surface)'],
  [/#5a1f29/gi, 'var(--border)'],
  [/#3b3917/gi, 'var(--border)'],
  [/#fef08a/gi, 'var(--text)'],
  [/#221a12/gi, 'var(--surface)'],
  [/#5a3818/gi, 'var(--border)'],
  [/#fed7aa/gi, 'var(--text)'],
  [/#4a3818/gi, 'var(--border)'],
  [/#fde68a/gi, 'var(--text)'],
  [/#1e3c27/gi, 'var(--border)'],
  [/#142118/gi, 'var(--border)'],
  [/#0f1812/gi, 'var(--surface)'],
  [/#234d32/gi, 'var(--border)'],
  [/#1a281e/gi, 'var(--border)'],
  [/#14281b/gi, 'var(--surface-2)'],
  [/#24563a/gi, 'var(--border)'],
  [/#c5d6ca/gi, 'var(--text-muted)'],
  [/#1e3b26/gi, 'var(--border)'],
  [/#173824/gi, 'var(--surface-2)'],
  [/#192a1f/gi, 'var(--surface-2)'],
  [/#2b5638/gi, 'var(--border)'],
  [/#079b54/gi, 'var(--border)'],
  [/#06331d/gi, 'var(--surface-2)'],
  [/#030906/gi, 'var(--bg)'],
  [/#04140b/gi, 'var(--surface)'],
  [/#d9ff75/gi, 'var(--accent)'],
  [/#547b28/gi, 'var(--border)'],
  [/#1c3013/gi, 'var(--surface-2)'],
  [/#dfff8b/gi, 'var(--accent)'],
  [/#31e992/gi, 'var(--accent)'],
  [/#b2c1b7/gi, 'var(--text-muted)'],
  [/#aebfb3/gi, 'var(--text-muted)'],
  [/#30ee9a/gi, 'var(--accent)'],
  [/#dc2626/gi, 'var(--danger)']
];

for (const [p, r] of finalPass) {
  css = css.replace(p, r);
}

fs.writeFileSync('public/styles.css', css, 'utf8');
console.log('styles.css zero-leak pass completed.');
