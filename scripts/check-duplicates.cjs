const fs = require('fs');
const path = require('path');

const publicDir = path.resolve('public');
const blogFiles = fs.readdirSync(publicDir).filter(f => f.startsWith('blog-') && f.endsWith('.html'));

const texts = blogFiles.map(f => {
  const content = fs.readFileSync(path.join(publicDir, f), 'utf8');
  const clean = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  return { file: f, clean };
});

console.log('--- Checking for duplicate content among blog posts ---');
for (let i = 0; i < texts.length; i++) {
  for (let j = i + 1; j < texts.length; j++) {
    // simple jaccard or shared 10-word shingles
    const setA = new Set(texts[i].clean.split(' '));
    const setB = new Set(texts[j].clean.split(' '));
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const similarity = intersection.size / Math.min(setA.size, setB.size);
    if (similarity > 0.7) {
      console.log(`High similarity (${(similarity*100).toFixed(1)}%) between ${texts[i].file} and ${texts[j].file}`);
    }
  }
}
console.log('Duplicate check complete.');
