/* Contrôle des cartes de Flashcards EDN. usage : node controle.js <index.html> <dossier de sortie>
   Écrit <dossier>/controle-flashcards.md (liste détaillée, à donner au projet) et affiche un résumé chiffré.
   Le détail contient du texte de cartes : il ne va jamais dans le dépôt ; la sortie standard ne contient que des nombres et des numéros d'items. */
const fs=require('fs'),[src,out]=process.argv.slice(2);
const D=JSON.parse(fs.readFileSync(src,'utf8').match(/id="data">(.*?)<\/script>/s)[1]);fs.mkdirSync(out,{recursive:true});
const MAXP=5,MAXL=250;
/* on garde les signes qui changent le sens (↑ ↓ + − < > ≤ ≥ %) et les lettres grecques */
const norm=s=>String(s).toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}<>≤≥=+\-−–±%↑↓]+/gu,' ').trim();
const items=[...D.items.map(x=>({...x,nm:0})),...((D.notions||{}).items||[]).map(x=>({...x,nm:1}))].map(x=>({...x,cards:(x.cards||[]).map(c=>({...c,a:Array.isArray(c.a)?c.a:[],bad:!Array.isArray(c.a)||!c.q}))}));
const nom=i=>(i.nm?'Mes notions · ':i.e?'':'Item '+i.n+' ')+i.name,cle=i=>i.nm?'Mes notions':i.e?'Essentiel':/^[\d-]+$/.test(String(i.n))?'item '+i.n:'autre';
const txt=c=>c.a.map(x=>x[1]).join(' '),plan=c=>/^plan\b/i.test(c.sec||'');
/* étiologies, clinique, facteurs de risque, contre-indications, complications, effets indésirables :
   la liste doit rester complète sur une seule carte, ce n'est pas un défaut */
const liste=c=>/etiolog|\bcauses?\b|clinique|\bsignes?\b|symptom|semiolog|tableau|contre-indi|\bci\b|facteurs? |\bfdr\b|complication|effets? (indesirables?|secondaires?)|\bei\b/.test(norm(c.q+' '+(c.sec||'')));
const R={charge:[],doublonQ:[],doublonR:[],sansSource:[],malformee:[],items:[]},par={};
const fiches=items.filter(i=>!i.nm&&!i.e),tailles=fiches.map(i=>i.cards.length).sort((a,b)=>a-b),med=tailles[tailles.length>>1]||0;
for(const it of items){const q={},r={};
  for(const c of it.cards){const L=`[${c.id}] ${nom(it)} · ${c.q}`,n=c.a.length,l=txt(c).length;
    if(c.bad)R.malformee.push({k:c.id,l:L});
    if(!plan(c)&&!liste(c)&&(n>MAXP||l>MAXL)){R.charge.push({k:c.id,l:L+` (${n} points, ${l} caractères)`,p:n*1000+l});par[cle(it)]=(par[cle(it)]||0)+1}
    if(!c.src)R.sansSource.push({k:c.id,l:L});
    const a=norm(c.q),b=norm(txt(c));
    if(c.img);else if(q[a])R.doublonQ.push({k:c.id,l:L+`  ↔  [${q[a]}]`});else q[a]=c.id;
    if(b.length>25){if(r[b])R.doublonR.push({k:c.id,l:L+`  ↔  [${r[b]}]`});else r[b]=c.id}}
  if(!it.nm&&!it.e&&(it.cards.length>3*med||it.cards.length<8))R.items.push({k:'item:'+it.n,l:`${nom(it)} : ${it.cards.length} cartes (médiane ${med})`})}
R.charge.sort((a,b)=>b.p-a.p);
const T=[['charge',`Cartes trop chargées (plus de ${MAXP} points ou plus de ${MAXL} caractères, hors plans et listes à garder complètes)`],['doublonQ','Même question deux fois dans un item'],['doublonR','Même réponse deux fois dans un item'],['sansSource','Cartes sans source'],['malformee','Cartes mal formées'],['items','Items au nombre de cartes inhabituel']];
const total=items.reduce((n,i)=>n+i.cards.length,0);
const etat=out+'/controle-etat.json';let avant=null;try{avant=JSON.parse(fs.readFileSync(etat,'utf8'))}catch(e){}
const now=Object.fromEntries(T.map(([k])=>[k,R[k].map(x=>x.k)]));
const neuf=k=>avant&&Array.isArray(avant[k])?now[k].filter(x=>!avant[k].includes(x)).length:null;
let md=`# Contrôle des cartes Flashcards EDN\n\n${total} cartes contrôlées. Liste à donner au projet pour correction, du plus chargé au moins chargé.\n`;
for(const[k,t]of T)if(R[k].length)md+=`\n## ${t} : ${R[k].length}\n\n`+R[k].map(x=>'- '+x.l).join('\n')+'\n';
fs.writeFileSync(out+'/controle-flashcards.md',md);fs.writeFileSync(etat,JSON.stringify(now));
console.log(`CONTRÔLE : ${total} cartes`);
for(const[k,t]of T)console.log(`- ${t} : ${R[k].length}`+(neuf(k)===null?'':neuf(k)?` (dont ${neuf(k)} depuis le dernier contrôle)`:' (aucune nouvelle)'));
console.log('Où sont les cartes trop chargées : '+(Object.entries(par).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([m,n])=>`${m} (${n})`).join(', ')||'nulle part'));
