const fs=require('fs');const file='html/css/base.css';let css=fs.readFileSync(file,'utf8');css=css.replace(/url\((["']?)images\//g,'url($1../images/');fs.writeFileSync(file,css);
