const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else if (file.endsWith('route.ts') || file.endsWith('route.js')) {
            results.push(file);
        }
    });
    return results;
}

const apiDir = path.join(process.cwd(), 'app', 'api');
const routes = walk(apiDir);
let fixedCount = 0;

for (const filePath of routes) {
    const content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes("export const dynamic = 'force-dynamic';")) {
        const newContent = "export const dynamic = 'force-dynamic';\n\n" + content;
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log('Fixed:', filePath);
        fixedCount++;
    }
}
console.log('Total fixed:', fixedCount);
