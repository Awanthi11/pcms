const fs = require('fs');
const path = require('path');

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      walk(filePath);
    } else if (file.endsWith('.jsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Look for the specific structure where Link was opened but closed with div
      // We look for a Link opening tag with specific classes, followed by content, and then a </div> that should be </Link>
      
      const pattern = /(<Link to="(\/profile|\/admin\/profile|\/vet\/profile)" className="flex items-center gap-4 bg-\[#022c22\][^>]*>[\s\S]*?<h3[^>]*>[\s\S]*?<\/h3>\s*<\/div>\s*)(<\/div>)/g;
      
      let newContent = content.replace(pattern, '$1</Link>');
      
      if (newContent !== content) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`Fixed closing tag in: ${filePath}`);
      }
    }
  });
}

walk('src/pages');
console.log('JSX closing tag fix completed.');
