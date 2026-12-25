"""Réglage « Antibiothérapie : Avec / Seule » dans le panneau « Changer » de la page de l'artefact Sensei.
usage : antibio.py <entrée> <sortie>   (après iconographie.py)
Les situations restent dans leurs items, en mode Fiches. « Seule » ne garde que les cartes dont la partie commence par
« Antibiothérapie » (et « Effets indésirables des antibiotiques »), dans la matière ou les items choisis.
Le réglage n'apparaît que dans les matières qui ont de telles cartes. Affiche aussi le paquet « Repères » sans numéro d'item.
Idempotent (marqueur /*ATB*/). La ligne des cartes (<script id="data">) n'est jamais modifiée."""
import sys, re
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
m = re.search(r'<script[^>]*id="data"[^>]*>.*?</script>', s, re.S)
assert m, 'page inattendue : pas de <script id="data">'
data = m.group(0); JETON = '<!--@@DATA@@-->'; assert JETON not in s
if '/*ATB*/' in s[:m.start()] + s[m.end():]:
    open(out, 'w', encoding='utf-8').write(s); print('réglage antibiothérapie : déjà en place'); sys.exit(0)
s = s[:m.start()] + JETON + s[m.end():]
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

rep('const IMG=ALL.some(c=>c.img&&!c.it.nm),okI=c=>!IMG||(', '''/*ATB*/ /* situations d’antibiothérapie : réglage Avec / Seule, sans effet dans une matière qui n’en a pas, ni sur la recherche */
const isAtb=c=>!c.it.nm&&(c.sec.startsWith("Antibiothérapie")||c.sec==="Effets indésirables des antibiotiques"),ATBT=new Set(ALL.filter(isAtb).map(c=>c.it.theme));
const abOn=()=>mode==="fiches"&&f.ab==="seule"&&ATBT.has(f.th)&&!$("search").value.trim(),okA=c=>mode!=="fiches"||f.ab!=="seule"||!ATBT.has(c.it.theme)||!!$("search").value.trim()||isAtb(c);
const IMG=ALL.some(c=>c.img&&!c.it.nm),okI=c=>okA(c)&&(!IMG||(''')
rep('f.ic==="seules"?!!c.img:true),nC=', 'f.ic==="seules"?!!c.img:true)),nC=')
rep('sens:"it"},view', 'sens:"it",ab:""},view')
rep('if(IMG){if(s.ic==="sans"', 'if(s.ab==="seule")f.ab="seule";if(IMG){if(s.ic==="sans"')
rep('ic:f.ic,sens:f.sens})', 'ic:f.ic,sens:f.sens,ab:f.ab})')
# panneau
rep('function icoP(){const el=$("icono"),o=IMG&&mode==="fiches";el.hidden=!o;if(!o){el.innerHTML="";return}\n  el.innerHTML=',
    'function icoP(){const el=$("icono"),fi=mode==="fiches",o=IMG&&fi,ab=fi&&ATBT.has(f.th)&&!$("search").value.trim();el.hidden=!o&&!ab;\n'
    '  const hA=ab?\'<div class="ig"><span class="lab">Antibiothérapie</span><div class="seg" role="group" aria-label="Antibiothérapie">\'+pill("ab","","Avec",null,!f.ab,"plain")+pill("ab","seule","Seule",null,f.ab==="seule","plain")+"</div></div>":"";\n'
    '  if(!o||abOn()){el.innerHTML=hA;return}\n  el.innerHTML=hA+')
# choix : « Seule » et « Images seules » s'excluent ; la partie choisie est abandonnée
rep('else{f[k]=v;if(k==="ic"&&', 'else{f[k]=v;if(k==="ab"){if(v&&f.ic==="seules")f.ic="";f.sec="";secOpen=false}if(k==="ic"&&')
# résumé
rep('if(IMG&&mode==="fiches"&&(', 'if(abOn())p.push("Antibiothérapie seule");\n  else if(IMG&&mode==="fiches"&&(')
# le paquet « Repères » est un item sans numéro : son identifiant n'est pas affiché
rep('num:x.nm?"":x.n,t:x.name', 'num:x.nm||x.n==="E-reperes"?"":x.n,t:x.name')
rep('(c.it.e?"":"Item "', '(c.it.e||c.it.n==="E-reperes"?"":"Item "')
rep(':x.e?"Essentiel":esc((x.nm?"":x.n+" ")', ':x.e?"Essentiel":esc((x.nm||x.n==="E-reperes"?"":x.n+" ")')
s = s.replace(JETON, data); assert data in s
open(out, 'w', encoding='utf-8').write(s); print('réglage antibiothérapie : ajouté')
