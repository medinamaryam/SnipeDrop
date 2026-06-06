import * as fs from 'fs';
import * as path from 'path';

const files = process.argv.slice(2);

for (const file of files) {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/Jastip/g, 'Direct');
    content = content.replace(/jastip/g, 'direct');
    content = content.replace(/JASTIP/g, 'DIRECT');
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${file}`);
  }
}
