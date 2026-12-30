
(()=>{
const $=s=>document.querySelector(s),dal=$('#panel'),q=$('#q'),when=$('#when'),results=$('#results'),normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'"),items=[...document.querySelectorAll('article[data-name]')];
const show=()=>{results.replaceChildren();let terms=normalize(q.value).trim().split(/\s+/);for(let a of items){
const d=a.dataset;if(when.value!==''&&d.g!==when.value)continue;
const hay=normalize([a.textContent,d.tag,d.name,when.options[+d.g+1].text].join(' '));if(!terms.every(t=>hay.includes(t)))continue;
const link=document.createElement('a');link.textContent=d.name;link.href='#'+a.id;const tag=document.createElement('span');tag.textContent=when.options[+d.g+1].text+' / '+d.tag;link.append(tag);link.addEventListener('click',()=>dal.close());results.append(link)}
let n=results.children.length;$('#found').textContent=n?(n+' / 42'):'Aucun résultat. Essayez un autre mot.'};
$('#openM').onclick=()=>{show();dal.showModal();dal.scrollTop=0;q.focus()};$('#closeM').onclick=()=>dal.close();when.onchange=show;q.oninput=show;
const progress=()=>$('.track i').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
})();
