// Production web. Les scènes et leur modèle GLB arrivent à l’entrée dans le lieu.
import {build} from 'esbuild';
import {readFileSync as read, writeFileSync as write, mkdirSync, cpSync,rmSync} from 'node:fs';
const dir='dist/web';
rmSync(dir,{recursive:true,force:true});mkdirSync(dir+'/assets/art',{recursive:true});
await build({entryPoints:['game/main.js'],outdir:dir,bundle:true,platform:'browser',format:'esm',target:'es2020',minify:true,splitting:true,chunkNames:'modules/[name]-[hash]',legalComments:'inline'});
const edition=read('editions/Space-Baby-in-Disguise.html','utf8');
const images=[...edition.matchAll(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/g)];
if(images.length!==6)throw Error('Illustrations absentes');
const css=read('game/style.css','utf8').replace(/\.\.\/assets\/art\/(\d\d)[\w-]*\.png/g,(_,n)=>{
 write(dir+'/assets/art/'+n+'.jpg',Buffer.from(images[Number(n)-1][1],'base64'));
 return 'assets/art/'+n+'.jpg';
}).replaceAll('../assets/fonts/','assets/fonts/');
write(dir+'/style.css',css);
cpSync('assets/fonts',dir+'/assets/fonts',{recursive:true});
cpSync('game/assets',dir+'/assets',{recursive:true});
cpSync('game/vendor/THREE-LICENSE.txt',dir+'/THREE-LICENSE.txt');
write(dir+'/bible.html',edition);
write(dir+'/index.html',read('game/play.html','utf8').replace('../bible.html','bible.html'));
console.log('Bellhaven · site prêt dans '+dir);
