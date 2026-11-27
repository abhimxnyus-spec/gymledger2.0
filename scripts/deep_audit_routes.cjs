const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '..', 'src', 'index.js');
const src = fs.readFileSync(srcPath, 'utf8');

// Let's find all route blocks inside routeApi
// In src/index.js, routes are mostly:
// if (path === "..." && method === "...") or if (path.startsWith("...")) or if (match)
const lines = src.split('\n');

const routeBlocks = [];
let currentBlock = null;

for (let i = 5128; i < 13309; i++) {
  const line = lines[i];
  // Check for route declaration
  const isRouteStart = /^\s*(?:else\s+)?if\s*\((?:path|url\.pathname|method|[\w]+Match)/.test(line) &&
                      (line.includes('"/api/') || line.includes("'/api/") || line.includes('path ===') || line.includes('path.startsWith') || line.includes('Match'));
  if (isRouteStart) {
    if (currentBlock) {
      currentBlock.endLine = i;
      routeBlocks.push(currentBlock);
    }
    currentBlock = {
      startLine: i + 1,
      header: line.trim(),
      content: [line]
    };
  } else if (currentBlock) {
    currentBlock.content.push(line);
  }
}
if (currentBlock) {
  currentBlock.endLine = 13309;
  routeBlocks.push(currentBlock);
}

console.log(`Discovered ${routeBlocks.length} route blocks in routeApi.`);

// For each block, check auth and gym_id
const auditResults = [];

for (const rb of routeBlocks) {
  const text = rb.content.join('\n');
  const hasRequireUser = text.includes('requireUser') || text.includes('requireSuperAdmin') || text.includes('user =');
  const hasDbCall = text.includes('env.DB.prepare');
  
  // Public routes whitelist
  const isPublicExpected = rb.header.includes('/api/health') ||
                           rb.header.includes('/api/pricing') ||
                           rb.header.includes('/api/webhooks/') ||
                           rb.header.includes('/api/request-account') ||
                           rb.header.includes('/api/demo-login') ||
                           rb.header.includes('/api/public/') ||
                           rb.header.includes('/api/auth/signup') ||
                           rb.header.includes('/api/auth/login') ||
                           rb.header.includes('/api/auth/google') ||
                           rb.header.includes('/api/auth/setup-password') ||
                           rb.header.includes('/api/auth/password-reset') ||
                           rb.header.includes('/api/geo/') ||
                           rb.header.includes('/api/v1/regions/') ||
                           rb.header.includes('/api/v1/i18n/') ||
                           rb.header.includes('/api/v1/health/');

  // If DB call without requireUser on a non-public route
  if (hasDbCall && !hasRequireUser && !isPublicExpected) {
    auditResults.push({
      line: rb.startLine,
      header: rb.header,
      issue: 'DB query in potentially unauthenticated route',
      severity: 'HIGH'
    });
  }

  // Check role restrictions on dangerous actions
  const isDangerousAction = text.includes('DELETE FROM') || text.includes('DROP') || rb.header.includes('delete') || rb.header.includes('export') || rb.header.includes('settings');
  if (isDangerousAction && hasRequireUser) {
    const checksOwner = text.includes('user.role === "gym_owner"') || text.includes('user.role === "owner"') || text.includes('super_admin');
    if (!checksOwner) {
      auditResults.push({
        line: rb.startLine,
        header: rb.header,
        issue: 'State-changing or sensitive action (delete/export/settings) without explicit owner/admin role check',
        severity: 'MEDIUM'
      });
    }
  }

  // Check for queries on tenant tables where gym_id is missing in WHERE clause
  const tenantTables = ['members', 'payments', 'attendance', 'trainers', 'shop_items', 'plans', 'gyms'];
  const dbPrepareMatches = text.match(/env\.DB\.prepare\(\s*[`'"]([\s\S]*?)[`'"]\s*\)/g) || [];
  for (const m of dbPrepareMatches) {
    const qLower = m.toLowerCase();
    for (const tbl of tenantTables) {
      if (qLower.includes(`from ${tbl}`) || qLower.includes(`update ${tbl}`) || qLower.includes(`delete from ${tbl}`)) {
        if (!qLower.includes('gym_id') && !qLower.includes('where id =') && !isPublicExpected && !text.includes('requireSuperAdmin')) {
          auditResults.push({
            line: rb.startLine,
            header: rb.header,
            issue: `Query on table "${tbl}" might be missing gym_id scoping: ${m.slice(0, 100)}`,
            severity: 'HIGH'
          });
        }
      }
    }
  }
}

console.log(`Audit Findings: ${auditResults.length}`);
auditResults.forEach(r => {
  console.log(`[Line ${r.line}] [${r.severity}] ${r.issue}`);
  console.log(`   Route: ${r.header}`);
});
