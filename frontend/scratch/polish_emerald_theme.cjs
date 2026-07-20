const fs = require('fs');
const path = require('path');

const replacements = [
  { from: /bg-\[#F0FDFA\]/g, to: 'bg-[#D1FAE5]/30' }, // Use a subtle emerald-100
  { from: /border-slate-100/g, to: 'border-[#065F46]' } // Fix sidebar bottom border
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
console.log('Emerald theme final polish completed.');
