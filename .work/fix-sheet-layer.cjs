const fs = require('node:fs');
const file = 'html/js/app.js';
let src = fs.readFileSync(file,'utf8');
const start = "    return el('div', { className: 'mobile-sheet-mask',";
const end = "        el('div', { className: 'mobile-sheet-body' }, children)));";
if(!src.includes(start)||!src.includes(end)) throw Error('Sheet component not found');
src=src.replace(start,"    return fz().createPortal(el('div', { className: 'mobile-sheet-mask',");
src=src.replace(end,"        el('div', { className: 'mobile-sheet-body' }, children))),\n      document.querySelector('.mobile-app') || document.body); ");
fs.writeFileSync(file,src.replace(/body\); +\r?\n/g,'body);\n'));
