const fs = require('node:fs');
const input = process.stdin;
if (input.isTTY) input.setRawMode(true);
let total = 0;
const file = fs.createWriteStream('E:/项目/汉源综合监管移动端/.work/glass-source.b64');
input.setEncoding('utf8');
input.on('data', data => {
  const end = data.indexOf('!');
  const cleaned = (end < 0 ? data : data.slice(0, end)).replace(/[^a-zA-Z0-9+/=]/g,'');
  total += cleaned.length;
  file.write(cleaned);
  if (end >= 0) {
    file.end(() => { console.log('Image received: ' + total); process.exit(0); });
  }
});
input.resume();
console.log('Ready');
