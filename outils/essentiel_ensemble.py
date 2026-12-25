"""Permet de réviser l'Essentiel avec les items, Essentiel d'abord. usage : essentiel_ensemble.py <entrée> <sortie>"""
import sys
s=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b):
    global s; assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
rep('return ALL.filter(c=>c.it.theme===f.th&&(f.its.length?f.its.includes(c.it.n):!c.it.e)&&(!f.sec||c.sec===f.sec))}',
    'const r=ALL.filter(c=>c.it.theme===f.th&&(f.its.length?f.its.includes(c.it.n):!c.it.e)&&(!f.sec||c.sec===f.sec));\n  /* Essentiel choisi avec des items : il passe en premier */\n  return f.its.length>1&&r.some(c=>c.it.e)?r.filter(c=>c.it.e).concat(r.filter(c=>!c.it.e)):r}')
rep('const nb=on?0:f.its.length,subs=','const nb=f.its.filter(n=>!es||n!==es.n).length,subs=')
rep('(es?ln("it",es.n,{rd:1,t:"Essentiel : liens entre les items, formules",n:es.cards.length,on:on})+(cur===es?part():""):"")',
    '(es?ln("it",es.n,{cb:1,t:"Essentiel : liens entre les items, formules",n:es.cards.length,on:on})+(cur===es?part():"")+ln("it","*",{rd:1,t:"Essentiel, puis tous les items",n:sum(all),on:f.its.length===all.length}):"")')
rep('if(k==="it"||k==="sub"){ /* sélection multiple ; l’Essentiel se révise seul */','if(k==="it"||k==="sub"){ /* sélection multiple ; l’Essentiel peut se réviser seul ou avec des items */')
rep('es=all.find(x=>x.e),old=f.its.filter(n=>!es||n!==es.n);\n    const g=k==="sub"?all.filter(x=>x.sub===v&&!x.e).map(x=>x.n):v?[v]:[];\n    if(!g.length)f.its=[];else if(es&&v===es.n)f.its=f.its.includes(v)?[]:[v];\n    else f.its=',
    'es=all.find(x=>x.e),old=f.its.filter(n=>all.some(x=>x.n===n));\n    const g=k==="sub"?all.filter(x=>x.sub===v&&!x.e).map(x=>x.n):v==="*"?all.map(x=>x.n):v?[v]:[];\n    if(!g.length)f.its=[];else if(v==="*")f.its=old.length===g.length?[]:g;\n    else f.its=')
rep('(k==="it"&&(!v||(!was&&f.its.length===1))))','(k==="it"&&(!v||v==="*"||(!was&&f.its.length===1))))')
rep('const its=f.its.map(n=>D.items.find(x=>x.n===n)).filter(Boolean),x=its[0];','const its=f.its.map(n=>D.items.find(x=>x.n===n)).filter(Boolean),x=its[0],E=its.find(y=>y.e),R=its.filter(y=>!y.e),nI=D.items.filter(y=>y.theme===f.th&&!y.e).length;')
rep('its.length>1?(NO?its.length+" sujets":its.length<5?"Items "+its.map(y=>esc(y.n)).join(", "):its.length+" items")',
    'its.length>1?(E?"Essentiel + ":"")+(NO?R.length+" sujets":E&&R.length===nI?"tous les items":R.length===1?"item "+esc(R[0].n):R.length<5?"Items "+R.map(y=>esc(y.n)).join(", "):R.length+" items")')
open(sys.argv[2],'w',encoding='utf-8').write(s)
