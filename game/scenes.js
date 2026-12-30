import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {cockpit} from './cockpit.js';
import {makeWorld} from './world.js';
import * as parking from './parking.js';
import * as market from './market.js';

export const games={parking,market};
let renderer,office,current,other;
async function asset(key){
 const loader=new GLTFLoader(),data=globalThis.POLLEN_MODELS?.[key];
 if(!data)return (await loader.loadAsync('./assets/'+key+'.glb')).scene;
 const bytes=Uint8Array.from(atob(data),n=>n.charCodeAt(0));
 const buffer=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 return (await loader.parseAsync(buffer,'')).scene;
}
function release(scene){
 const resources=new Set();
 scene.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o);
  if(o.geometry)resources.add(o.geometry);
  if(o.shadow)resources.add(o.shadow);
  for(const mat of [o.material].flat())if(mat){
   resources.add(mat);
   for(const v of Object.values(mat))if(v?.isTexture)resources.add(v);
  }
 });
 for(const obj of resources)obj.dispose();
 scene.clear();
}
export async function sceneFor(id,canvas,cfg){
 if(!renderer){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.autoClear=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
  addEventListener('resize',()=>current?.resize());
 }
 if(other&&other.id!==id){other.dispose();other=null}
 if(id==='office'){
  office??=await makeWorld(canvas,cfg,renderer);
  current=office;
 }else if(!other){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.025,180);
  const key=id==='market'?'milk':'car';
  const [mod,obj]=await Promise.all([id==='market'?import('./market-world.js'):import('./parking-world.js'),asset(key)]);
  const draw=mod.createScene(scene,camera,{[key]:obj});
  const cabin=cockpit();
  let eco;
  function resize(){
   const w=innerWidth,h=innerHeight;
   eco=cfg.eco;
   renderer.setPixelRatio(Math.min(devicePixelRatio,eco?1:1.75,Math.sqrt((eco?380000:2100000)/(w*h))));
   renderer.setSize(w,h,false);renderer.shadowMap.enabled=!eco;
   camera.aspect=w/h;camera.fov=w/h<.85?83:65;camera.updateProjectionMatrix();
  }
  other={id,resize,dispose(){release(scene);cabin.dispose();renderer.renderLists.dispose()},
   render(s,dt,speed,offsets){
    if(eco!==cfg.eco)resize();
    draw(s,dt,cfg);
    renderer.clear();renderer.render(scene,camera);
    cabin(renderer,{...s,brace:s.brace||[false,false],extension:s.extension||0},offsets,speed);
   }};
  current=other;
 }else current=other;
 current.resize();return current;
}
