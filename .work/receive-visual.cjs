const fs = require('fs');
const name=process.argv[2];
if(!['metric-studio','brand-fold'].includes(name))throw Error('unknown image');
const file=fs.createWriteStream('.work/'+name+'.b64');
if(process.stdin.isTTY) process.stdin.setRawMode(true);
process.stdin.setEncoding('utf8');
process.stdin.on('data',data=>{
 const end=data.indexOf('!');
 file.write((end===-1?data:data.slice(0,end)).replace(/[^a-zA-Z0-9+/=]/g,''));
 if(end!==-1)file.end(()=>process.exit(0));
});
process.stdin.resume();
console.log('Ready');
