const fs = require('fs');
const path = require('path');

const replacements = [
  // Update main background to Slate-100
  { from: /bg-\[#F8FAFC\]/g, to: 'bg-[#F1F5F9]' }
];

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      walk(filePath);
    } else if (file.endsWith('.jsx')) {
      if (file === 'LandingPage.jsx' || file === 'Login.jsx') return;
      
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
console.log('Background update to Slate-100 completed.');
