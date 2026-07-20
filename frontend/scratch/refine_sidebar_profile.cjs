const fs = require('fs');
const path = require('path');

const replacements = [
  // Sidebar Profile Section - Darker background (Emerald-950)
  { from: /bg-\[#065F46\]\/40 p-4 rounded-3xl/g, to: 'bg-[#022c22] p-4 rounded-3xl' },
  { from: /bg-\[#F8FAFC\] text-\[#10B981\] p-4 rounded-3xl transition-all shadow-sm border border-slate-200\/50/g, to: 'bg-[#022c22] p-4 rounded-3xl transition-all border border-emerald-800/30' },
  
  // Profile Text - Lighter emerald (Emerald-50)
  { from: /text-\[#D1FAE5\] truncate/g, to: 'text-[#ecfdf5] truncate' },
  { from: /text-sm font-bold text-\[#ecfdf5\] truncate">My Profile<\/h3>/g, to: 'text-sm font-bold text-[#ecfdf5] truncate">My Profile</h3>' }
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
console.log('Sidebar Profile Section refinement completed.');
