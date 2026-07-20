const fs = require('fs');
const path = require('path');

const replacements = [
  // Comprehensive Profile Section Standardization
  { 
    from: /<Link to="\/admin\/profile" className="flex items-center gap-4 bg-\[#F1F5F9\] text-\[#10B981\] p-4 rounded-3xl transition-all shadow-sm border border-slate-200\/50 group">/g, 
    to: `<Link to="/admin/profile" className="flex items-center gap-4 bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30 group">` 
  },
  {
    from: /<div className="w-10 h-10 rounded-full bg-\[#10B981\] flex items-center justify-center flex-shrink-0 shadow-md">/g,
    to: `<div className="w-10 h-10 rounded-full bg-[#059669]/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 shadow-sm">`
  },
  {
    from: /<User className="w-5 h-5 text-white" \/>/g,
    to: `<User className="w-5 h-5 text-[#ecfdf5]" />`
  },
  {
    from: /border-t border-\[#065F46\] mt-auto space-y-4/g,
    to: `border-t border-emerald-800/50 mt-auto space-y-4`
  },
  // Ensure background is Slate-100 globally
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
console.log('Final Global Theme Standardization completed.');
