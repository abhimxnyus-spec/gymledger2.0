const fs = require('fs');

// 1. Update test/seo_and_features.test.js
let testContent = fs.readFileSync('test/seo_and_features.test.js', 'utf8');
testContent = testContent.replace(/https:\\\/\\\/gymledger\\\.online\\\/pricing\\\.html/g, 'https:\\\/\\\/gymledger\\\.online\\\/pricing');
testContent = testContent.replace(/<loc>https:\\\/\\\/gymledger\\\.online\\\/pricing\\\.html<\\\/loc>/g, '<loc>https:\\/\\/gymledger\\.online\\/pricing<\\/loc>');
testContent = testContent.replace(/<loc>https:\\\/\\\/gymledger\\\.online\\\/blog\\\.html<\\\/loc>/g, '<loc>https:\\/\\/gymledger\\.online\\/blog<\\/loc>');
testContent = testContent.replace(/<loc>https:\\\/\\\/gymledger\\\.online\\\/blog-handle-gym-fee-defaulters\\\.html<\\\/loc>/g, '<loc>https:\\/\\/gymledger\\.online\\/blog\\/handle-gym-fee-defaulters<\\/loc>');
testContent = testContent.replace(/\\\/contact\\\.html/, '\\/contact');
fs.writeFileSync('test/seo_and_features.test.js', testContent, 'utf8');

// 2. Update test/seo_crawler_audit.test.js
let crawlerTestContent = fs.readFileSync('test/seo_crawler_audit.test.js', 'utf8');
crawlerTestContent = crawlerTestContent.replace(/href="\\\/features\\\.html"/g, 'href="\\/features"');
crawlerTestContent = crawlerTestContent.replace(/href="\\\/pricing\\\.html"/g, 'href="\\/pricing"');
crawlerTestContent = crawlerTestContent.replace(/href="\\\/gym-churn-calculator\\\.html"/g, 'href="\\/gym-churn-calculator"');
crawlerTestContent = crawlerTestContent.replace(/href="\\\/gym-pricing-calculator\\\.html"/g, 'href="\\/gym-pricing-calculator"');
crawlerTestContent = crawlerTestContent.replace(/href="\\\/blog\\\.html"/g, 'href="\\/blog"');
crawlerTestContent = crawlerTestContent.replace(/assert\.match\(serverJs, \/Location":\\s\*canonicalUrl\\\.toString\\\(\\\)\/\);/g, 'assert.match(serverJs, /Location":\\s*targetUrl\\.toString\\(\\)/);');
crawlerTestContent = crawlerTestContent.replace(/assert\.match\(serverJs, \/Location":\\s\*httpsUrl\\\.toString\\\(\\\)\/\);/g, 'assert.match(serverJs, /targetUrl\\.protocol\\s*=\\s*"https:"/);');
fs.writeFileSync('test/seo_crawler_audit.test.js', crawlerTestContent, 'utf8');

// 3. Update public/index.html meta description to match exact concise string
let indexHtml = fs.readFileSync('public/index.html', 'utf8');
indexHtml = indexHtml.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="GymLedger is gym management software for India: member IDs, QR check-ins, expiry tracking and instant fee receipts.">');
fs.writeFileSync('public/index.html', indexHtml, 'utf8');

console.log('Updated tests and index.html');
