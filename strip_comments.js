

const fs = require('fs');
const path = require('path');

const TARGET_EXTENSIONS = new Set([
  '.js', '.ts', '.tsx', '.jsx', '.py', '.java', '.cpp', '.c', '.cs',
]);

function stripJsTs(content) {
  
  return content
    .replace(/\/\/.*(?=\n)/g, '') 
    .replace(/\/\*[\s\S]*?\*\
}

function stripPython(content) {
  
  return content
    .replace(/#.*(?=\n)/g, '')
    .replace(/'''[\s\S]*?'''/g, '')
    .replace(/"""[\s\S]*?"""/g, '');
}

function processFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let content = fs.readFileSync(filePath, 'utf8');
  let newContent;
  if (['.js', '.ts', '.tsx', '.jsx', '.java', '.cpp', '.c', '.cs'].includes(ext)) {
    newContent = stripJsTs(content);
  } else if (ext === '.py') {
    newContent = stripPython(content);
  } else {
    newContent = content;
  }
  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Stripped comments from: ${filePath}`);
  }
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      walk(fullPath);
    } else if (TARGET_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      processFile(fullPath);
    }
  }
}

const backendRoot = path.resolve(__dirname);
walk(backendRoot);
console.log('Comment stripping complete.');
