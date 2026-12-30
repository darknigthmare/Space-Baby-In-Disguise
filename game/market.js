// M08 et M09. Les points d’arrêt sont devant les rayons, côté client.
// Les choix et les trajets sont sérialisables, indépendants du rendu.
export const counters={
 cups:[-4,3,'Gobelets',1],fruit:[0,3,'Bananes',2],flags:[0,-1.5,'Fanions',1],
 milk:[4,-1.5,'Lait en poudre'],cold:[4,-7.2,'Réserve froide'],scale:[4,3,'Caisse 03'],
 tea:[-4,-1.5,'Infusions'],juice:[0,-6.8,'Jus frais'],soap:[-4,-6.8,'Entretien']
};
export const visitors=[[-5.65,2.52,'piko'],[5.7,-1.62,'june'],[-2.2,-4.75,'lane']];
export const radius=.56;
export const limits=[-7.3,7.3,-7.55,7.48];
export const obstacles=[
 ...Object.values(counters).map(([x,z])=>[x-1.16,x+1.16,z-.56,z+.56]),
 ...visitors.map(([x,z])=>[x-.21,x+.21,z-.21,z+.21]),
 [1.32,2.73,-8,-4.1],[5.27,8,-4.21,-4.1],[6.88,7.75,-8,-4.1]
];
const goods=['cups','fruit','flags'];
export const challenges=['Chariot équilibré','Aucune preuve','Sans fausse manœuvre'];
export function start(){
 return {clock:0,x:-4,z:7.25,yaw:0,pitch:-.15,walk:0,velocity:0,cart:[],stable:false,
   phase:'shop',route:'',level:0,bases:[],held:false,heat:0,haptics:false,assist:false,
   speaker:'Zia',line:'Gobelets, bananes, fanions. Répartis la charge entre les roues.',
   guide:null,incidents:0,evidence:0,done:false,pulse:0,lift:0};
}
export function target(s){
 if(s.phase==='shop')return goods[s.cart.length];
 if(s.phase==='chill')return 'cold';
 if(s.phase==='checkout')return 'scale';
 return 'milk';
}
export function weight(s){
 const load=[0,0];
 s.cart.forEach((side,i)=>load[side]+=counters[goods[i]][3]);
 return load;
}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
export function free(x,z){
 if(x<limits[0]||x>limits[1]||z<limits[2]||z>limits[3])return false;
 return !obstacles.some(([a,b,c,d])=>x>a-radius&&x<b+radius&&z>c-radius&&z<d+radius);
}
function range(s){
 const [x,z]=counters[target(s)];
 const d=Math.hypot(s.x-x,s.z-z-2);
 const yaw=Math.atan2(s.x-x,s.z-z);
 return {d,close:d<.82&&s.z-z>1.17,yaw,heading:wrap(s.yaw-yaw)};
}
function say(s,line,speaker='Zia'){s.speaker=speaker;s.line=line}
// Grille à 25 cm. Le premier point doit être accessible même si le joueur
// déclenche le guide depuis le coin d’un meuble, hors des nœuds de la grille.
function path(s){
 const [tx,tz]=counters[target(s)],queue=[],visited=new Set();
 const ox=Math.round(s.x*4),oz=Math.round(s.z*4);
 const dirs=[[0,1],[0,-1],[-1,0],[1,0],[-1,1],[1,1],[-1,-1],[1,-1]];
 function push(x,z,from){
   const code=x+z*100;
   if(visited.has(code)||!free(x/4,z/4))return;
   if(!free(from.x,z/4)||!free(x/4,from.z))return;
   visited.add(code);queue.push({x:x/4,z:z/4,prev:from});
 }
 for(const [a,b] of [[0,0],...dirs])push(ox+a,oz+b,s);
 for(let i=0;i<queue.length;i++){
   const p=queue[i];
   if(p.x===tx&&p.z===Math.round((tz+2)*4)/4){
    const steps=[];
    for(let n=p;n!==s;n=n.prev)steps.push([n.x,n.z]);
    return steps.reverse();
   }
   for(const [a,b] of dirs)push(4*p.x+a,4*p.z+b,p);
 }
 return null;
}
function guide(s){
 if(s.guide){s.guide=null;return}
 s.guide=path(s);
 if(!s.guide)say(s,'Reviens sur le carrelage central avant de relancer le guidage.');
}
function tune(s){
 const lo=s.level===0?.285:.625;
 const half=(s.assist?.195:.115)+(s.haptics?.085:0);
 return {value:.5+.5*Math.sin(s.clock*(s.haptics?1.18:1.9)),lo:lo-half,hi:lo+half};
}
const scales=[
 ['Le tapis attend la boîte.',['Scanner le lot']],
 ['Balance −180 g · compenser la masse',['Coupon','Ajouter la banane','Retirer le sac']],
 ['Balance 0 g · fruit à régler',['Payer la banane']],
 ['Anneau localisé sous le tapis !',['Prendre le ticket']]
];
const coldActions=['Saisir l’anneau','Fermer le collier'];
function tasks(s){
 if(s.phase==='shop')return ['Place '+counters[target(s)][3]+' kg dans le chariot',['À gauche','À droite']];
 if(s.phase==='choice')return ['La boîte se soulève. Où intervenir ?',['Nora','Réserve','Caisse']];
 if(s.phase==='stack')return s.bases.length===2?
   ['La boîte flotte entre les deux bases',['Coiffer la pile']]:
   ['Former une base de deux boîtes',['Base gauche','Base droite','Coiffer la pile']];
 if(s.phase==='chill')return ['Bloque dans le vert · R pour le guidage de Zia',[coldActions[s.level]]];
 return s.route==='scale'?scales[s.level]:s.level?scales[3]:['Lot stabilisé · scanner et régler les articles',['Payer les courses']];
}
export function view(s){
 const [left,right]=weight(s),key=target(s),at=range(s);
 const step=key==='scale'?6:s.phase==='shop'?s.cart.length+1:s.phase==='choice'?4:5;
 const [hint,actions]=s.done?['Terminé',[]]:s.guide?['Guidage · bouge pour reprendre la main',['Arrêter']]:
   !at.close?['Rejoins le repère du rayon',['Me guider']]:
   Math.abs(at.heading)>1.00?['Tourne-toi vers le rayon',['Regarder']]:tasks(s);
 return {step,total:6,goal:counters[key][2],hint,actions,speaker:s.speaker,line:s.line,
   meters:at.d.toFixed(1)+' m',heading:at.heading,stable:s.stable,
   left:left+' kg',right:right+' kg',
   camera:s.evidence?'FBI +2':s.z<-4.12&&s.x>2.65?'Hors champ':s.heat>=2?'Filature':'Caméra',
   gauge:s.phase==='chill'&&at.close&&!s.guide&&Math.abs(at.heading)<=1?tune(s):undefined};
}
function trouble(s,line,seen=false){
 s.incidents++;s.pulse=.7;
 if(seen){
   s.lift=3;s.evidence=2;
   say(s,line+' La caméra a vu la boîte voler.','Milo');
 }else say(s,line,'Milo');
}
function radio(s){
 const key=target(s);
 if(s.phase==='chill'){
  s.haptics=true;say(s,'Je sens l’anneau. Je ralentis ton poignet et élargis la zone verte.');
 }else if(key==='milk'&&s.phase==='stack'){
  s.held=true;say(s,'Je tiens la pile. Tu peux reprendre la pose sans faire voler la boîte.','Nora');
 }else if(key==='milk')say(s,'Nora cache le geste entre deux boîtes. Dans la réserve, je peux te guider. À la caisse, garde une banane.');
 else if(key==='scale')say(s,s.route==='scale'?'Une banane de 180 grammes rétablira la pesée. Il faudra la payer.':'Un passage au scanner et tu auras le ticket.');
 else{
  const [a,b]=weight(s);
  say(s,'Charge '+(a>b?'à droite':a<b?'à gauche':'du côté de ton choix')+'. Les appuis bloquent la dérive.');
 }
}
function checkout(s){
 s.level=0;s.phase='checkout';s.lift=0;
 say(s,'La file est libre. Passe à la caisse 03.','Nora');
}
function finish(s){
 const [a,b]=weight(s);
 const titles={scale:'Un fruit pour la science',cold:'Sous le givre',nora:'La pyramide de Nora'};
 const lines={scale:'Une banane a annulé les −180 g. Elle figure sur la note de June.',cold:'Sous la buée, l’anneau a glissé dans son collier isotherme.',nora:'Les clients photographient la pyramide. Nora a retrouvé le sourire.'};
 s.done=true;
 s.result={title:titles[s.route],route:s.route,evidence:s.evidence,incidents:s.incidents,
   summary:lines[s.route]+' Le ticket 03 indique la sortie du tapis, vers la laverie.',
   objectives:[a===b,!s.evidence,s.incidents===0]};
}
export function act(s,i){
 if(s.done)return;
 if(i==='radio'){radio(s);return}
 if(i==='brace'){s.stable=!s.stable;say(s,s.stable?'Essieu verrouillé. La charge ne me déporte plus.':'Essieu libre. Je retrouve ma vitesse.','Milo');return}
 if(i==='guide'){guide(s);return}
 if(!Number.isInteger(i)||i<0||i>=view(s).actions.length)return;
 const at=range(s);
 if(s.guide||!at.close){guide(s);return}
 if(Math.abs(at.heading)>1){s.yaw=at.yaw;s.pitch=-.18;return}
 if(s.phase==='shop'){
  s.cart.push(i);
  if(s.cart.length===3){
   s.phase='choice';say(s,s.heat>=2?'Lane suit le magasin. Surveille la caméra de la caisse.':'Vingt boîtes identiques. Une seule a quitté son étagère.');
  }else{
   const [a,b]=weight(s);
   say(s,(a>b?'Roue gauche chargée.':a<b?'Roue droite chargée.':'Charge équilibrée.')+' Ensuite, les '+counters[target(s)][2].toLowerCase()+'.');
  }
 }else if(s.phase==='choice'){
  s.route=['nora','cold','scale'][i];
  if(i===0){s.phase='stack';say(s,'Une boîte de chaque côté, puis la dernière au sommet. Appelle-moi si ça penche.','Nora')}
  if(i===1){s.phase='chill';say(s,'Rejoins la chambre froide derrière le rayon. R pour sentir mes vibrations.')}
  if(i===2){checkout(s);say(s,'Ne sépare pas les boîtes. Passe le lot au scanner de la caisse 03.')}
 }else if(s.phase==='stack'){
  if(s.bases.length===2)checkout(s);
  else if(i===2||s.bases.includes(i)){
   trouble(s,'La pile a basculé. Repars de chaque côté.',!s.held);
   s.held=true;s.bases=[];
  }else{
   s.bases.push(i);
   say(s,s.bases.length===2?'Parfait ! Pose la boîte sur le dessus.':'Maintenant, l’autre côté.','Nora');
  }
 }else if(s.phase==='chill'){
  const {lo,hi,value}=tune(s);
  if(value<lo||value>hi)trouble(s,'Le gant a glissé. Demande à Zia de guider le geste.');
  else if(s.level===0){s.level=1;say(s,'Maintiens la pression. Ferme le collier dans la zone verte.')}
  else checkout(s);
 }else if(s.route!=='scale'){
  if(s.level)finish(s);else{s.level=1;say(s,'Paiement accepté. Le ticket indique la sortie du tapis.','Nora')}
 }else if(s.level===0){s.level=1;say(s,'Moins cent quatre-vingts grammes ! Une banane ferait le poids.')}
 else if(s.level===1){
  if(i===1){s.level=2;say(s,'Poids accepté. Le fruit doit passer au scanner.','Nora')}
  else trouble(s,'La pesée dérive. Essaie la banane.',i===2||s.heat>=2);
 }else if(s.level===2){s.level=3;say(s,'Tu peux garder le fruit. Pense à récupérer le ticket.','Nora')}
 else finish(s);
}
export function update(s,dt,input={},cfg={}){
 if(s.done)return;
 const {x=0,y=0,lookX=0,lookY=0}=input;
 s.clock+=dt;s.assist=!!cfg.assist;s.pulse=Math.max(0,s.pulse-dt);s.lift=Math.max(0,s.lift-dt);
 const px=s.x,pz=s.z;
 if(x||y||lookX||lookY)s.guide=null;
 const speed=s.stable?1.85:2.9;
 if(s.guide){
  let remaining=speed*dt;
  while(s.guide.length&&remaining>0){
   const [tx,tz]=s.guide[0],d=Math.hypot(s.x-tx,s.z-tz);
   if(d<=remaining){s.x=tx;s.z=tz;remaining-=d;s.guide.shift()}
   else{s.x+=(tx-s.x)*remaining/d;s.z+=(tz-s.z)*remaining/d;remaining=0}
  }
  const next=s.guide[Math.min(4,s.guide.length-1)];
  const yaw=next?Math.atan2(s.x-next[0],s.z-next[1]):range(s).yaw;
  s.yaw+=wrap(yaw-s.yaw)*Math.min(1,dt*6.5);
  s.pitch+=((target(s)==='milk'?-.02:-.17)-s.pitch)*Math.min(1,dt*6.5);
  if(!next&&Math.abs(wrap(yaw-s.yaw))<.035)s.guide=null;
 }else{
  const [a,b]=weight(s);
  const sideways=s.stable?0:(-.05+(b-a)*.155)*Math.abs(y)*(s.assist?.38:1);
  const power=dt*speed/Math.max(1,Math.hypot(x+sideways,y));
  s.yaw-=lookX*dt*2.15*(cfg.speed||1);s.pitch=clamp(s.pitch-lookY*dt*1.25,-.68,.7);
  const dx=power*((x+sideways)*Math.cos(s.yaw)-y*Math.sin(s.yaw));
  const dz=power*(-(x+sideways)*Math.sin(s.yaw)-y*Math.cos(s.yaw));
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
  for(let n=0;n<steps;n++){
   if(free(s.x+dx/steps,s.z))s.x+=dx/steps;
   if(free(s.x,s.z+dz/steps))s.z+=dz/steps;
  }
 }
 const walk=Math.hypot(s.x-px,s.z-pz);
 s.walk+=walk;s.velocity=walk/Math.max(.0001,dt);
}
