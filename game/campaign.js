// Un emplacement et une source d'enquête par lieu, même après plusieurs parties.
export const missions={
 parking:{name:'Embouteillages',code:'02',time:'LUNDI  /  08 H 12',title:'Encore deux centimètres',pilot:'Bulle',
  pitch:'Faufile-toi dans la file et attrape le ticket. Le voisin voit très bien ton coude dans sa vitre.',
  challenges:['Remercier la file','Conduire sans accroc','Éviter la vidéo'],
  routes:{seat:'Siège réglé',clip:'Pince à dossiers',arm:'Bras du mécha',return:'Bon voisin'},
  proof:'Le reflet du bras dans la vitre du péage.',question:'Lane pose le ticket hors de portée. Comment le ramasser devant elle ?',
  answers:['Reculer le siège','Saisir avec la pince','Déployer le coude'],answer:1},
 office:{name:'Bureau',code:'03',time:'LUNDI  /  08 H 57',title:'Deux cafés pour June',pilot:'Piko',
  pitch:'Tu pilotes Martin. Déjà en retard, les mains bientôt pleines. Reste crédible devant June et la caméra du hall.',
  challenges:['Zéro café perdu','Aucune vidéo conservée','Réussir du premier coup'],
  routes:{gift:'Projectionniste',wave:'Maître de cérémonie',help:'Régisseur'},
  proof:'Le coude de Martin filmé à travers la vitre du hall.',question:'Sur l’image du hall, le bras apparaît en double. Que peux-tu montrer à Lane ?',
  answers:['Le reflet de la vitre','La panne de la cafetière','La longueur du coude'],answer:0},
 market:{name:'Supermarché',code:'08–09',time:'MARDI  /  09 H 10',title:'Article inattendu',pilot:'Zia',
  pitch:'Charge les provisions de la fête du port. Une boîte de lait vient de défier la gravité devant la caisse.',
  challenges:['Chariot équilibré','Aucune preuve','Sans fausse manœuvre'],
  routes:{nora:'Pyramide de Nora',cold:'Réserve froide',scale:'Caisse automatique'},
  proof:'Une boîte de lait sans appui au-dessus du rayon.',question:'Lane pose la boîte sur la balance. Comment expliquer l’écart de poids ?',
  answers:['Soulever le plateau','Signaler un fantôme','Repasser le lot avec sa banane'],answer:2}
};
export const ids=Object.keys(missions);
export const nextOf=id=>ids[ids.indexOf(id)+1];
export function restored(data,oldOffice={}){
 const book={visits:{},cases:[],missed:0};
 for(const id of ids){
  const before=data?.visits?.[id],best={};
  for(const key of Object.keys(missions[id].routes)){
   const n=before?.best?.[key]??(id==='office'?oldOffice?.[key]:undefined);
   if(Number.isFinite(n)&&n>=0)best[key]=n;
  }
  if(Object.keys(best).length)book.visits[id]={
   best,stars:[0,1,2].map(i=>!!before?.stars?.[i]),last:Object.hasOwn(best,before?.last)?before.last:Object.keys(best)[0]
  };
  if(Array.isArray(data?.cases)&&data.cases.includes(id))book.cases.push(id);
 }
 if(Number.isSafeInteger(data?.missed)&&data.missed>0)book.missed=data.missed;
 return book;
}
export const heat=book=>2*book.cases.length;
export const stage=n=>['Sous couverture','Filature','Mise à l’épreuve','Entretien FBI'][Math.min(3,n/2)];
export function complete(book,id,result,seconds){
 if(!Object.hasOwn(missions[id].routes,result.route))throw Error('Issue inconnue '+result.route);
 const visit=book.visits[id]??={best:{},stars:[false,false,false]};
 const key=result.route;
 visit.last=key;visit.best[key]=Math.min(visit.best[key]??Infinity,Math.round(seconds));
 visit.stars=visit.stars.map((done,i)=>done||!!result.objectives[i]);
 if(result.evidence&&!book.cases.includes(id))book.cases.push(id);
}
export function question(book,id,answer){
 if(!book.cases.includes(id))return false;
 if(missions[id].answer!==answer){book.missed++;return false}
 book.cases=book.cases.filter(key=>key!==id);
 return true;
}
export function totals(book){
 const v=Object.values(book.visits);
 return {count:v.length,stars:v.reduce((n,x)=>n+x.stars.filter(Boolean).length,0),
         routes:v.reduce((n,x)=>n+Object.keys(x.best).length,0)};
}
