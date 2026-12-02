import {cpSync,lstatSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {browserScript,renderShell,root} from '../lib/site-static.ts';

const output=new URL('dist/',root);
// The output is a fixed, disposable folder inside this project.
const current=lstatSync(output,{throwIfNoEntry:false});
if(current){
 if(!current.isDirectory()||current.isSymbolicLink())throw Error('dist must be a regular directory');
 rmSync(output,{recursive:true});
}
mkdirSync(output);
cpSync(new URL('public/',root),output,{recursive:true});
writeFileSync(new URL('index.html',output),renderShell(process.env.SITE_NAME||'珈境指南'));
writeFileSync(new URL('app.js',output),browserScript());
console.log('Makers static output ready in dist/');
