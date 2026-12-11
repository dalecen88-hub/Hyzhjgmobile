const fs = require('node:fs');
const path = require('node:path');
const sharp = require(path.join(process.env.HY_NODE_PACKAGES, 'sharp'));
const data = fs.readFileSync('.work/glass-source.b64', 'utf8');
if (data.length !== 1958636) throw new Error('Image transfer incomplete: ' + data.length);
sharp(Buffer.from(data, 'base64')).resize(512, 512).webp({quality:86, alphaQuality:94})
  .toFile('html/images/glass-forms.webp').then(console.log).catch(error => {console.error(error); process.exitCode=1;});
