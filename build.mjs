import {mkdirSync, copyFileSync, cpSync} from 'node:fs';
mkdirSync('public',{recursive:true});
for(const path of ['index.html','thanks.html','artist.js']) copyFileSync(path,'public/'+path);
cpSync('assets','public/assets',{recursive:true});
