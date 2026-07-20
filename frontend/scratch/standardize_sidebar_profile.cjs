const fs = require('fs');
const path = require('path');

const replacements = [
  // Unified Sidebar Profile Section Refinement
  { 
    from: /<div className="flex items-center gap-4 bg-\[#022c22\] p-4 rounded-3xl">/g, 
    to: `<Link to="/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">` 
  },
  {
    from: /<div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">/g,
    to: `<div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20">`
  },
  {
    from: /<span className="text-sm font-bold text-\[#10B981\]">PO<\/span>/g,
    to: `<span className="text-sm font-bold text-[#ecfdf5]">PO</span>`
  },
  {
    from: /<div className="min-w-0">\s*<h3 className="text-sm font-bold text-\[#ecfdf5\] truncate">Pet Owner<\/h3>\s*<\/div>/g,
    to: `<div className="min-w-0">\n              <h3 className="text-sm font-bold text-[#ecfdf5] truncate">Pet Owner</h3>\n            </div>`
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
console.log('Global Sidebar Profile Section standardization completed.');
