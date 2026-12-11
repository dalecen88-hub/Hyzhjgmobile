const fs=require('node:fs');
const js='html/js/app.js';
let app=fs.readFileSync(js,'utf8');
app=app.replace("const previous = document.activeElement; const overflow = document.body.style.overflow;\n      document.body.style.overflow = 'hidden'; panel.current?.focus({ preventScroll: true });",`const previous = document.activeElement;
      const root = document.documentElement;
      const { overflow, overflowAnchor } = root.style;
      root.style.overflow = 'hidden';
      root.style.overflowAnchor = 'none';
      panel.current?.focus({ preventScroll: true });`);
app=app.replace("return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', handleKey); previous?.focus?.({ preventScroll: true }); };",`return () => {
        root.style.overflow = overflow;
        root.style.overflowAnchor = overflowAnchor;
        window.removeEventListener('keydown', handleKey);
        previous?.focus?.({ preventScroll: true });
      };`);
fs.writeFileSync(js,app);
const css='html/css/intelligence.css';
const style=fs.readFileSync(css,'utf8').replace('.mobile-sheet-mask { align-items: flex-end; padding: 0;', '.mobile-sheet-mask { align-items: flex-end; overflow: hidden; padding: 0;');
fs.writeFileSync(css,style);
