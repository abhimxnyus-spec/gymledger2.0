const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const sourceDir = 'D:/Antigravity/.gemini/antigravity-ide/scratch/GymLedger';
const downloadsDir = path.join(process.env.USERPROFILE, 'Downloads');
const zipPath = path.join(downloadsDir, 'website.zip');
const zipPathAlt = path.join(downloadsDir, 'gymledger-website.zip');

const excludeDirs = new Set([
  'node_modules', '.git', '.wrangler', 'dist', 'build', 'backups',
  '.gemini', 'coverage', '.env', 'gradle-tool', 'android', 'desktop-app', 'test_results'
]);

const tempDir = path.join(require('os').tmpdir(), 'gymledger-pack-' + Date.now());
fs.mkdirSync(tempDir, { recursive: true });

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    const base = path.basename(src);
    if (excludeDirs.has(base)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      if (src === sourceDir && excludeDirs.has(child)) continue;
      if (child.endsWith('.apk') || (src === sourceDir && child.endsWith('.sql'))) continue;
      copyRecursive(path.join(src, child), path.join(dest, child));
    }
  } else {
    if (!src.endsWith('.apk') && !(path.dirname(src) === sourceDir && src.endsWith('.sql'))) {
      fs.copyFileSync(src, dest);
    }
  }
}

console.log('Staging files...');
copyRecursive(sourceDir, tempDir);

if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
if (fs.existsSync(zipPathAlt)) fs.unlinkSync(zipPathAlt);

console.log('Compressing...');
const ps1Path = path.join(require('os').tmpdir(), 'zip_cmd.ps1');
fs.writeFileSync(ps1Path, `
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory("${tempDir.replace(/\\/g, '\\\\')}", "${zipPath.replace(/\\/g, '\\\\')}", [System.IO.Compression.CompressionLevel]::Optimal, $false)
`);

execSync(`powershell -ExecutionPolicy Bypass -File "${ps1Path}"`, { stdio: 'inherit' });
if (fs.existsSync(ps1Path)) fs.unlinkSync(ps1Path);

fs.copyFileSync(zipPath, zipPathAlt);
fs.rmSync(tempDir, { recursive: true, force: true });

const sizeBytes = fs.statSync(zipPath).size;
const sizeMB = (sizeBytes / (1024 * 1024)).toFixed(2);
console.log('Successfully created:');
console.log(`website.zip: ${sizeBytes} bytes (${sizeMB} MB)`);
console.log(`gymledger-website.zip: ${sizeBytes} bytes (${sizeMB} MB)`);
if (sizeBytes > 30 * 1024 * 1024) {
  console.error('WARNING: zip size is over 30MB limit!');
  process.exit(1);
} else {
  console.log('PASSED: size is strictly under 30MB!');
}
