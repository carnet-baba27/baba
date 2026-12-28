"""Remplace les cartes d'items dans la page de l'artefact. usage : fusion.py <entrée> <sortie> <item>=<fichier.json> ...
Nouvel item : <item>=<fichier.json>@<thème>|<sous-thème>|<nom>|<numéro de l'item après lequel le placer>
Garde l'id d'une carte reprise (champ garde), sinon id = item-md5(question)[:8]. Vérifie le format."""
import sys,json,re,hashlib
src,out,*paires=sys.argv[1:]
s=open(src,encoding='utf-8').read()
m=re.search(r'(<script[^>]*id="data"[^>]*>)(.*?)(</script>)',s,re.S); brut=m.group(2)
D=json.loads(brut)
enc=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
assert enc(D)==brut,'la page ne se réécrit pas à l identique : arrêt'
for p in paires:
    n,f=p.split('=',1); neuf=None
    if '@' in f:
        f,meta=f.split('@',1); th,sub,nom,apres=meta.split('|'); assert not any(i['n']==n for i in D['items']),(n,'existe déjà'); assert any(t['id']==th for t in D['themes']),th
        neuf={'n':n,'name':nom,'sub':sub,'theme':th,'cards':[]}; k=next(j for j,i in enumerate(D['items']) if i['n']==apres); D['items'].insert(k+1,neuf)
    it=next(i for i in D['items'] if i['n']==n); anc={c['id']:c for c in it['cards']}
    nv=json.load(open(f,encoding='utf-8')); res=[]; ids=set(); qs=set()
    for k,c in enumerate(nv):
        q=c['q'].strip(); assert q and q not in qs,(n,k,'question vide ou en double',q); qs.add(q)
        a=c['a']; assert a and all(isinstance(x,list) and len(x)==2 and x[0] in (0,1) and isinstance(x[1],str) and x[1].strip() for x in a),(n,k,'réponse mal formée')
        assert a[0][0]==0,(n,k,'commence par un sous-point')
        for ch in ('sec','src'): assert isinstance(c.get(ch),str) and c[ch].strip(),(n,k,ch)
        assert isinstance(c.get('t',''),str)
        g=c.get('garde') or ''
        if g: assert g in anc,(n,k,'garde inconnu',g)
        i=g or n+'-'+hashlib.md5(q.encode()).hexdigest()[:8]
        assert i not in ids,(n,k,'id en double',i); ids.add(i)
        res.append({'id':i,'q':q,'t':c.get('t','').strip(),'sec':c['sec'].strip(),'src':c['src'].strip(),'a':[[x[0],x[1].strip()] for x in a]})
    assert neuf or all(c.get('img') or c.get('src')=='BABA Infection' for c in it['cards']) or res[0]['id']==it['cards'][0]['id'],(n,'la carte plan doit rester en premier')
    assert res[0]['sec'].lower().startswith('plan'),(n,'première carte : le plan')
    print(f"item {n} : {len(it['cards'])} -> {len(res)} cartes, {sum(1 for c in res if c['id'] in anc)} gardées, {len(set(c['sec'] for c in res))} parties")
    # les situations d'antibiothérapie (source « BABA Infection ») puis les cartes-images (ajout_images.py) restent à la fin de l'item
    res+=[c for c in it['cards'] if (c.get('img') or c.get('src')=='BABA Infection') and c['id'] not in ids]
    it['cards']=res
tous=[c['id'] for i in D['items'] for c in i['cards']]+[c['id'] for i in (D.get('notions') or {}).get('items',[]) for c in i['cards']]
assert len(tous)==len(set(tous)),'id en double dans la page'
open(out,'w',encoding='utf-8').write(s[:m.start(2)]+enc(D)+s[m.end(2):])
