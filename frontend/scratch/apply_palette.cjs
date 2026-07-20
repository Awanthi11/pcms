const fs = require('fs');
const path = require('path');

const replacements = [
  { from: /bg-app-bg/g, to: 'bg-[#F8FAFC]' },
  { from: /bg-brand-active/g, to: 'bg-[#F0FDFA]' },
  { from: /bg-brand/g, to: 'bg-[#0D9488]' },
  { from: /text-brand/g, to: 'text-[#0D9488]' },
  { from: /text-text-heading/g, to: 'text-[#0F172A]' },
  { from: /text-text-body/g, to: 'text-[#64748B]' },
  { from: /border-brand/g, to: 'border-[#0D9488]' },
  { from: /shadow-brand\/20/g, to: 'shadow-emerald-600/20' }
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

walk('src/pages');
console.log('Replacements completed.');
