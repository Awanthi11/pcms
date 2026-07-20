const fs = require('fs');
const path = require('path');

const replacements = [
  // Sidebar Container
  { from: /bg-\[#0F172A\] border-r border-slate-800\/50/g, to: 'bg-[#064E3B]' },
  { from: /bg-white border-r border-slate-200\/50/g, to: 'bg-[#064E3B]' },
  
  // Sidebar Branding
  { from: /text-\[#0D9488\]">PawCare/g, to: 'text-white">PawCare' },
  { from: /text-slate-500">VETERINARY CLINIC<\/p>/g, to: 'text-[#D1FAE5]/60">VETERINARY CLINIC</p>' },
  { from: /text-slate-500">ADMIN PANEL<\/p>/g, to: 'text-[#D1FAE5]/60">ADMIN PANEL</p>' },
  { from: /text-slate-500">VET PANEL<\/p>/g, to: 'text-[#D1FAE5]/60">VET PANEL</p>' },

  // Sidebar Profile Section
  { from: /bg-slate-800\/40 p-4 rounded-3xl/g, to: 'bg-[#065F46]/40 p-4 rounded-3xl' },
  { from: /text-white truncate">Pet Owner/g, to: 'text-[#D1FAE5] truncate">Pet Owner' },
  { from: /text-white truncate">My Profile/g, to: 'text-[#D1FAE5] truncate">My Profile' },
  { from: /bg-\[#0D9488\]\/20 flex items-center justify-center flex-shrink-0/g, to: 'bg-[#10B981]/20 flex items-center justify-center flex-shrink-0' },
  { from: /text-\[#0D9488\]">PO/g, to: 'text-[#10B981]">PO' },
  { from: /border-t border-slate-800\/50/g, to: 'border-t border-[#065F46]' },

  // Logout Button
  { from: /text-slate-400 hover:bg-red-500\/10 hover:text-red-500/g, to: 'text-[#D1FAE5]/70 hover:bg-red-500/10 hover:text-red-400' },
  { from: /text-slate-500 group-hover:text-red-500/g, to: 'text-[#D1FAE5]/50 group-hover:text-red-400' },

  // SidebarLink Component Transformation
  { 
    from: /\${active \? 'bg-\[#0D9488\]\/10 text-\[#0D9488\] border-\[#0D9488\]' : 'border-transparent text-slate-400 hover:bg-white\/5 hover:text-white'}/g, 
    to: '${active ? \'bg-[#065F46] text-white border-[#10B981]\' : \'border-transparent text-[#D1FAE5]/70 hover:bg-white/5 hover:text-white\'}' 
  },
  { 
    from: /\${active \? 'text-\[#0D9488\]' : 'text-slate-400 group-hover:text-white'}/g, 
    to: '${active ? \'text-white\' : \'text-[#D1FAE5]/70 group-hover:text-white\'}' 
  },

  // Primary Buttons (Book Now, Pay Now, FAB)
  { from: /bg-\[#0D9488\]/g, to: 'bg-[#10B981]' },
  { from: /hover:bg-emerald-700/g, to: 'hover:bg-[#059669]' },
  { from: /shadow-emerald-600\/20/g, to: 'shadow-emerald-900/20' },
  { from: /hover:text-\[#0D9488\]/g, to: 'hover:text-[#10B981]' },
  { from: /hover:bg-\[#F0FDFA\]/g, to: 'hover:bg-[#D1FAE5]/10' },
  { from: /text-\[#0D9488\]/g, to: 'text-[#10B981]' },
  { from: /border-\[#0D9488\]/g, to: 'border-[#10B981]' }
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
console.log('Emerald Professional transformation completed.');
