const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '..', 'src', 'index.js');
const src = fs.readFileSync(srcPath, 'utf8');

// Scan all SQL queries in src/index.js
const sqlRegex = /env\.DB\.prepare\(\s*([`'"])([\s\S]*?)\1\s*\)/g;
let sqlMatch;
let sqlCount = 0;
const sqlIssues = [];

while ((sqlMatch = sqlRegex.exec(src)) !== null) {
  sqlCount++;
  const rawSql = sqlMatch[2];
  const lineNum = src.slice(0, sqlMatch.index).split('\n').length;

  // Check for string interpolation/concatenation in SQL: `${...}` or `+`
  if (sqlMatch[1] === '`' && /\$\{[^}]+\}/.test(rawSql)) {
    sqlIssues.push({
      line: lineNum,
      type: 'SQL_INTERPOLATION',
      sql: rawSql.trim().replace(/\s+/g, ' ').slice(0, 150)
    });
  }

  // Check multi-tenant queries on member/payment/attendance/trainer/shop tables missing gym_id
  const lower = rawSql.toLowerCase();
  const tables = ['members', 'payments', 'attendance', 'trainers', 'shop_items', 'plans', 'trial_customers'];
  for (const t of tables) {
    if (new RegExp(`\\bfrom\\s+${t}\\b|\\bupdate\\s+${t}\\b|\\bdelete\\s+from\\s+${t}\\b`).test(lower)) {
      if (!lower.includes('gym_id') && !lower.includes('where id =') && !lower.includes('count(')) {
        sqlIssues.push({
          line: lineNum,
          type: 'MISSING_GYM_ID',
          table: t,
          sql: rawSql.trim().replace(/\s+/g, ' ').slice(0, 150)
        });
      }
    }
  }
}

console.log(`Total SQL queries analyzed: ${sqlCount}`);
console.log(`Potential SQL issues found: ${sqlIssues.length}`);
sqlIssues.forEach(i => console.log(`[Line ${i.line}] ${i.type}: ${i.sql || i.table}`));
