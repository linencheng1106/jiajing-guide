import {copyFileSync,lstatSync,mkdirSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {browserScript,renderShell,root,seedCatalogJson} from '../lib/site-static.ts';

function copyTree(src:string,dest:string){
 mkdirSync(dest,{recursive:true});
 for(const item of readdirSync(src,{withFileTypes:true})){
  const from=join(src,item.name),to=join(dest,item.name);
  if(item.isDirectory())copyTree(from,to);
  else copyFileSync(from,to);
 }
}

const output=new URL('dist/',root);
// The output is a fixed, disposable folder inside this project.
const current=lstatSync(output,{throwIfNoEntry:false});
if(current){
 if(!current.isDirectory()||current.isSymbolicLink())throw Error('dist must be a regular directory');
 rmSync(output,{recursive:true});
}
const outDir=fileURLToPath(output);
copyTree(fileURLToPath(new URL('public/',root)),outDir);
mkdirSync(join(outDir,'assets'),{recursive:true});
const title=process.env.JIAJING_SITE_NAME||(process.env.NETLIFY||process.env.SITE_ID||process.env.DEPLOY_ID?'':process.env.SITE_NAME)||'珈境指南';
writeFileSync(new URL('index.html',output),renderShell(title));
writeFileSync(new URL('app.js',output),browserScript());
writeFileSync(new URL('assets/seed-catalog.json',output),seedCatalogJson(title,process.env.SITE_SUBTITLE||'武汉大学港澳台学生事务指南'));
console.log('Makers static output ready in dist/');
