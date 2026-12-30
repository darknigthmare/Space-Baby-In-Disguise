import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// L’intérieur de la cabine a sa propre échelle. Fusion par pièce mobile.
function assembly(){
 const pieces=[];
 function part(geometry,hex,x,y,z,w,h,d,theta=0){
  geometry.scale(w,h,d);geometry.rotateZ(theta);geometry.translate(x,y,z);
  const c=new T.Color(hex),colors=new Float32Array(geometry.attributes.position.count*3);
  for(let n=0;n<colors.length;n+=3)c.toArray(colors,n);
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));pieces.push(geometry);
 }
 return {
  ell:(...a)=>part(new T.SphereGeometry(1,16,10),...a),
  box:(...a)=>part(new T.BoxGeometry(),...a),
  rod:(...a)=>part(new T.CylinderGeometry(1,1,1,24),...a),
  ring:(...a)=>part(new T.TorusGeometry(1,.125,7,24),...a),
  finish(){
   const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.1}));
   for(const g of pieces)g.dispose();
   return mesh;
  }
 };
}
const rubber=0x10232b,brass=0xc28750,ivory=0xf3dbb6,skin=0xbe7549,amber=0xee6726,blue=0x11858e;
function handle(side){
 const b=assembly();
 b.rod(0x677880,0,49,0,12,108,12);
 for(let j=0;j<6;j++)b.rod(j===1?brass:rubber,0,8+j*4,0,31-2*j,5,30-2*j);
 b.rod(rubber,0,67,0,19,64,19);
 b.ell(rubber,0,99,0,22,17,20);
 b.ring(brass,-2,99,14,13,13,12);
 b.ell(side<0?amber:blue,-2,99,14,11,11,6);
 // Manche de la combinaison orange, poignet et quatre doigts autour du manche.
 b.ell(amber,61,4,0,38,77,32,-.53);
 for(let j=0;j<4;j++)b.rod(j===1?rubber:j===2?ivory:0xcc541e,37+j*3,40-j*4,0,32,5,30,-.60);
 b.ell(skin,18,70,3,28,30,22,-.28);
 for(let j=0;j<4;j++){
  const y=49+j*10;
  b.ell(skin,-13,y,8,11,6.7,16,.22);
  b.ell(0xd38c5f,-10,y+2,18,12,5.6,8,.05);
 }
 b.ell(skin,10,87,20,23,11,10,-.62);
 b.ell(0xe5a77f,-3,96,28,6.4,5,2,-.4);
 return b.finish();
}
function consoleSide(){
 const b=assembly();
 b.ell(rubber,0,-18,-38,214,65,58);
 b.ell(ivory,0,-22,-28,204,62,54);
 b.ell(rubber,1,-29,-16,186,60,55);
 b.ell(brass,-2,3,2,47,10,16);
 for(const sx of [-1,1]){
  b.rod(0x42545b,93*sx,14,14,10,14,9);
  b.rod(sx<0?blue:amber,93*sx,21,14,8,6,8);
  for(let j=0;j<4;j++)b.box(0x45e1db,(58+j*6)*sx,11,27,3,11,5);
 }
 return b.finish();
}
export function cockpit(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1000);
 camera.position.set(0,125,470);camera.lookAt(0,0,0);
 const sun=new T.DirectionalLight(0xffe6c6,2.1);sun.position.set(-1,3,2);
 scene.add(sun,new T.HemisphereLight(0xfffaeb,0xe29d6b,1.9));
 const halves=[-1,1].map(side=>{
  const base=consoleSide(),stick=handle(side),g=new T.Group();
  scene.add(g);g.add(base,stick);g.scale.x=side;
  return {g,stick,side};
 });
 let width=0,height=0;
 function draw(renderer,s,offsets,speed){
  if(width!==innerWidth||height!==innerHeight){
   width=innerWidth;height=innerHeight;
   camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();
  }
  halves.forEach(({g,stick,side},i)=>{
   const k=Math.min(1.38,width/1040,height/900);
   g.scale.set(k*side,k,k);
   g.position.set(width*.32*side,-height*.51,0);
   stick.rotation.z=.12-.12*(s.pour===i)-.15*(s.stable||s.brace[i])+.08*Math.sin(s.walk*3+i*2)*speed*.5+(offsets[i].roll||0)*.25;
   stick.rotation.x=-.06+Math.min(.3,s.extension*.3);
  });
  renderer.clearDepth();renderer.render(scene,camera);
 }
 draw.dispose=()=>scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
 return draw;
}
