const fs = require('fs');
const path = require('path');

const replacements = [
  { from: /(bg|text|border|ring|stroke|fill|from|to|via)-brand-active/g, to: '$1-[#F0FDFA]' },
  { from: /(bg|text|border|ring|stroke|fill|from|to|via)-brand/g, to: '$1-[#0D9488]' },
  { from: /(bg|text|border|ring|stroke|fill|from|to|via)-app-bg/g, to: '$1-[#F8FAFC]' },
  { from: /(bg|text|border|ring|stroke|fill|from|to|via)-text-heading/g, to: '$1-[#0F172A]' },
  { from: /(bg|text|border|ring|stroke|fill|from|to|via)-text-body/g, to: '$1-[#64748B]' }
];

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      walk(filePath);
    } else if (file.endsWith('.jsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      let originalContent = content;
      replacements.forEach(rep => {
        content = content.replace(rep.from, rep.to);
      });
      if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated: ${filePath}`);
      }
    }
  });
}

walk('src');
console.log('Global aggressive replacements completed.');
