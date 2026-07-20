const fs = require('fs');
const path = require('path');

const replacements = [
  // Header background and border
  { from: /header className="h-16 bg-white border-b border-\[#065F46\]/g, to: 'header className="h-16 bg-white border-b border-slate-100' },
  { from: /header className="h-16 bg-white border-b border-slate-200\/50/g, to: 'header className="h-16 bg-white border-b border-slate-100' },
  
  // Ensure main background is Slate-50
  { from: /bg-\[#F8FAFC\]/g, to: 'bg-[#F8FAFC]' }, // Already correct in most places, but ensuring hex
  
  // Clean up any stray header styles
  { from: /className="h-16 bg-white border-b flex/g, to: 'className="h-16 bg-white border-b border-slate-100 flex' }
];

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      walk(filePath);
    } else if (file.endsWith('.jsx')) {
      // Skip landing and login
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
console.log('Header and Background standardization completed.');
