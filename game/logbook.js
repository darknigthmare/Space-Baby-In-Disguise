import {missions,ids,heat,question,stage,totals} from './campaign.js';

export function progress(book){
 const {count,stars,routes}=totals(book);
 return count+' / 3 lieux   ·   '+stars+' / 9 défis   ·   '+routes+' / 10 issues';
}
export const checklist=(id,done)=>missions[id].challenges.map((title,i)=>(done[i]?'✓ ':'○ ')+title).join('   ·   ');
export function status(book){
 return '<b>FBI +'+heat(book)+' · '+stage(heat(book))+'</b>';
}
export function investigation(book,modal,save,back,open=''){
 const decide=id=>{
  const m=missions[id];
  modal('case','Lane  /  '+m.name,'Reconstituer la scène',
   '<p>'+m.proof+'</p><p><b>'+m.question+'</b></p>',
   [...m.answers.map((name,i)=>[name,()=>{
    const ok=question(book,id,i);save();
    const text=ok?'Lane vient de retirer cette pièce du dossier.':'La version de Martin ne tient pas. La pièce reste au dossier. Tu peux reprendre la démonstration.';
    modal('verdict','FBI  /  '+m.name,ok?'Affaire classée':'Le doute persiste',
     '<p>'+text+'</p><p>'+status(book)+'</p>',
     [...(!ok?[['Réessayer',()=>decide(id),true]]:[]),['Voir le dossier',show],['Retour',back]]);
   }]),['Retour',show]]);
 };
 function show(){
  const cards=ids.map(id=>{
   const m=missions[id],v=book.visits[id];
   const scores=Object.entries(m.routes).map(([key,title])=>key in (v?.best||{})?'✓ '+title+' · '+v.best[key]+' s':'○ '+title).join('<br>');
   return '<div class="case"><strong>'+m.code+' / '+m.name+'</strong><p>'+scores+'</p><em>'+checklist(id,v?.stars||[])+'</em>'+
    (book.cases.includes(id)?'<p>+2 · '+m.proof+'</p>':'')+'</div>';
  }).join('');
  const n=heat(book),desc=n===6?'Trois sources concordent. Lane demande une reconstitution.':n===4?'Lane compare deux incidents. Reconstitue un geste pour écarter une preuve.':n===2?'Une filature est en cours. Tu peux expliquer l’incident à Lane.':'Aucune pièce à charge.';
  modal('journal',progress(book),totals(book).count===3?'La tournée de Bellhaven':'Carnet de Milo',
   '<p>'+status(book)+'<br>'+desc+'</p>'+cards,
   [...book.cases.map(id=>['Expliquer · '+missions[id].name,()=>decide(id)]),['Retour',back,true]]);
 }
 if(open&&book.cases.includes(open))decide(open);else show();
}
