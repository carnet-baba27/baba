#!/usr/bin/env python3
"""Version finale « carte d'abord » : python3 patch.py <src.html> <sortie>
Une ligne dit ce qui est révisé ; le choix (matière, items, partie) est dans un panneau replié ;
le filtre Toutes / À revoir / En pause et Fiches / Mes notions restent à un toucher.
Aucune carte modifiée : seuls le style, la structure de la page et l'affichage des filtres changent."""
import sys
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:70])
    s = s.replace(old, new)

def bloc(debut, fin, new):
    """remplace de `debut` (inclus) à `fin` (exclu)"""
    global s
    assert s.count(debut) == 1 and s.count(fin) == 1, (debut[:50], fin[:50])
    a, b = s.index(debut), s.index(fin)
    assert a < b
    s = s[:a] + new + s[b:]

# ---------- styles ----------
CSS = r'''
/* === carte d'abord : résumé + panneau === */
:root{--blue:#2f68a8;--soft:#f6f8fb}
.wrap{padding-top:calc(14px + env(safe-area-inset-top))}
.pill{line-height:1.25}
.top{display:flex;align-items:center;gap:10px 12px;margin-bottom:12px}
.top h1{flex:none;font-size:23px;margin:0 4px 0 0}
#srchtop{flex:1;min-width:0;display:flex;justify-content:flex-end}
#srchtop input{max-width:300px}
input[type=search]{margin:0;min-height:44px;border-radius:22px;padding:6px 16px;font-size:16px;-webkit-appearance:none;appearance:none}
.top .bar{flex:none;margin:0;flex-wrap:nowrap}
#openfs{order:2;display:flex;align-items:center;justify-content:center;gap:8px;background:var(--blue);border-color:var(--blue);color:#fff}
#openfs:disabled{background:#c3ccd6;border-color:#c3ccd6;color:#fff;cursor:default}
#review{order:1;background:#fff;text-align:center}
/* ligne de résumé */
.sel{display:flex;align-items:center;gap:8px 12px;min-height:58px;padding:7px 8px;border:1px solid color-mix(in srgb,var(--thbg) 60%,#a9c3de);border-radius:16px;background:color-mix(in srgb,var(--thbg) 42%,#fff)}
.seg{flex:none;display:inline-flex;gap:2px;padding:3px;border-radius:14px;background:#e6edf5;max-width:100%}
.sel .seg{background:rgba(255,255,255,.6)}
.seg .pill{min-height:40px;padding:5px 14px;border:0;border-radius:11px;background:none;color:var(--pillink);font-size:16px;white-space:nowrap}
.seg .pill[aria-pressed=true]{background:#fff;color:#1d3f63;box-shadow:0 1px 3px rgba(30,50,80,.18)}
.seg .pill small{font-size:13px}
.selt{flex:1;min-width:0;padding:10px 4px 10px 6px;font-size:17px;line-height:1.35;cursor:pointer}
.selt b{font-weight:700}
.dot{display:inline-block;flex:none;width:10px;height:10px;border-radius:50%;background:var(--th);margin-right:9px}
.selt .sp{color:var(--dim);margin:0 6px}
.selb{flex:none;white-space:nowrap;display:flex;align-items:center;min-height:44px;padding:6px 16px;border-radius:22px;background:#fff;border:1px solid var(--pillline);color:var(--pillink);font-weight:600;font-size:16px}
.selb:not(.eff)::after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 2px 0 9px}
.selb[aria-expanded=true]::after{transform:rotate(-135deg);margin-top:5px}
/* panneau et sous-parties repliées */
.pan,.fold{height:0;overflow:hidden}
.pan[data-open="1"],.fold[data-open="1"]{height:auto;overflow:visible}
.pan[data-open="1"]{margin-top:8px}
.panin{border:1px solid var(--line);border-radius:16px;background:var(--soft);padding:14px 14px 0}
#srchpan input{margin-bottom:12px}
.panin .lab{margin:0}
.thb,.secb{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:6px 14px;border:1px solid var(--line);border-radius:12px;background:#fff;text-align:left}
.thb b,.secb b{flex:1;min-width:0;font-weight:600}
.lk{flex:none;color:var(--pillink);font-size:15px;font-weight:600;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
.fold>.cols{padding-top:8px}
.cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--w,300px)),1fr));gap:4px 8px}
.cols.ths{--w:215px}
.ln{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 12px;border:1px solid transparent;border-radius:11px;background:none;text-align:left;font-size:16px;line-height:1.3;color:var(--ink)}
.ln i{flex:none;min-width:2.9em;font-style:normal;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.ln>span:not(.cb):not(.rd):not(.dot){flex:1;min-width:0;overflow-wrap:break-word}
.ln small{flex:none;margin-left:auto;padding-left:6px;font-size:14px;color:var(--dim);font-variant-numeric:tabular-nums}
.ln .dot{background:var(--c);margin-right:0}
.cb,.rd{flex:none;width:22px;height:22px;border:2px solid #9fb0c2;background:#fff}
.cb{border-radius:6px}.rd{border-radius:50%}
.ln[aria-pressed=true]{background:color-mix(in srgb,var(--thbg) 72%,#fff);border-color:color-mix(in srgb,var(--thbg) 55%,#9db8d6);font-weight:600}
.ln[aria-pressed=true] i,.ln[aria-pressed=true] small{color:var(--ink)}
.ln[aria-pressed=true] .cb{border-color:var(--th);background:var(--th) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='%23fff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/16px no-repeat}
.ln[aria-pressed=true] .rd{border-color:var(--th);background:radial-gradient(circle,var(--th) 0 5px,#fff 5.5px)}
.ths .ln{background:#fff;border-color:var(--line)}
.ths .ln[aria-pressed=true]{background:var(--b);border-color:color-mix(in srgb,var(--c) 45%,#fff)}
.ih{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin:18px 2px 6px!important;font-weight:400}
.ih b{font-size:15px;font-weight:700;color:var(--ink)}
.ih .nb{font-weight:600;color:var(--th)}
.panin .grp{flex-wrap:nowrap;align-items:flex-end;width:100%;min-height:44px;margin-top:10px;padding:4px 2px 4px 12px;border-bottom:1px solid var(--line);gap:8px}
.panin .grp b{flex:0 1 auto;min-width:0;font-size:14px;font-weight:700;color:var(--dim);letter-spacing:.02em}
.panin .grp small{flex:none;white-space:nowrap;margin-right:auto}
.panin .grp span{flex:none;white-space:nowrap}
.panin .lab.sub{margin:10px 0 0;padding:14px 2px 6px 12px;border-bottom:1px solid var(--line);font-weight:700;letter-spacing:.02em}
.grp+.cols,.lab.sub+.cols{margin-top:4px}
.secw{grid-column:1/-1;margin:2px 0 8px 22px;padding-left:12px;border-left:2px solid color-mix(in srgb,var(--thbg) 55%,#9db8d6)}
.secb{min-height:44px;background:none;border-color:transparent;padding-left:8px}
.secb .lab{font-weight:400}
.panfoot{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:16px -14px 0;padding:10px 14px;border-top:1px solid var(--line);border-radius:0 0 16px 16px;background:var(--soft);color:var(--dim);font-size:15px}
#pandone{background:var(--blue);border-color:var(--blue);color:#fff}
#pandone:disabled{background:#c3ccd6;border-color:#c3ccd6;cursor:default}
/* ligne du compteur */
.meta{flex-wrap:wrap;justify-content:flex-start;margin:10px 0 8px;min-height:44px;gap:6px 14px}
#state{margin:0}
#count{white-space:nowrap;font-variant-numeric:tabular-nums}
#app .outils{margin-left:auto}
#points{display:flex;align-items:center;gap:9px;min-height:44px;padding:6px 4px 6px 10px;border:0;background:none;color:var(--dim);font-weight:600;font-size:15px}
#points::before{content:"";flex:none;width:36px;height:22px;border-radius:11px;background:radial-gradient(circle at 11px 50%,#fff 0 8px,transparent 8.5px) #c0cad6;transition:background-color .15s}
#points[aria-pressed=true]{background:none;color:#1d3f63}
#points[aria-pressed=true]::before{background:radial-gradient(circle at 25px 50%,#fff 0 8px,transparent 8.5px) var(--blue)}
/* carte */
.card{box-shadow:0 1px 2px rgba(30,50,80,.04),0 8px 24px rgba(30,50,80,.07)}
#one{min-height:clamp(330px,calc(100dvh - 430px),520px)}
#one .q{font-size:clamp(22px,3.3vw,28px)}
#one.back .q{font-size:clamp(18px,2.4vw,20px)}
#one>.hint{text-align:center}
#prev,#next{min-width:160px;text-align:center;background:#fff}
#bulk{display:flex;justify-content:center}
#bulk .pill{min-height:44px;margin-top:2px;padding:6px 14px;border-color:transparent;background:none;color:var(--dim);font-weight:400;font-size:15px;text-align:center;text-decoration:underline;text-underline-offset:3px}
#bulk .pill small{font-size:15px;margin-left:2px}
#bulk .pill[aria-pressed=true]{background:#fde3dc;border-color:#e9b3a5;color:#8c3420;font-weight:600;text-decoration:none}
/* Manette et Cartes signalées : de simples lignes */
#app details.mnt{margin:0;padding:0 4px;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none}
#app details.mnt:not([hidden])~details.mnt{margin-top:0}
#app .main+details.mnt,#app .main+details.mnt[hidden]+details.mnt{margin-top:26px}
#app .mnt summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;list-style:none;font-weight:600;font-size:16px;color:var(--dim)}
#app .mnt summary::-webkit-details-marker{display:none}
#app .mnt summary::after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 6px 0 0}
#app .mnt[open] summary::after{transform:rotate(-135deg);margin-top:5px}
#app .mnt[open]{padding-bottom:10px}
/* iPad paysage : le panneau à gauche, la carte reste visible à droite */
@media(min-width:1000px){
.wrap.duo{max-width:1120px;display:grid;grid-template-columns:minmax(0,430px) minmax(0,1fr);column-gap:22px;align-items:start}
.duo>.top,.duo>.sel{grid-column:1/-1}
.duo>.pan{grid-column:1;grid-row:3/span 3;margin-top:10px}
.duo>.main{grid-column:2;position:sticky;top:8px}
.duo>.mnt{grid-column:2}
.duo .cols{--w:340px}.duo .cols.ths{--w:180px}
}
@media(max-width:600px){
.top h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.top{margin-bottom:8px}.top .bar{flex:1;gap:8px}#srchtop{display:none}
#modes .pill{flex:1 1 0;padding:8px 10px;font-size:15px;white-space:nowrap}
.sel{display:grid;grid-template-columns:1fr auto;min-height:0}
.sel .seg{justify-self:start}.selb{grid-column:2;grid-row:1}
.selt{grid-column:1/-1;font-size:16px;padding:10px 6px 12px}
.seg .pill{padding:5px 8px;font-size:15px}#points{font-size:14px;gap:6px;padding:6px 0 6px 2px}#points::before{width:32px;height:20px;border-radius:10px;background:radial-gradient(circle at 10px 50%,#fff 0 7px,transparent 7.5px) #c0cad6}#points[aria-pressed=true]::before{background:radial-gradient(circle at 22px 50%,#fff 0 7px,transparent 7.5px) var(--blue)}
.selb{min-height:42px;padding:6px 13px;font-size:15px}
.meta{margin:8px 0 6px;gap:4px 8px}
.panin{padding:12px 10px 0}.panfoot{margin:14px -10px 0;padding:10px}
.cols.ths{--w:300px}
.secw{margin-left:10px}
#stage .row:has(#prev){flex-wrap:nowrap}#prev,#next{flex:1 1 0;min-width:0}
#one{min-height:clamp(300px,calc(100dvh - 380px),600px)}
}
@media(max-height:480px) and (orientation:landscape){
.top h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.top{margin-bottom:6px}.meta{margin:4px 0}
#one{min-height:clamp(140px,calc(100dvh - 250px),600px)}
.panfoot{position:static}
}
'''
rep('</style>', CSS + '</style>')

# ---------- structure de la page ----------
rep('''  <h1>Flashcards EDN</h1>
  <div class="bar" id="modes">
    <button class="pill" data-v="one" aria-pressed="true">Flashcards</button>
    <button class="pill" id="openfs">⛶ Plein écran</button>
  </div>
  <input type="search" id="search" placeholder="Chercher dans les cartes…" aria-label="Chercher dans les cartes" autocomplete="off">
  <div id="filters"></div>
  <div class="bar" id="state" style="margin-top:14px"></div>
  <div class="meta"><span id="count" aria-live="polite"></span></div>
  <div id="stage"></div>
  <p class="warn" id="warn" role="status" hidden></p>
''', '''  <header class="top">
    <h1>Flashcards EDN</h1>
    <div id="srchtop"><input type="search" id="search" placeholder="Chercher dans les cartes…" aria-label="Chercher dans les cartes" autocomplete="off"></div>
    <div class="bar" id="modes">
      <button class="pill" data-v="one" aria-pressed="true" hidden>Flashcards</button>
      <button class="pill" id="openfs"><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Plein écran</button>
    </div>
  </header>
  <div class="sel" id="sel">
    <div class="seg" id="modesw" role="group" aria-label="Type de cartes"></div>
    <span class="selt" id="selt"></span>
    <button class="selb" id="chg" aria-expanded="false" aria-controls="pan">Changer</button>
  </div>
  <div class="pan" id="pan" data-open="0"><div class="panin">
    <div id="srchpan"></div>
    <p class="lab" id="qnote" hidden>La recherche porte sur toutes les matières. Effacer la recherche pour choisir une matière ou un item.</p>
    <div id="filters"></div>
    <div class="panfoot"><span id="pann"></span><button class="pill" id="pandone">Voir les cartes</button></div>
  </div></div>
  <div class="main" id="main">
    <div class="meta"><div class="bar" id="state"></div><span id="count" aria-live="polite"></span></div>
    <div id="stage"></div>
    <div id="bulk"></div>
    <p class="warn" id="warn" role="status" hidden></p>
  </div>
''')

# ---------- filtres : mêmes boutons (data-k / data-x), présentés en lignes dans le panneau ----------
FILTERS = r'''let thOpen=false,secOpen=false;const WIDE=matchMedia("(min-width:1000px)"),PHONE=matchMedia("(max-width:600px)");
const ln=(k,v,o)=>'<button class="ln'+(o.cb?" chk":"")+'" data-k="'+k+'" data-x="'+esc(v)+'" aria-pressed="'+!!o.on+'"'+(o.st?' style="'+o.st+'"':"")+">"+(o.cb?'<span class="cb"></span>':o.rd?'<span class="rd"></span>':o.dot?'<span class="dot"></span>':"")+(o.num?"<i>"+esc(o.num)+"</i>":"")+"<span>"+esc(o.t)+"</span>"+(o.n!=null?"<small>"+o.n+"</small>":"")+"</button>";
const pli=(id,cl,lab,val,o,lk)=>'<button class="'+cl+'" data-fold="'+id+'" aria-expanded="'+o+'" aria-controls="'+id+'"><span class="lab">'+lab+"</span><b>"+esc(val)+'</b><span class="lk">'+(o?"Fermer":lk)+"</span></button>";
function filters(){const el=$("filters"),q=!!$("search").value.trim();el.hidden=q;$("qnote").hidden=!q;
  const NMn=ALL.filter(c=>c.it.nm).length;$("modesw").innerHTML=pill("mode","fiches","Fiches",null,mode==="fiches","plain")+pill("mode","notions","Mes notions",NMn,mode==="notions","plain");
  if(mode==="notions"&&!thOf("notions").length){el.innerHTML='<div class="lab" style="padding:4px 2px 0">Pas encore de cartes « Mes notions » : elles sont ajoutées le mercredi et le dimanche soir, à partir de « Ce qui te manquait » dans Questions EDN.</div>';seal();return}
  const NO=mode==="notions",T=D.themes.find(t=>t.id===f.th);
  let h=pli("thf","thb","Matière",T?T.name:"",thOpen,"Autre matière")+'<div class="fold" id="thf" data-open="'+(thOpen?1:0)+'"><div class="cols ths">'+thOf(mode).map(t=>ln("th",t.id,{dot:1,st:"--c:"+t.c+";--b:"+t.bg,t:t.name,n:ALL.filter(c=>c.it.theme===t.id&&!c.it.e).length,on:f.th===t.id})).join("")+"</div></div>";
  const all=D.items.filter(x=>x.theme===f.th),its=all.filter(x=>!x.e),es=all.find(x=>x.e),on=!!es&&f.its.includes(es.n),cur=f.its.length===1?all.find(x=>x.n===f.its[0]):null,has=x=>f.its.includes(x.n),sum=a=>a.reduce((n,x)=>n+x.cards.length,0);
  const nb=on?0:f.its.length,subs=[...new Set(its.map(x=>x.sub))];
  /* « Partie de la fiche » : repliée, juste sous l’item choisi */
  const part=()=>{const cs=cur.cards,tout=NO?"Tout le sujet":on?"Tout l’Essentiel":"Tout l’item";
    return'<div class="secw">'+pli("secf","secb",NO?"Aspect":on?"Partie de l’Essentiel":"Partie de la fiche",f.sec||tout,secOpen,"Choisir")+'<div class="fold" id="secf" data-open="'+(secOpen?1:0)+'"><div class="cols">'+ln("sec","",{rd:1,t:tout,on:!f.sec})+[...new Set(cs.map(c=>c.sec))].map(s=>ln("sec",s,{rd:1,t:s,n:cs.filter(c=>c.sec===s).length,on:f.sec===s})).join("")+"</div></div></div>"};
  const one=x=>ln("it",x.n,{cb:1,num:x.nm?"":x.n,t:x.name,n:x.cards.length,on:has(x)})+(cur===x?part():"");
  h+='<div class="lab ih"><b>'+(NO?"Sujets":"Items")+"</b>"+(nb>1?'<span class="nb">'+nb+" sélectionnés</span>":"<span>cocher la case pour en réunir plusieurs</span>")+'</div><div class="cols">'+ln("it","",{rd:1,t:NO?"Tous les sujets":"Tous les items",n:sum(its),on:!f.its.length})+(es?ln("it",es.n,{rd:1,t:"Essentiel : liens entre les items, formules",n:es.cards.length,on:on})+(cur===es?part():""):"")+"</div>";
  subs.forEach(s=>{const g=its.filter(x=>x.sub===s),full=g.every(has);
    h+=(g.length>1&&subs.length>1?'<button class="grp" data-k="sub" data-x="'+esc(s)+'" aria-pressed="'+full+'"><b>'+esc(s)+"</b> <small>"+sum(g)+"</small><span>"+(full?"Tout retirer":"Tout sélectionner")+"</span></button>":'<div class="lab sub">'+esc(s)+"</div>")+'<div class="cols">'+g.map(one).join("")+"</div>"});
  el.innerHTML=h;seal()}
/* ligne de résumé : ce qui est révisé en ce moment */
function resume(){const q=$("search").value.trim(),T=D.themes.find(t=>t.id===f.th),NO=mode==="notions";
  let a=scope();a=f.st==="rev"?a.filter(c=>marks[c.id]==="rev"):f.st==="pause"?a.filter(c=>marks[c.id]==="pause"):a.filter(c=>marks[c.id]!=="pause");
  const p=[];
  if(q||!T)[$("sel"),$("pan")].forEach(b=>{b.style.removeProperty("--th");b.style.removeProperty("--thbg")});
  if(q)p.push("<b>Recherche</b>","«&nbsp;"+esc(q)+"&nbsp;»");
  else if(!T)p.push("Pas encore de cartes");
  else{[$("sel"),$("pan")].forEach(b=>{b.style.setProperty("--th",T.c);b.style.setProperty("--thbg",T.bg)});
    const its=f.its.map(n=>D.items.find(x=>x.n===n)).filter(Boolean),x=its[0];
    p.push('<span class="dot"></span><b>'+esc(T.name)+"</b>");
    p.push(!its.length?(NO?"Tous les sujets":"Tous les items"):its.length>1?(NO?its.length+" sujets":its.length<5?"Items "+its.map(y=>esc(y.n)).join(", "):its.length+" items"):x.e?"Essentiel":esc((x.nm?"":x.n+" ")+x.name.split(" : ")[0]));
    if(f.sec)p.push(esc(f.sec))}
  $("selt").innerHTML=p.join('<span class="sp">·</span>');$("pann").textContent=a.length+(a.length>1?" cartes":" carte");$("pandone").disabled=!a.length;chip()}
function chip(){const o=$("pan").dataset.open==="1",q=!o&&!!$("search").value.trim(),b=$("chg");b.textContent=o?"Fermer":q?"Effacer":"Changer";b.classList.toggle("eff",q);b.setAttribute("aria-expanded",o)}
/* ce qui est replié ne prend pas le focus du clavier */
function seal(){const p=$("pan"),o=p.dataset.open==="1";p.setAttribute("aria-hidden",!o);
  p.querySelectorAll("button,input").forEach(e=>{if(o&&!e.closest('.fold[data-open="0"]'))e.removeAttribute("tabindex");else e.tabIndex=-1})}
function panel(o){const p=$("pan");if(!o){thOpen=secOpen=false;p.querySelectorAll(".fold").forEach(e=>fold(e.id,false))}p.scrollTop=0;p.dataset.open=o?1:0;$("app").classList.toggle("duo",!!o);chip();seal()}
function fold(id,o){if(id==="thf")thOpen=!!o;else secOpen=!!o;const e=$(id),b=document.querySelector('[data-fold="'+id+'"]');if(!e||!b)return;e.scrollTop=0;e.dataset.open=o?1:0;b.setAttribute("aria-expanded",!!o);b.querySelector(".lk").textContent=o?"Fermer":id==="thf"?"Autre matière":"Choisir";seal()}
/* une partie repliée s’ouvre si le navigateur y amène (recherche dans la page, focus posé par un outil) */
function reveal(e){const t=e.target;if(!t||!t.closest)return;
  if($("pan").dataset.open!=="1")panel(true);
  const fo=e.type==="scroll"?(t.classList&&t.classList.contains("fold")?t:null):t.closest(".fold");
  if(fo&&fo.dataset.open!=="1")fold(fo.id,true)}
$("pan").addEventListener("scroll",reveal,true);$("pan").addEventListener("focusin",reveal);
$("chg").addEventListener("click",()=>{const o=$("pan").dataset.open==="1",z=$("search");
  if(!o&&z.value.trim()){z.value="";filters();state();build();return}
  panel(!o);if(o)scrollTo(0,0)});
$("selt").addEventListener("click",()=>{const z=$("search");if($("pan").dataset.open!=="1"&&z.value.trim()){if(PHONE.matches){panel(true);z.focus()}else z.focus();return}$("chg").click()});
$("pandone").addEventListener("click",()=>{panel(false);scrollTo(0,0);$("chg").focus({preventScroll:true})});
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-fold]");if(b)fold(b.dataset.fold,b.getAttribute("aria-expanded")!=="true")});
/* la recherche : dans l’en-tête sur iPad, en haut du panneau sur téléphone */
const seat=()=>{(PHONE.matches?$("srchpan"):$("srchtop")).append($("search"));seal()};
PHONE.addEventListener?PHONE.addEventListener("change",seat):PHONE.addListener(seat);seat();
'''
bloc('function filters(){', 'function state(){', FILTERS)

# état : filtre segmenté sur la ligne du compteur ; pause groupée à part, sous la carte
rep('''$("state").innerHTML=pill("st","","Toutes les cartes"''', '''$("state").innerHTML='<div class="seg">'+pill("st","","Toutes"''')
rep(''':"")+bulkBtn(sc)}''', ''':"")+"</div>";$("bulk").innerHTML=bulkBtn(sc)}''')
rep('''(on?"⏸ Mettre en pause "+bulkWhat():"▶ Réactiver "+bulkWhat())''', '''(on?"Mettre en pause "+bulkWhat():"Réactiver "+bulkWhat())''')
# le résumé suit chaque affichage
rep('''function draw(){
  document.querySelectorAll("#modes [data-v]")''', '''function draw(){resume();
  document.querySelectorAll("#modes [data-v]")''')
# choix : un item seul (ou une partie) referme le panneau ; la case à cocher sert à en réunir plusieurs
rep('''const b=e.target.closest("[data-k]");if(!b)return;const k=b.dataset.k,v=b.dataset.x;''',
    '''const b=e.target.closest("[data-k]");if(!b)return;const k=b.dataset.k,v=b.dataset.x,was=f.its.length,box=b.classList.contains("chk")&&e.clientX-b.getBoundingClientRect().left<48;''')
rep('''else f.its=g.every(n=>old.includes(n))?old.filter(n=>!g.includes(n)):[...new Set([...old,...g])];
    f.sec=""}''', '''else f.its=g.every(n=>old.includes(n))?old.filter(n=>!g.includes(n)):[...new Set([...old,...g])];
    f.sec="";secOpen=false}''')
rep('''else{f[k]=v;if(k==="th"){f.its=[];f.sec=""}}''', '''else{f[k]=v;if(k==="th"){f.its=[];f.sec="";thOpen=secOpen=false}if(k==="sec")secOpen=false}''')
rep('''const n=document.querySelector('[data-k="'+k+'"][data-x="'+CSS.escape(v)+'"]');if(n)n.focus({preventScroll:true})}
$("filters")''', '''if(!WIDE.matches&&$("pan").dataset.open==="1"&&!box&&(k==="sec"||(k==="it"&&(!v||(!was&&f.its.length===1))))){panel(false);scrollTo(0,0);$("chg").focus({preventScroll:true});return}
  const n=k==="th"?document.querySelector('[data-fold="thf"]'):document.querySelector('[data-k="'+k+'"][data-x="'+CSS.escape(v)+'"]');if(n)n.focus({preventScroll:true})}
$("modesw").addEventListener("click",pick);$("bulk").addEventListener("click",pick);
$("filters")''')

open(out, 'w', encoding='utf-8').write(s)
