const fs = require('fs');
const path = require('path');

const replacements = [
  // Aggressive Sidebar Profile Section Standardizer
  { 
    from: /<Link to="(\/admin\/profile|\/vet\/profile|\/profile)" className="flex items-center gap-4 bg-\[#[^\]]*\][^>]*>/g, 
    to: (match, p1) => `<Link to="${p1}" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">` 
  },
  // Ensure the initials/icon circle is correct
  {
    from: /<div className="w-10 h-10 rounded-full bg-\[#[^\]]*\] flex items-center justify-center flex-shrink-0[^>]*>/g,
    to: `<div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm">`
  }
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
        if (typeof rep.to === 'function') {
          content = content.replace(rep.from, rep.to);
        } else {
          content = content.replace(rep.from, rep.to);
        }
      });
      if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Deep Theme Sync: ${filePath}`);
      }
    }
  });
}

walk('src/pages');
console.log('Aggressive Theme Synchronization completed.');
