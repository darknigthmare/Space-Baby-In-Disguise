import {foley} from './foley.js';
import {sceneFor,games} from './scenes.js';
import {missions,ids,heat,complete,restored,nextOf} from './campaign.js';
import {progress,checklist,investigation,status} from './logbook.js';
import {startState,angle,clamp,say,note,brew,spill,extend,update,roles,objective,bearing,route,ready,social,inFrame,free,choose,beats,lock,tune} from './mission.js';
const $=q=>document.querySelector(q), el=id=>document.getElementById(id);
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('pollen03:'+key))??d}catch{return d}};
let disk=true,ambience;
function save(key,value){try{localStorage.setItem('pollen03:'+key,JSON.stringify(value))}catch{disk=false}}
const cfg=Object.assign({assist:false,sound:true,eco:matchMedia('(pointer:coarse)').matches,steady:true,speed:1},read('settings',{}));
const canvas=el('world'),keys=new Set(),offsets=[{},{}],joy={x:0,y:0};
let s=startState(),world,run=false,mode='menu',last=0,tickAt=0,nav=null,oldButtons='',raf=0,timeMark=0,turn=0;
let saved=read('save',null),record=read('history',{}),audio,drag=null,hand=-1,press=null,modalActions=[];
const book=restored(read('campaign',null),record);
const storeBook=()=>save('campaign',book);
const requested=new URL(location.href).searchParams.get('mission');
let id=ids.includes(requested)?requested:read('last','office'),game,lookX=0,lookY=0;
if(!ids.includes(id))id='office';
const slot=()=>id==='office'?'save':'save-'+id;
const valid=z=>game?z&&z.v===2&&z.id===id&&!z.done&&Number.isFinite(z.clock):z&&z.v===1&&Number.isFinite(z.x)&&Number.isFinite(z.z)&&Array.isArray(z.coffee)&&Array.isArray(z.notes)&&!z.done;
function stash(){
 if(!world||s.done||mode==='menu'||mode==='loading')return;
 saved=JSON.parse(JSON.stringify({...s,v:game?2:1,id}));save(slot(),saved);
}
function power(){
 if(cfg.sound&&window.AudioContext)try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
// Bruits ponctuels de la machine, des contacts et des servos.
function sound(type='click'){
 if(!audio||!cfg.sound)return;
 const t=audio.currentTime;
 const [hz,end,d,kind]=({click:[620,100,.045,'triangle'],servo:[78,210,.32,'sawtooth'],radio:[1260,810,.1,'sine'],ok:[900,1330,.13,'sine'],spill:[230,45,.29,'triangle'],step:[94,40,.066,'triangle'],pump:[82,68,.22,'sawtooth']})[type];
 const o=audio.createOscillator(),g=audio.createGain();o.type=kind;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(kind==='sawtooth'?.023:.072,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(audio.destination);o.start();o.stop(t+d+.02);
}
function resetInputs(){
 keys.clear();joy.x=joy.y=0;$('#move i').style.transform='none';drag=null;press=null;hand=-1;turn=0;lookX=lookY=0;
}
function buttons(container,items){
 container.replaceChildren();
 for(const [name,fn,primary] of items){
  const b=document.createElement('button');b.textContent=name;b.className=primary?'primary':'secondary';b.onclick=()=>{power();sound();fn()};container.append(b);
 }
}
function modal(kind,label,title,html,options){
 ambience?.dispose();ambience=null;
 run=false;mode=kind;resetInputs();el('overline').textContent=label;el('modalTitle').textContent=title;
 el('modalBody').innerHTML=html;el('options').hidden=kind!=='config';modalActions=options;
 buttons(el('choices'),options);el('overlay').hidden=false;el('overlay').scrollTop=0;$('#choices button')?.focus({preventScroll:true});
}
if(globalThis.POLLEN_BOOK){
 el('bible').href=URL.createObjectURL(new Blob([globalThis.POLLEN_BOOK],{type:'text/html;charset=UTF-8'}));
 delete globalThis.POLLEN_BOOK;
}
function select(where){
 if(!ids.includes(where)||mode==='loading')return;
 id=where;game=games[id];saved=read(slot(),null);
 const m=missions[id];el('menu').dataset.id=id;
 document.querySelectorAll('#missions button').forEach(button=>{
  button.setAttribute('aria-pressed',String(button.dataset.id===id));
  button.classList.toggle('passed',!!book.visits[button.dataset.id]);
 });
 $('.ticket small').textContent=m.time+'  /  MISSION '+m.code;
 $('.ticket h2').textContent=m.title;$('.ticket p').textContent=m.pitch;
 el('resume').hidden=!valid(saved);
 el('record').textContent=progress(book)+' · FBI +'+heat(book);
 el('start').textContent=valid(saved)?'Recommencer →':'Entrer dans le cockpit →';
}
function mainMenu(){
 mode='menu';run=false;el('overlay').hidden=el('hud').hidden=true;el('menu').hidden=false;el('start').disabled=false;
 select(id);
}
document.querySelectorAll('#missions button').forEach(button=>{
 button.onclick=()=>{if(mode==='menu'){select(button.dataset.id);power();sound()}};
});
function journal(back=mainMenu,open=''){investigation(book,modal,storeBook,back,open)}
el('journal').onclick=()=>journal();
function otherHelp(back){
 const driving=id==='parking';
 modal('help','Cabine  /  '+missions[id].name,driving?'Dans la file':'Au rayon bébé',
  '<p><b>Avancer</b> · ZQSD, WASD ou stick gauche. Glisse pour regarder autour de toi. Les flèches et le stick droit orientent aussi le regard.</p>'+
  '<p><b>G</b> ou objectif en haut pour suivre le guide. <b>F, 1, 2, 3</b> ou boutons A, X, B pour agir. Y active le guide. Le bouton Appui, Espace ou LB aide à garder le cap.</p>'+
  '<p><b>R</b> ou RB appelle '+missions[id].pilot+'. V ouvre le dossier. P ou Échap suspend la mission.</p>'+
  (driving?'<p>Relâche pour freiner. Remercie le conducteur puis rejoins la borne. Essaie la pince et demande à Bulle de la stabiliser. Les essuie-glaces libèrent ton champ de vision.</p>':
   '<p>Place les courses de part et d’autre du chariot. Si la boîte de lait monte, choisis la pyramide, la réserve ou la caisse. Appelle Zia dans le froid pour agrandir la zone de précision.</p>'),
  [['Retour',back,true]]);
}
function resume(){
 ambience?.dispose();ambience=cfg.sound?foley(audio,id):null;
 mode='play';el('overlay').hidden=true;el('menu').hidden=true;el('hud').hidden=false;last=performance.now();run=true;
 cancelAnimationFrame(raf);resetInputs();oldButtons='';sync();raf=requestAnimationFrame(frame);
}
function help(back){
 if(game)return otherHelp(back);
 modal('help','Mode d’emploi  /  M03','Aux commandes de Martin',
 '<p><b>Marcher</b> · ZQSD, WASD ou stick gauche. Glisse la vue avec la souris ou le doigt, ou utilise les flèches et le stick droit.</p>'+
 '<p><b>Guidage</b> · G, bouton Y ou objectif en haut. Martin rejoint la prochaine station. Tout mouvement manuel reprend la main.</p>'+
 '<p><b>Agir</b> · F, 1, 2, 3 ou boutons A, X, B. Un appui lance le débit, un autre l’arrête dans la zone verte. Les gâchettes et les boutons G/D contrôlent aussi les mains.</p>'+
 '<p><b>Poignets</b> · Maintiens A/E sur AZERTY ou Q/E sur QWERTY puis glisse, utilise la molette ou les touches de marche. Un clic sur une main chargée cale le coude. Maintenir le bouton de la souris enfoncé sur la scène écrase la tasse.</p>'+
 '<p><b>Équilibre</b> · Espace ou Appui stabilise. Maj pour courir. R appelle Piko. X allonge le bras sous le regard de la caméra. V ouvre le dossier du FBI. C recentre les poignets. Échap ou P met en pause.</p>',
 [['Retour',back,true]]);
}
function options(back){
 for(const key of Object.keys(cfg)){
  const input=el(key);if(!input)continue;
  if(key==='speed')input.value=cfg[key];else input.checked=cfg[key];
  input.oninput=()=>{cfg[key]=key==='speed'?Number(input.value):input.checked;save('settings',cfg)};
 }
 modal('config','Cabine  /  Confort','Réglages',
 '<p>L’assistance ralentit le service, élargit la zone de réglage et protège les cafés pendant la marche. Le mode économique réduit la définition et les ombres.</p>',[['Retour',back,true]]);
}
function report(lines){
 const div=document.createElement('div');
 return lines.map(line=>{div.textContent=line;return div.innerHTML}).join('<br>');
}
function dossier(){
 if(!run)return;
 stash();
 if(game){
  modal('dossier','Surveillance  /  '+missions[id].name,game.view(s).camera,
   '<p>'+status(book)+' avant cette mission.</p><p>'+(s.evidence?missions[id].proof+' La pièce sera ajoutée au bilan.':
    id==='parking'?'Le passager aperçoit ton coude à travers la vitre. Bulle peut te guider.':'La caméra repère la boîte lorsqu’elle se détache du présentoir. Stabilise ta charge.')+'</p>',
   [['Retour au cockpit',resume,true],['Bilan de campagne',()=>journal(()=>{s.heat=heat(book);resume()})]]);
  return;
 }
 const title=s.cleared?'Vidéo classée':s.evidence?'Extension filmée':'Aucune preuve';
 const detail=s.cleared?'Lane a accepté ton explication. Une nouvelle extension dans le champ de la caméra relancerait son enquête.':
  s.evidence?(s.talked?'Lane conserve la vidéo et annonce une filature.':'Lane attend au conseil. Piko connaît bien les reflets de cette vitre.') :
  inFrame(s)?'Tu es dans le champ. Un geste mécanique ici vaut deux points. Renverser un café laisse une tache, sans ouvrir de dossier.':'Tu es hors champ. Le bras peut prendre le badge à moins de 3,65 m si tu le vises.';
 modal('dossier','Caméra du hall   /   FBI +'+(s.evidence&&!s.cleared?2:0),title,
  '<p>'+detail+'</p><p>'+status(book)+' avant cette mission.</p><p>Gobelets perdus · '+Number(s.spill)+'</p>',[['Retour au cockpit',resume,true]]);
 if(typeof s.frame==='string'&&s.frame.startsWith('data:image/jpeg;base64,')){
  const img=new Image();img.id='evidence';img.src=s.frame;img.alt='Arrêt sur image du bras droit de Martin vu par la caméra du hall';
  el('modalBody').append(img);
 }
}
el('camera').onclick=dossier;
function pause(){
 if(!world)return;
 stash();modal('pause','M'+missions[id].code+'   /   '+(disk?'Progression enregistrée':'Mémoire temporaire'),game?'Pause':'Pause café',
 '<p>'+(game?game.view(s).goal:objective(s)[1])+' · '+Math.floor(s.clock)+' s de pilotage</p><p>'+report(s.notes?.slice(-2)||[])+'</p>',
 [['Reprendre',resume,true],['Commandes',()=>help(pause)],['Réglages',()=>options(pause)],['Recommencer',()=>begin(false)],['Menu',mainMenu]]);
}
function end(){
 run=false;
 let result=s.result;
 if(!game){
  const key=s.role;
  record[key]=Math.min(record[key]??Infinity,Math.round(s.clock));save('history',record);
  result={title:roles[key],route:key,
   summary:({wave:'Le directeur dort. Toute la salle réfléchit en silence.',gift:'La première diapositive apparaît. June te garde une place.',help:'Un câble, deux tasses et une réunion sauvée.'})[key],
   evidence:s.evidence&&!s.cleared?2:0,incidents:s.spill+s.tries,objectives:[!s.spill,!s.evidence||s.cleared,!s.tries]};
  if(s.cleared&&s.evidence)book.cases=book.cases.filter(k=>k!==id);
 }
 complete(book,id,result,s.clock);storeBook();saved=null;save(slot(),null);
 const after=nextOf(id);
 function show(){
  const next=after?['Suite · '+missions[after].name,()=>{select(after);begin(valid(saved))},true]:['Bilan de campagne',()=>journal(show),true];
  const options=[next,['Rejouer',()=>begin(false)],['Retour au menu',mainMenu]];
  if(after)options.push(['Bilan de campagne',()=>journal(show)]);
  if(heat(book)>=4)options.unshift([heat(book)>=6?'Entretien avec Lane':'Épreuve de Lane',()=>journal(show,book.cases.at(-1)),true]);
  const details=game?result.incidents+' incident(s)':s.spill+' café(s) perdu(s) · '+s.tries+' essai(s) à reprendre';
  const lines=game?'':'<p>'+report(s.notes)+'</p><p>'+(s.evidence?(s.cleared?'Vidéo classée.':'Vidéo conservée. Filature annoncée.'):'Aucune preuve.')+'</p>';
  modal('finish',missions[id].name+'  /  '+progress(book),result.title,
   '<p><b>'+result.summary+'</b></p><p>'+Math.round(s.clock)+' s · '+s.walk.toFixed(1)+' m · '+details+'</p>'+
   lines+'<p>'+checklist(id,result.objectives)+'</p><p>'+status(book)+'</p>',options);
 }
 show();
}
async function begin(again){
 if(mode==='loading')return;
 power();mode='loading';run=false;el('start').disabled=true;el('start').textContent='Ouverture de la cabine…';
 try{
  world=await sceneFor(id,canvas,cfg);
  const initial=game?game.start():startState();
  s=again&&valid(saved)?Object.assign(initial,saved):initial;
  s.heat=heat(book);save('last',id);
  const m=missions[id];el('hud').toggleAttribute('data-other',!!game);
  el('target').hidden=el('panel').hidden=el('reticle').hidden=!!game;
  el('readout').hidden=!game;el('extend').disabled=false;el('extend').style.opacity=1;
  el('radio').textContent='R · '+m.pilot;el('radio').title='Contacter '+m.pilot;
  el('extend').textContent=game?'G · Guide':'X · Bras';
  el('extend').title=game?'Guidage':'Déployer le bras';el('spill').style.opacity=0;
  el('portrait').dataset.id=m.pilot;el('extend').classList.remove('on');
  el('corner').textContent='MILO  /  M'+m.code;
  offsets[0]={};offsets[1]={};nav=null;timeMark=s.clock;tickAt=s.walk;
  if(!again&&!game){
   const line=book.visits.parking?.last==='return'?'Ton voisin a rapporté le ticket à June. À toi de préparer les deux cafés.':
    s.heat?'Lane nous suit depuis le dernier incident. Prépare deux cafés et surveille le voyant.':
    'Approche de la machine. Touche l’objectif en haut pour suivre le guide.';
   say(s,'Piko',line,7);
  }
  world.render(s,0,0,offsets);resume();stash();
 }catch(e){
  console.error(e);
  modal('error','Diagnostic du cockpit','Cabine indisponible',
  '<p>La 3D nécessite WebGL 2. Essaie le fichier autonome dans un navigateur récent avec l’accélération graphique activée. La scène à choix reste disponible dans la bible.</p>',
  [['Lire la scène',()=>location.assign(el('bible').href+'#p40'),true],['Retour',mainMenu]]);
 }finally{el('start').textContent='Entrer dans le cockpit →';el('start').disabled=false}
}
el('start').onclick=()=>begin(false);el('resume').onclick=()=>begin(true);
el('how').onclick=()=>help(mainMenu);el('config').onclick=()=>options(mainMenu);el('pauseBtn').onclick=pause;
addEventListener('visibilitychange',()=>{if(document.hidden&&run)pause()});
addEventListener('pagehide',()=>{if(run)stash()});
addEventListener('blur',resetInputs);
canvas.addEventListener('webglcontextlost',ev=>{
 ev.preventDefault();if(run)stash();
 modal('error','Rendu interrompu','Image interrompue','<p>Recharge la cabine pour reprendre depuis ta dernière sauvegarde.</p>',[['Recharger',()=>location.reload(),true]]);
});
function guide(){
 if(game)return perform('guide');
 if(!run||s.pour!==-1)return;
 power();
 if(nav){nav=null;return}
 const [id]=objective(s);nav={id,steps:route(s,world.blocks(s)),idle:0};sound('servo');
}
function radio(){
 if(game)return perform('radio');
 if(!run)return;
 power();sound('radio');
 if(ready(s)&&bearing(s,'june').close){social(s,'call');s.yaw=Math.atan2(s.x+3.15,s.z+1.7);s.pitch=-.04}
 else{
  const id=objective(s)[0];
  const hints={machine:'Une impulsion pour servir, une autre pour arrêter. Tu peux te resservir.',
   june:'Je porte le nœud papillon. Appelle-moi quand June te tendra la main.',
   badge:'Côté droit du comptoir. Le bras X va plus loin, mais gare à la caméra !',
   reader:'Le lecteur est à droite de la porte vitrée.',door:'Traverse la porte. Je couvre ton passage.',
   lane:'Le hall est vitré, rappelle-lui qu’un reflet peut tromper.',
   cable:'Le câble vidéo est cyan. Tu veux que je te le dessine ?',
   mic:['Bernard Hale. Pas Martin. C’est toi, Martin.','Je dirige la fête du port.','Je vais réfléchir. Les yeux fermés.'][s.step],
   lens:'Attends que le curseur passe dans le vert, puis bloque le réglage.'};
  say(s,'Piko',hints[id]||'Tout va bien.');
 }
}
function stabilize(){
 if(game)return perform('brace');
 if(!run)return;
 s.stable=!s.stable;
 if(s.stable){s.slosh=0;s.signal=0;s.stumble=0}
 sound('servo');say(s,'Milo',s.stable?'Appuis verrouillés. Je marche doucement.':'Appuis relâchés.',2);
}
function reach(){if(game)return guide();if(run){extend(s,1);sound('servo');stash()}}
function useHand(i){
 if(!run)return;
 if(!s.role&&bearing(s,'machine').close&&(!s.coffee[i]||s.pour===i))brew(s,i);
 else if(s.coffee[i]){
  s.brace[i]=!s.brace[i];say(s,'Milo','Coude '+(i?'droit':'gauche')+(s.brace[i]?' calé.':' libre.'),1.6);
 }else say(s,'Milo','Main '+(i?'droite':'gauche')+' libre.',1.4);
 sound('click');
}
function choices(){
 const [id]=objective(s),b=bearing(s,id);
 if(s.pour>=0)return ['Coupe le débit dans le vert',[['Arrêter',()=>brew(s,s.pour)]]];
 if(nav)return ['Guidage · mouvement libre pour reprendre la main',[['Arrêter',guide]]];
 if(id==='door')return ['Accès autorisé · traverse la porte',[['Traverser',guide]]];
 if(!b.close)return ['Avance ou touche l’objectif en haut',[['Me guider',guide]]];
 if(!b.front&&!(id==='june'&&s.called))return ['La cible est hors de ton regard',[['Regarder',()=>{s.yaw=b.yaw;s.pitch=b.pitch}]]];
 if(id==='machine'){
  const order=s.coffee[0]?[1]:s.coffee[1]?[0]:[0,1];
  return ['Un appui pour servir, un autre pour arrêter',order.map(i=>[i?'Café droit':'Café gauche',()=>brew(s,i)])];
 }
 if(id==='june')return [s.called?'Piko est prêt. Rends-lui son salut !':'June te tend la main. Que fais-tu ?',
  [['Offrir le café',()=>social(s,'gift')],s.called?['Saluer Piko',()=>social(s,'wave')]:['Appeler Piko',radio],['Demander de l’aide',()=>social(s,'help')]]];
 if(id==='badge')return ['Laisse-passer du conseil',[['Prendre',()=>{s.badge=true;note(s,'Badge récupéré sur le comptoir.');say(s,'Milo','Badge fixé à la manche.')}]]];
 if(id==='reader')return ['Porte du conseil',[['Passer le badge',()=>{s.door=true;say(s,'Piko','C’est ouvert. On se voit de l’autre côté.');sound('servo')}]]];
 if(id==='lens'){
  const name=s.role==='help'?['Enfoncer la fiche','Verrouiller la prise']:['Mise au point','Centrage','Luminosité'];
  return [name[s.step]+' · '+(s.step+1)+' / '+name.length,[['Bloquer dans le vert',()=>lock(s,cfg.assist)]]];
 }
 const [question,...opts]=beats[id][id==='mic'?s.step:0];return [question,opts.map((item,k)=>[item,()=>choose(s,id,k)])];
}
function trigger(i){
 if(!run)return;
 if(game){if(i<game.view(s).actions.length)perform(i);return}
 const [,available]=choices(),entry=available[i];
 if(!entry)return;
 power();sound();entry[1]();
 if(s.done){sound('ok');end();return}
 stash();sync();
}
function perform(index){
 if(!run)return;
 power();sound(index==='radio'?'radio':index==='brace'||index==='guide'?'servo':'click');
 const trouble=s.incidents,scan=id==='market'&&s.phase==='checkout'&&s.level;
 game.act(s,index);
 if(s.incidents>trouble)sound('spill');
 else if(scan!==false&&s.level!==scan)ambience?.scan();
 if(s.done){sound('ok');end();return}
 stash();sync();
}
function syncOther(){
 const v=game.view(s),m=missions[id];
 el('phase').textContent='0'+v.step+' / 0'+v.total;
 el('goal').textContent=v.goal;el('meters').textContent=v.meters;
 el('heading').style.transform='rotate('+(v.heading||0)+'rad)';
 el('camera').className=s.evidence?'tape':v.camera==='Hors champ'?'':'live';
 el('camText').textContent=v.camera;
 el('portrait').hidden=v.speaker!==m.pilot;
 el('link').className='';el('channel').textContent=v.speaker+(v.speaker===m.pilot?' / PRIVÉ':' / LOCAL');
 if(el('words').textContent!==v.line)el('words').textContent=v.line;
 el('spill').style.opacity=(s.pulse||s.contact)?.35:0;
 el('prompt').textContent=v.hint;
 displayActions(v.actions);displayGauge(v.gauge);
 el('brace').classList.toggle('on',s.stable);el('extend').classList.toggle('on',!!s.guide);
 el('readout').firstElementChild.textContent=v.left;
 el('readout').lastElementChild.textContent=v.right;
}
function displayActions(names){
 const stamp=names.join('/');
 if(stamp===oldButtons&&el('actions').childElementCount===names.length)return;
 oldButtons=stamp;el('actions').replaceChildren();
 names.forEach((label,i)=>{
   const btn=document.createElement('button');const kb=document.createElement('kbd');kb.textContent=i?i+1:'F';
   btn.append(kb,label);btn.onclick=()=>trigger(i);el('actions').append(btn);
 });
}
function displayGauge(g){
 el('timing').hidden=!g;
 if(!g)return;
 el('band').style.left=g.lo*100+'%';el('band').style.width=(g.hi-g.lo)*100+'%';el('pin').style.left=g.value*100+'%';
}
function drive(dt,pad){
 const cap=v=>clamp(v,-1,1);
 const input={x:cap(axis('KeyD','KeyA')+joy.x+pad[0]),y:cap(axis('KeyW','KeyS')+joy.y-pad[1]),
  lookX:cap(axis('ArrowRight','ArrowLeft')+pad[2]+lookX/dt),lookY:cap(axis('ArrowDown','ArrowUp')+pad[3]+lookY/dt)};
 lookX-=clamp(lookX,-dt,dt);lookY-=clamp(lookY,-dt,dt);
 const prev=s.walk;
 game.update(s,dt,input,cfg);
 if(s.done){sound('ok');end();return}
 ambience?.update(s);
 if(s.clock-timeMark>2){timeMark=s.clock;stash()}
 syncOther();world.render(s,dt,(s.walk-prev)/dt,offsets);raf=requestAnimationFrame(frame);
}
function sync(){
 if(game)return syncOther();
 const [id,goal,number]=objective(s),b=bearing(s,id),live=inFrame(s);
 el('phase').textContent='0'+number+' / 04';el('goal').textContent=goal;el('meters').textContent=b.d.toFixed(1)+' m';
 el('heading').style.transform='rotate('+angle(s.yaw-b.yaw)+'rad)';
 el('camera').className=s.evidence?'tape':live?'live':'';
 el('camText').textContent=s.evidence?(s.cleared?'Classé':'FBI +2'):live?'Caméra active':'Hors champ';
 el('badgeText').textContent=s.evidence&&!s.cleared?'FBI +2':s.badge?'ACCÈS 01':'INTÉRIM';
 el('portrait').hidden=s.speaker!=='Piko';
 el('link').className=s.clock>s.until?'idle':s.speaker==='Piko'?'':'other';
 el('channel').textContent=s.speaker+(['June','Lane'].includes(s.speaker)?' / HALL':' / PRIVÉ');
 el('words').textContent=s.dialogue;
 el('spill').style.opacity=s.clock-s.spillAt<.5?1:s.slosh;
 const [prompt,items]=choices();
 el('prompt').textContent=s.signal>0?'Hoquet dans '+Math.ceil(s.signal)+' s · Appui !':s.slosh>.56?'Attention, tes cafés penchent !':prompt;
 displayActions(items.map(x=>x[0]));
 displayGauge(s.pour>=0?{lo:.45,hi:.90,value:s.level}:id==='lens'&&b.close&&b.front&&!nav?tune(s,cfg.assist):null);
 for(let i=0;i<2;i++){
  const h=document.querySelector('[data-hand="'+i+'"]'),amount=s.pour===i?s.level:s.coffee[i];
  h.querySelector('i').style.width=amount*100+'%';h.classList.toggle('held',s.brace[i]||s.stable);
  h.querySelector('em').textContent=s.brace[i]?'Calé':amount?Math.round(amount*100)+' %':'Libre';
 }
 el('brace').classList.toggle('on',s.stable);
 el('extend').disabled=s.z< -3||s.pour>=0;el('extend').style.opacity=el('extend').disabled?.5:1;
}
el('radio').textContent='R · Piko';el('extend').textContent='X · Bras';el('brace').textContent='Appui';
el('objective').onclick=guide;el('radio').onclick=radio;el('extend').onclick=reach;el('brace').onclick=stabilize;
document.querySelectorAll('[data-hand]').forEach(h=>h.onclick=()=>useHand(+h.dataset.hand));
const keyActions={Space:stabilize,KeyX:reach,KeyV:dossier,KeyG:guide,KeyR:radio,KeyP:pause,Escape:pause,KeyF:()=>trigger(0),Digit1:()=>trigger(0),Digit2:()=>trigger(1),Digit3:()=>trigger(2),KeyC:()=>{offsets[0]={};offsets[1]={}}};
addEventListener('keydown',e=>{
 if(!run){
  if(e.code==='Escape'&&!e.repeat){
   if(['pause','dossier'].includes(mode))resume();
   else if(['help','config','journal','verdict','case'].includes(mode))el('choices').lastElementChild?.click();
  }
  if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(e.code)){
   e.preventDefault();select(ids[(ids.indexOf(id)+(e.code==='ArrowLeft'?2:1))%3]);
  }
  return;
 }
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const c=e.code;if(e.repeat)return;
 if(c.startsWith('Arrow')||keyActions[c])e.preventDefault();
 keys.add(c);keyActions[c]?.();
 if(!game&&(c==='KeyQ'||c==='KeyE'))hand=c==='KeyQ'?0:1;
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyQ'||e.code==='KeyE')hand=-1});
const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
function look(dx,dy){
 if(game){lookX+=dx*1.6/innerHeight;lookY+=dy*1.6/innerHeight;return}
 nav=null;
 if(hand>=0){
  const o=offsets[hand];o.x=clamp((o.x||0)+dx*.00064,-.14,.14);o.y=clamp((o.y||0)-dy*.00064,-.11,.22);
  return;
 }
 const scale=cfg.speed*2.35/Math.max(385,innerHeight);
 s.yaw-=dx*scale;s.pitch=clamp(s.pitch-dy*scale,-1.16,1.10);turn+=Math.abs(dx*scale);
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.onpointerdown=e=>{
 if(!run||drag)return;
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0,i:e.button===2?1:0};
 if(!game&&e.pointerType==='mouse'&&hand===-1)press={i:drag.i,t:s.clock};
};
canvas.onpointermove=e=>{
 if(!run||!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy);
 if(drag.d>5)press=null;
 look(dx,dy);
};
canvas.onpointerup=e=>{
 if(drag&&drag.id===e.pointerId){
  if(press&&s.clock-press.t<.55&&hand<0)useHand(drag.i);
  press=null;drag=null;
 }
};
canvas.onpointercancel=()=>{drag=press=null};
canvas.onwheel=e=>{if(hand>=0){const o=offsets[hand];o.z=clamp((o.z||0)-.0003*e.deltaY,-.11,.3)}};
const move=el('move');
function stick(e){
 const b=move.getBoundingClientRect(),r=b.width*.36,x=(e.clientX-b.left-b.width/2)/r,y=(e.clientY-b.top-b.height/2)/r,m=Math.max(1,Math.hypot(x,y));
 joy.x=x/m;joy.y=-y/m;move.firstElementChild.style.transform='translate('+joy.x*r+'px,'+-joy.y*r+'px)';
}
move.onpointerdown=e=>{move.setPointerCapture(e.pointerId);stick(e)};
move.onpointermove=e=>{if(move.hasPointerCapture(e.pointerId))stick(e)};
move.onlostpointercapture=()=>{move.firstElementChild.style.transform='none';joy.x=joy.y=0};
let padBefore=[];
function controller(){
 const p=navigator.getGamepads?.()?.[0];if(!p)return [0,0,0,0];
 const clicked=i=>p.buttons[i]?.pressed&&!padBefore[i];
 if(run){
  const cmds=[()=>trigger(0),()=>trigger(2),()=>trigger(1),guide,stabilize,radio,()=>game?trigger(0):useHand(0),()=>game?trigger(1):useHand(1),game?dossier:reach,pause];
  for(let i=0;i<cmds.length&&run;i++)if(clicked(i))cmds[i]();
 }else if(mode==='menu'){
  if(clicked(14)||clicked(15))select(ids[(ids.indexOf(id)+(clicked(14)?2:1))%3]);
  if(clicked(0))begin(valid(saved));
  else if(clicked(3))journal();
  else if(clicked(2))help(mainMenu);
 }else if(mode!=='loading'){
  const choices=[...el('choices').querySelectorAll('button')];
  const k=choices.indexOf(document.activeElement);
  if(clicked(9)&&['dossier','pause'].includes(mode))resume();
  else if(clicked(0))choices[Math.max(0,k)]?.click();
  else if(clicked(1))choices.at(-1)?.click();
  else if(choices.length&&[12,13,14,15].some(clicked)){
   const dir=clicked(12)||clicked(14)?-1:1;
   choices[(k+dir+choices.length)%choices.length].focus();
  }
 }
 padBefore=p.buttons.map(b=>b.pressed);
 return [0,1,2,3].map(i=>Math.abs(p.axes[i])>.15?p.axes[i]:0);
}
setInterval(()=>{if(!run&&mode!=='loading')controller()},90);
function walk(dt,pad){
 let vx=axis('KeyD','KeyA')+joy.x+pad[0],vy=axis('KeyW','KeyS')+joy.y-pad[1];
 const spin=axis('ArrowRight','ArrowLeft')+pad[2],rise=axis('ArrowUp','ArrowDown')-pad[3];
 if(hand>=0){
  const o=offsets[hand];
  o.roll=clamp((o.roll||0)+vx*dt*1.6,-1.45,1.45);
  o.z=clamp((o.z||0)+vy*dt*.3,-.11,.28);
  if(s.coffee[hand]&&Math.abs(o.roll)>1&&!cfg.assist)spill(s,hand,'Le café a franchi le bord. Redresse ton poignet avec C.');
  vx=vy=0;
 }
 if(vx||vy||spin||rise)nav=null;
 const speed=s.stable?1.25:keys.has('ShiftLeft')||keys.has('ShiftRight')?3.5:2;
 s.yaw-=spin*dt*2.2*cfg.speed;turn+=Math.abs(spin*dt*2.2*cfg.speed);
 s.pitch=clamp(s.pitch+rise*dt*1.58*cfg.speed,-1.16,1.1);
 const length=Math.max(1,Math.hypot(vx,vy));
 let dx=(vx*Math.cos(s.yaw)-vy*Math.sin(s.yaw))*speed*dt/length;
 let dz=(-vx*Math.sin(s.yaw)-vy*Math.cos(s.yaw))*speed*dt/length;
 if(nav){
  if(nav.id!==objective(s)[0]&&nav.id!=='door')nav=null;
  else if(nav.steps.length){
   const [x,z]=nav.steps[0],d=Math.hypot(x-s.x,z-s.z),factor=Math.min(1,dt*speed/(d||1));
   dx=(x-s.x)*factor;dz=(z-s.z)*factor;if(d<.003||factor===1)nav.steps.shift();
   if(nav.steps.length>1){
    const [u,v]=nav.steps[Math.min(3,nav.steps.length-1)];
    s.yaw+=angle(Math.atan2(s.x-u,s.z-v)-s.yaw)*Math.min(1,dt*6);
    s.pitch+=(-.12-s.pitch)*dt*6;
   }
  }else{
   const b=bearing(s,objective(s)[0]);
   s.yaw+=angle(b.yaw-s.yaw)*Math.min(1,dt*11);s.pitch+=(clamp(b.pitch,-.65,.25)-s.pitch)*Math.min(1,dt*10);
   if(Math.abs(angle(b.yaw-s.yaw))<.055&&Math.abs(clamp(b.pitch,-.65,.25)-s.pitch)<.05)nav=null;
  }
 }
 const blocks=world.blocks(s),ox=s.x,oz=s.z;
 if(free(s.x+dx,s.z,blocks,s.door))s.x+=dx;
 if(free(s.x,s.z+dz,blocks,s.door))s.z+=dz;
 const moved=Math.hypot(s.x-ox,s.z-oz);
 if(nav&&nav.steps.length){
  nav.idle=moved<.0001?nav.idle+dt:0;
  if(nav.idle>.35){nav=null;say(s,'Milo','Passage bloqué. Fais un pas de côté et rappelle le guide.')}
 }
 return moved/dt;
}
function frame(now){
 if(!run)return;
 const dt=clamp((now-last)*.001,.001,.1);last=now;
 const pad=controller();if(!run)return;
 if(game)return drive(dt,pad);
 const speed=walk(dt,pad),spills=s.spill,level=s.level;
 update(s,dt,speed,turn/dt,cfg.assist);turn=0;
 if(press&&s.clock-press.t>.92){
  if(s.coffee[press.i]&&!cfg.assist)spill(s,press.i,'Gobelet écrasé ! Un clic bref suffit pour caler la main.');
  press=null;
 }
 if(spills!==s.spill){sound('spill');nav=null}
 if(s.pour>=0&&Math.floor(level*16)!==Math.floor(s.level*16))sound('pump');
 if(s.walk-tickAt>.79){tickAt=s.walk;sound('step')}
 if(s.clock-timeMark>2){timeMark=s.clock;stash()}
 sync();world.render(s,dt,speed,offsets);raf=requestAnimationFrame(frame);
}
mainMenu();
