const fs = require('fs');

function fullRestyle(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Any remaining dark surface gradients / solid dark greens / dark panels -> var(--surface) or var(--surface-2)
  const surfaceDarkRegex = /#(0d110f|15241b|111713|10271a|17251d|163523|0f1f16|0f2a1b|091b11|102619|19251c|142d1f|153823|0c1410|060907|0b110d|0c1610|0e1c13|173322|0b1c11|0a100c|111512|0c1611|132d1d|080c09|1b3022|132418|19291e|18281d|1e3626|131710|1a1711|1f3627|1c2b20|1b2e21|0c1711|080f0b|0f331d|141c17|222f27|0d1912|091710|070e0a|101e15|0d2818|10251a|0c110e)\b/gi;
  content = content.replace(surfaceDarkRegex, 'var(--surface)');

  // Remaining borders (dark green lines, muted strokes) -> var(--border)
  const borderRegex = /#(3d6148|275a3c|31543b|25663c|1e4d30|294c36|2a3d31|2a3a30|20482d|29633c|225a36|2d6b44|2b5637|23653b|1e5533|177647)\b/gi;
  content = content.replace(borderRegex, 'var(--border)');

  // Secondary border/pills -> var(--border-strong)
  const borderStrongRegex = /#(4b5563|1f2937)\b/gi;
  content = content.replace(borderStrongRegex, 'var(--border-strong)');

  // Remaining light text colors -> var(--text)
  const textLightRegex = /#(bbf7d0|f0f0f0|a8b8ae|9bb0a2|7e9386)\b/gi;
  content = content.replace(textLightRegex, 'var(--text-muted)');

  // Alpha shadows
  content = content.replace(/#0008\b/gi, 'rgba(0,0,0,0.5)');
  content = content.replace(/#0009\b/gi, 'rgba(0,0,0,0.55)');
  content = content.replace(/#000c\b/gi, 'rgba(0,0,0,0.7)');
  content = content.replace(/#00000066\b/gi, 'rgba(0,0,0,0.4)');
  content = content.replace(/#00000088\b/gi, 'rgba(0,0,0,0.53)');
  content = content.replace(/#00000080\b/gi, 'rgba(0,0,0,0.5)');

  // Remaining decorative greens -> var(--accent)
  const accentRegex = /#(10b981|059669|16a34a)\b/gi;
  content = content.replace(accentRegex, 'var(--accent)');

  fs.writeFileSync(filePath, content, 'utf8');
}

fullRestyle('public/styles.css');
console.log('Complete systematic mapping applied to styles.css');
