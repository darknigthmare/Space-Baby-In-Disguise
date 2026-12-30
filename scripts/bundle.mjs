// Bundle local pour ouvrir la mission par double-clic, y compris sans serveur.
import {build} from 'esbuild';
import {gzipSync} from 'node:zlib';
import {readFileSync as read, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const code=await build({entryPoints:['game/main.js'],format:'iife',platform:'browser',target:'es2020',bundle:true,write:false,minify:true,legalComments:'inline'});
const edition=read('editions/Space-Baby-in-Disguise.html','utf8');
const images=Array.from(edition.matchAll(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g),m=>m[0]);
if(images.length!==6)throw Error('Édition illustrée introuvable');
const css=read('game/style.css','utf8').replace(/url\(([^)]+)\)/g,(_,src)=>{
 if(src.endsWith('.ttf'))return 'url(data:font/ttf;base64,'+read(resolve('game',src)).toString('base64')+')';
 if(src.endsWith('.png'))return 'url('+images[Number(src.split('/').pop().slice(0,2))-1]+')';
 throw Error(src);
});
const payload=gzipSync(read('game/assets/dual-03.glb'),{level:9}).toString('base64');
const license=read('game/vendor/THREE-LICENSE.txt','utf8')+
 ['dm-sans','dm-mono','barlow-condensed'].map(f=>read('assets/fonts/'+f+'/OFL.txt','utf8')).join('\n');
const book=JSON.stringify(edition).replaceAll('<','\\u003c');
const models=Object.fromEntries(['car','milk'].map(k=>[k,gzipSync(read('game/assets/'+k+'.glb'),{level:9}).toString('base64')]));
const tag='<script>globalThis.POLLEN_MODELS='+JSON.stringify(models)+';globalThis.POLLEN_BOOK='+book+';globalThis.COFFEE_GLB="'+payload+'";\n'+code.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>';
const html=read('game/play.html','utf8').replace('../bible.html','bible.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="main.js"></script>',()=>tag+'\n<!--\n'+license+'\n-->');
writeFileSync('index.html',html);
console.log('index.html',Buffer.byteLength(html),'octets');
