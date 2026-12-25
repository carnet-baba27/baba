"""Iconographie : cartes-images « À regarder » dans la page de l'artefact Flashcards EDN.
usage : iconographie.py <entrée> <sortie>
Une carte-image est une carte ordinaire avec un champ img ("img/<empreinte>.jpg"), placée à la fin de son item.
Ajoute : le réglage Images (Avec / Sans / Seules) et le Sens (Image → texte / Texte → image) dans le panneau « Changer »,
l'affichage de l'image (carte, grille, plein écran, agrandissement au toucher) et la fonction imgSrc(c) que l'application remplace.
Idempotent (marqueur /*ICONO*/). La ligne des cartes (<script id="data">) n'est jamais modifiée."""
import sys, re
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
m = re.search(r'<script[^>]*id="data"[^>]*>.*?</script>', s, re.S)
assert m, 'page inattendue : pas de <script id="data">'
data = m.group(0)
# le marqueur est cherché hors de la ligne des cartes (le texte d'une carte ne compte pas)
if '/*ICONO*/' in s[:m.start()] + s[m.end():]:
    open(out, 'w', encoding='utf-8').write(s); print('iconographie : déjà en place'); sys.exit(0)
# on travaille sans la ligne des cartes : elle ne peut pas être touchée
JETON = '<!--@@DATA@@-->'; assert JETON not in s
s = s[:m.start()] + JETON + s[m.end():]

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

# ---------- styles ----------
CSS = r'''
/*ICONO*/
#icono{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;margin:0 0 12px}
#icono .ig{display:flex;align-items:center;gap:8px;min-width:0}
#icono .lab{margin:0;white-space:nowrap}
.ph{position:relative;display:flex;align-items:center;justify-content:center;margin:6px 0 10px;border-radius:12px;overflow:hidden}
.ph img{display:block;border-radius:12px;max-width:100%;max-height:var(--ih,46vh);width:auto;height:auto;object-fit:contain;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.ph.load{min-height:min(var(--ih,46vh),220px);background:#f1f4f8}
.ph.load::before{content:"Chargement de l’image…";color:var(--dim);font-size:15px}
.ph.err{min-height:150px;padding:16px;text-align:center;color:#8c3420;font-size:15px;line-height:1.4;border:1px dashed #e2b3a2;background:#fdf4f1}
.ph.err b{display:block;font-weight:700}
.phh{display:none;margin:-4px 0 8px;text-align:center;font-size:13px;color:var(--dim)}
#one .ph{--ih:clamp(200px,calc(100dvh - 470px),560px)}
#one .ph.sm{--ih:clamp(160px,34dvh,340px)}
.grid .ph{--ih:220px}
.fsin:has(.ph){max-width:1000px}
.fs .ph{--ih:max(160px,calc(100dvh - 250px))}
.fs .ph.sm{--ih:max(150px,40dvh)}
.fs .ph.big{--ih:max(160px,62dvh)}
.fs .ph img{cursor:zoom-in}
.fs .ph:has(img)+.phh{display:block}
.fs .ph.z{display:block;overflow:auto;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.fs .ph.z img{max-width:none;max-height:none;width:var(--zw,200%);cursor:zoom-out}
#one .q.qi,.fsin .q.qi,.grid .q.qi{font-size:clamp(17px,2.2vw,20px);margin:0;padding:6px 0 8px;text-align:center;text-wrap:balance}
.tiw{margin:auto 0;padding:14px 0}
.fsin .tiw{margin:0 auto;max-width:720px}
.kick{margin:0 0 10px;font-size:14px;font-weight:600;color:var(--dim);text-align:center;letter-spacing:.02em}
.tiw .a{font-size:clamp(19px,2.6vw,24px);line-height:1.4}
.fsin .tiw .a{font-size:clamp(21px,3vw,28px)}
.selt .ic{white-space:nowrap}
@media(max-width:600px){#icono{gap:6px 12px}#icono .ig{flex:1 1 100%}#icono .lab{min-width:3.6em}}
@media(max-height:480px) and (orientation:landscape){#one .ph{--ih:max(140px,calc(100dvh - 200px))}.fs:has(.ph) .fsfoot .hint,.fs .ph:has(img)+.phh{display:none}.fsin:has(.ph){padding:2px 0}.fsin .q.qi{padding:0 0 4px}.fs .ph,.fs .ph.big{--ih:max(120px,calc(100dvh - 135px))}.fs .ph.sm{--ih:max(110px,52dvh)}}
'''
rep('\n</style>\n</head>', CSS + '</style>\n</head>')

# ---------- structure ----------
rep('<div id="filters"></div>', '<div id="icono" hidden></div>\n    <div id="filters"></div>')

# ---------- script ----------
JS = r'''
/*ICONO*/ /* cartes-images « À regarder » : une carte ordinaire avec un champ img */
const IMG=ALL.some(c=>c.img&&!c.it.nm),okI=c=>!IMG||(c.it.nm?!(mode==="fiches"&&f.ic==="seules"):f.ic==="sans"?!c.img:f.ic==="seules"?!!c.img:true),nC=x=>x.cards.filter(okI).length;
/* adresse de l’image d’une carte ; l’application la remplace (image chiffrée → adresse locale). Peut rendre une promesse. */
function imgSrc(c){return c.img}
const icoU={},icoL=u=>new Promise((ok,ko)=>{const im=new Image;im.onload=()=>ok(u);im.onerror=()=>ko(new Error("image"));im.src=u});
const icoT=u=>'<img src="'+esc(u)+'" alt="Image de la carte" draggable="false">';
const ph=(c,cl)=>'<div class="ph'+cl+(icoU[c.img]?"":" load")+'" data-ph="'+esc(c.id)+'">'+(icoU[c.img]?icoT(icoU[c.img]):"")+'</div><div class="phh">Toucher l’image pour l’agrandir</div>';
function faceI(c,b){const ti=f.sens==="ti";
  if(!b)return ti?'<div class="tiw"><div class="kick">Quelle image attends-tu ?</div>'+ans(c)+"</div>":'<div class="q qi">'+esc(c.q)+"</div>"+ph(c,"");
  return(ti?"":'<div class="q">'+esc(c.q)+"</div>")+ph(c,ti?" big":" sm")+ans(c)+'<div class="src">'+esc(c.src)+"</div>"}
/* charge les images de ce qui vient d’être affiché, et prépare celle de la carte suivante */
/* plein écran, recto : si la question est longue, l’image rétrécit pour que rien ne défile */
function icoF(el){const b=$("fsbody");if(!b||!b.contains(el)||back)return;requestAnimationFrame(()=>{const im=el.querySelector("img"),o=b.scrollHeight-b.clientHeight;if(im&&o>2&&!el.classList.contains("z"))el.style.setProperty("--ih",Math.max(110,im.clientHeight-o)+"px")})}
function icoH(root){if(!IMG||!root)return;
  root.querySelectorAll(".ph:not(.load):not(.err)").forEach(icoF);
  root.querySelectorAll(".ph.load").forEach(el=>{const c=BY[el.dataset.ph];if(!c)return;
    Promise.resolve().then(()=>imgSrc(c)).then(icoL).then(u=>{icoU[c.img]=u;if(el.isConnected){el.classList.remove("load");el.innerHTML=icoT(u);icoF(el)}},
      ()=>{if(el.isConnected){el.classList.remove("load");el.classList.add("err");el.innerHTML="<span><b>Image indisponible</b>Elle s’affichera une fois chargée avec une connexion.</span>"}})});
  const nx=deck.length>1&&deck[(i+1)%deck.length];
  if(nx&&nx.img&&!icoU[nx.img])Promise.resolve().then(()=>imgSrc(nx)).then(icoL).then(u=>{icoU[nx.img]=u},()=>{})}
/* plein écran : toucher l’image = taille ajustée ↔ agrandie, avec défilement */
function icoZ(el){const im=el.querySelector("img");if(!im)return;const w=Math.max(el.clientWidth,im.clientWidth*2);
  if(el.classList.toggle("z")){el.style.setProperty("--zw",w+"px");el.scrollLeft=(w-el.clientWidth)/2}}
/* réglages dans le panneau « Changer » */
function icoP(){const el=$("icono"),o=IMG&&mode==="fiches";el.hidden=!o;if(!o){el.innerHTML="";return}
  el.innerHTML='<div class="ig"><span class="lab">Images</span><div class="seg" role="group" aria-label="Images">'+pill("ic","","Avec",null,!f.ic,"plain")+pill("ic","sans","Sans",null,f.ic==="sans","plain")+pill("ic","seules","Seules",null,f.ic==="seules","plain")+"</div></div>"
    +(f.ic==="sans"?"":'<div class="ig"><span class="lab">Sens</span><div class="seg" role="group" aria-label="Sens des cartes-images">'+pill("sens","it","Image → texte",null,f.sens!=="ti","plain")+pill("sens","ti","Texte → image",null,f.sens==="ti","plain")+"</div></div>")}
'''
a = 'const BY=Object.fromEntries(ALL.map(c=>[c.id,c]));\n'
rep(a, a + JS.lstrip('\n'))
rep('let f={th:D.themes[0].id,its:[],sec:"",st:""},view', 'let f={th:D.themes[0].id,its:[],sec:"",st:"",ic:"",sens:"it"},view')
rep('f.th=thOf("notions")[0].id;f.its=[]}}catch(e){}', 'f.th=thOf("notions")[0].id;f.its=[]}if(IMG){if(s.ic==="sans"||s.ic==="seules")f.ic=s.ic;if(s.sens==="ti")f.sens="ti"}}catch(e){}')
rep('JSON.stringify({its:f.its,view,mode})', 'JSON.stringify({its:f.its,view,mode,ic:f.ic,sens:f.sens})')
rep('''const face=(c,b)=>'<div class="q">\'''', '''const face=(c,b)=>c.img?faceI(c,b):'<div class="q">\'''')
# sélection : le réglage Images s'applique partout
rep('return ALL.filter(c=>w.every(x=>c.hay.includes(x)))}', 'return ALL.filter(c=>w.every(x=>c.hay.includes(x))&&okI(c))}')
rep('(f.its.length?f.its.includes(c.it.n):!c.it.e)&&(!f.sec||c.sec===f.sec));', '(f.its.length?f.its.includes(c.it.n):!c.it.e)&&(!f.sec||c.sec===f.sec)&&okI(c));')
# changer le réglage Images : la partie choisie est abandonnée si elle n'a plus aucune carte
rep('else{f[k]=v;if(k==="th")', 'else{f[k]=v;if(k==="ic"&&f.sec&&!ALL.some(c=>c.it.theme===f.th&&f.its.includes(c.it.n)&&c.sec===f.sec&&okI(c))){f.sec="";secOpen=false}if(k==="th")')
# panneau : réglage et nombres de cartes selon le réglage
rep('el.hidden=q;$("qnote").hidden=!q;', 'el.hidden=q;$("qnote").hidden=!q;icoP();')
rep('n:ALL.filter(c=>c.it.theme===t.id&&!c.it.e).length,on:f.th===t.id', 'n:ALL.filter(c=>c.it.theme===t.id&&!c.it.e&&okI(c)).length,on:f.th===t.id')
rep('sum=a=>a.reduce((n,x)=>n+x.cards.length,0);', 'sum=a=>a.reduce((n,x)=>n+nC(x),0);')
rep('const part=()=>{const cs=cur.cards,', 'const part=()=>{const cs=cur.cards.filter(okI),')
rep('t:x.name,n:x.cards.length,on:has(x)})', 't:x.name,n:nC(x),on:has(x)})')
rep('t:"Essentiel : liens entre les items, formules",n:es.cards.length,on:on})', 't:"Essentiel : liens entre les items, formules",n:nC(es),on:on})')
# ligne de résumé
rep('if(f.sec)p.push(esc(f.sec))}', 'if(f.sec)p.push(esc(f.sec))}\n  if(IMG&&mode==="fiches"&&(f.ic||q||ALL.some(c=>c.img&&c.it.theme===f.th&&(f.its.length?f.its.includes(c.it.n):!c.it.e))))p.push(\'<span class="ic">\'+(f.ic==="sans"?"Sans images":f.ic==="seules"?"Images seules":"Avec images")+"</span>");')
rep('"Aucune carte en pause ici.":"Aucune carte ne correspond.")', '"Aucune carte en pause ici.":IMG&&f.ic==="seules"&&mode==="fiches"?"Aucune image dans cette sélection.":"Aucune carte ne correspond.")')
# affichage
rep('if(!$("fs").hidden)drawfs()}\nfunction drawfs()', 'icoH(s);if(!$("fs").hidden)drawfs()}\nfunction drawfs()')
rep('$("fsmk").innerHTML=mk(c);$("fsbody").scrollTop=0}', '$("fsmk").innerHTML=mk(c);$("fsbody").scrollTop=0;icoH($("fsin"))}')
rep('''g.innerHTML='<div class="tag">'+tag(c)+"</div>"+face(c,o)}''', '''g.innerHTML='<div class="tag">'+tag(c)+"</div>"+face(c,o);icoH(g)}''')
# choix : le sens ne change pas de carte
rep('else if(k==="mode"){mode=v;', 'else if(k==="sens"){f.sens=v==="ti"?"ti":"it";keep();filters();back=false;draw();const n=document.querySelector(\'[data-k="sens"][data-x="\'+f.sens+\'"]\');if(n)n.focus({preventScroll:true});return}\n  else if(k==="mode"){mode=v;')
rep('$("modesw").addEventListener("click",pick);', '$("modesw").addEventListener("click",pick);$("icono").addEventListener("click",pick);')
# plein écran : toucher l'image (zone centrale) l'agrandit ; ailleurs, rien ne change
rep('B.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;', 'B.addEventListener("touchstart",e=>{if(e.target.closest&&e.target.closest(".ph.z")){sx=null;return}sx=e.touches[0].clientX;')
rep('B.addEventListener("click",e=>{if(swiped)return;const x=e.clientX/innerWidth;', 'B.addEventListener("click",e=>{if(swiped)return;const x=e.clientX/innerWidth,z=e.target.closest(".ph");if(z&&z.querySelector("img")&&(z.classList.contains("z")||(x>=.22&&x<=.78))){icoZ(z);return}')

assert s.count(JETON) == 1
s = s.replace(JETON, data)
assert data in s
open(out, 'w', encoding='utf-8').write(s)
print('iconographie : ajoutée')
