"""Liaison mensuelle : figures citées dans « 📷 À regarder » des fiches -> images de la banque « Iconographie EDN » -> cartes de Sensei.
usage :
  liaison_images.py bilan <page Sensei> <dossier des fiches (item-*.html)> <dossier banque> <dossier de sortie>
      écrit <sortie>/bilan.txt (à lire), <sortie>/description.json (à relire, puis à donner à ajout_images.py)
      et <sortie>/images/ (les images à ajouter, si leurs paquets p*.json sont dans <banque>/paquets ; sinon la liste des paquets à télécharger)
  liaison_images.py fini <page Sensei finale> <dossier des fiches> <dossier banque> [version fiches] [version banque]
      note ce qui est lié dans liaison_images.json (dans ce dossier) : une carte que l'utilisatrice fait retirer ensuite ne revient pas
Dans liaison_images.json, "ecartees" : {"<item>|<collège>|<figure>": "raison"} pour une figure à ne jamais ajouter (sans texte de cours).
"par_item": true dans colleges_images.json = livre dont les figures repartent à 1 à chaque chapitre (« fig. 4 » et non « 21.4 ») :
la figure est cherchée par son numéro (champ "num" de l'index) parmi les images des items de la fiche ; plusieurs candidates = à choisir à l'œil.
Un collège de la banque est reconnu par ses noms dans colleges_images.json : y ajouter chaque nouveau collège.
Ne modifie jamais ni la page, ni les fiches, ni la banque, et ne retire jamais une carte."""
import sys,re,json,os,glob,html,base64
ICI=os.path.dirname(os.path.abspath(__file__)); ETAT=ICI+'/liaison_images.json'
lire=lambda p:json.load(open(p,encoding='utf-8'))
def donnees(p):
    m=re.findall(r'<script[^>]*id="data"[^>]*>(.*?)</script>',open(p,encoding='utf-8').read(),re.S); assert len(m)==1,'données introuvables'; return json.loads(m[0])
nu=lambda f:re.sub(r'\s*[A-H](\s*[–-]\s*[A-H])?$','',f)          # 8.5 A -> 8.5
def segments(p):
    """une description par figure ou groupe de figures, dans l'ordre de la fiche"""
    s=re.sub(r'data:[^"\')]+','',open(p,encoding='utf-8').read()); s=re.sub(r'<!--.*?-->|<(style|script)\b.*?</\1>','',s,flags=re.S)
    for x in re.split(r'</(?:p|li|div|tr|h\d|td)>|<br\s*/?>',s):
        x=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',x))).strip()
        if '📷' in x and re.search('à regarder',x,re.I):
            for y in x[x.index('📷'):].split(' · '): yield re.sub(r'^📷\s*À regarder\s*:?\s*','',y,flags=re.I).strip()
NUM=r'\d{1,2}\.\d{1,2}'
def citations(y,noms,par_item=()):
    """[(collège, figure)] et noms de collèges cités sans numéro"""
    al=[(n,c) for c,ns in noms.items() for n in ns]; al.sort(key=lambda a:-len(a[0]))
    R=re.compile('(?P<col>(?<![\\w])(?:'+'|'.join(re.escape(n) for n,_ in al)+')(?![\\w]))'
      r'|(?P<autre>[A-ZÉ][\w.’\'-]*(?:[ -][\w.’\'-]+){0,3}?\s*\(?(?:(?:[Ff]ig|tab|vid[ée]o|ZAP)\w*\.?|p\.|[PFT]-)\s*\d*)'
      r'|(?P<suite>;(?=\s*(?:[Ff]igs?\.?\s*)?\d))|(?P<fin>;)|(?P<rg>'+NUM+r'\s*(?:à|–|-)\s*'+NUM+')|(?P<n>'+NUM+r'(?:\s?[A-H](?![\w’\']))?)|(?P<v>(?:Vignette|QRM)\s+\d+(?:-\d+)?)'
      r'|(?P<pg>\bp\.\s*\d+(?:\s*[-–]\s*\d+)?)|(?P<ri>(?<![\w.,])\d{1,2}\s*(?:à|–|-)\s*\d{1,2}(?![\w.]))|(?P<i>(?<![\w.,])\d{1,2}[a-d]?(?![\w.]))')
    cur=None;out=[];vus=[]
    for m in R.finditer(y):
        k=m.lastgroup;t=m[0]
        if k=='col': cur=dict(al)[t];vus.append([cur,0])
        elif k in('autre','fin'): cur=None
        elif cur in par_item and k in('ri','i') and re.search(r'(?:[Ff]igs?\.?|,|;|\bet|\bà)\s*$',y[:m.start()]):
            vus[-1][1]=1
            if k=='i': out.append((cur,t))
            else: a,b=map(int,re.findall(r'\d+',t));out+=[(cur,str(j)) for j in range(a,b+1)]
        elif cur and k in('rg','n','v'):
            vus[-1][1]=1
            if k=='rg':
                a,b=re.findall(NUM,t);(c1,n1),(c2,n2)=[z.split('.') for z in(a,b)]
                out+=[(cur,f'{c1}.{j}') for j in range(int(n1),int(n2)+1)] if c1==c2 and int(n1)<=int(n2) else [(cur,a),(cur,b)]
            else: out.append((cur,re.sub(r'\s+',' ',re.sub(r'(\d)([A-H])$',r'\1 \2',t))))
    return out,[c for c,ok in vus if not ok]
def contexte(page,fiches,banque):
    cfg=lire(ICI+'/colleges_images.json');et=lire(ETAT) if os.path.exists(ETAT) else {'liees':[],'ecartees':{},'sans_figure':{}}
    cols=lire(banque+'/colleges.json');neufs=[c for c in cols if c['id'] not in cfg]
    idx={c['id']:lire(f"{banque}/{c['id']}/index.json") for c in cols}
    for R in idx.values():      # légende mal coupée : figure « 21 », légende « .3 Mycosis… » -> 21.3
        for r in R:
            m=re.match(r'\.(\d+)\s+(.*)',r.get('legende',''))
            if m and re.fullmatch(r'\d+',r.get('figure','')): r['figure']+='.'+m[1];r['legende']=m[2]
            r.setdefault('figure','')
            if r.get('num') and r.get('items'): r['figure']=r['num']+(f" ({r['chapitre']})" if r.get('chapitre') else '')
    noms={c:v['noms'] for c,v in cfg.items() if v.get('noms') and c in idx}
    pi={c for c,v in cfg.items() if v.get('par_item')}
    D=donnees(page);par={i['n']:i for i in D['items']};F=sorted(glob.glob(fiches+'/item-*.html'));assert F,'aucune fiche'
    C=[]
    for f in F:
        ns=re.findall(r'\d+',os.path.basename(f))
        for y in segments(f):
            cit,sans=citations(y,noms,pi);vu=set()
            for c,fig in cit:
                if (c,fig) in vu: continue
                vu.add((c,fig));B=[r for r in idx[c] if (set(ns)&set(r['items']) and re.fullmatch(re.escape(fig)+'[a-d]?',r.get('num',''))) ] if c in pi else [r for r in idx[c] if r['figure']==fig or nu(r['figure'])==fig]
                C.append({'items':ns,'col':c,'fig':fig,'texte':y,'banque':B})
            C+=[{'items':ns,'col':c,'fig':None,'texte':y,'banque':[]} for c in sans]
    lies={(i['n'],re.sub(r'\s+',' ',c['src'])) for i in D['items'] for c in i['cards'] if c.get('img')}
    return cfg,et,cols,neufs,idx,par,F,C,lies
def etat_figure(cfg,lies,ns,col,fig):
    s=cfg[col]['src']+(' ' if fig.startswith(('Vignette','QRM')) else ' fig. ')
    return next((n for n in ns if (n,s+fig) in lies),None),s+fig
def bilan(page,fiches,banque,sortie):
    cfg,et,cols,neufs,idx,par,F,C,lies=contexte(page,fiches,banque);os.makedirs(sortie+'/images',exist_ok=True)
    ok=0;add={};abs_=[];sans=[];ret=[];eca=[];paquets={}
    for c in C:
        if not c['fig']: sans.append(c);continue
        if not c['banque']: abs_.append(c);continue
        for r in c['banque']:
            n,src=etat_figure(cfg,lies,c['items'],c['col'],r['figure']);cle=f"{'-'.join(c['items'])}|{c['col']}|{r['figure']}"
            if n: ok+=1
            elif cle in et['ecartees']: eca.append(cle)
            elif cle in et['liees']: ret.append(cle)
            elif cle not in add:
                txt=re.sub(r'\s*(→\s*)?\([^()]*(?:[Ff]ig|p\.|LISA|LiSA)[^()]*\)','',c['texte']);txt=re.sub(r'\s*→\s*(fiche LISA|[A-ZÉ][\w-]+(?: [\w-]+)* fig).*','',txt)
                t=' '.join(re.findall(r'★+|●+|\bECN\b',txt));txt=re.sub(r'\s*(★+|●+|\bECN\b)','',txt).strip(' .;:→')
                add[cle]={'item':c['items'][0],'items_possibles':c['items'],'image':f"images/{r['img']}",'src':src,'a':[txt,[1,r['legende']]],'t':t,'fiche':c['texte'],'legende':r['legende'],'a_relire':True,**({'plusieurs_candidates':len(c['banque'])} if c['col'] in {k for k,v in cfg.items() if v.get('par_item')} and len(c['banque'])>1 else {}),'nouvel_item':not any(n in par for n in c['items'])}
                paquets.setdefault(r['paquet'],[]).append(r['img'])
    manq=[]
    for p,L in sorted(paquets.items()):
        f=f'{banque}/paquets/{p}.json'
        if not os.path.exists(f): manq.append(p);continue
        P=lire(f)
        for h in L:
            tete,b=P[h].split(',',1);ext='.png' if 'png' in tete else '.jpg';open(f'{sortie}/images/{h}{ext}','wb').write(base64.b64decode(b))
            for d in add.values():
                if d['image']=='images/'+h: d['image']+=ext
    json.dump(list(add.values()),open(sortie+'/description.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    sf=[(c['id'],len(idx[c['id']]),et['sans_figure'].get(c['id'],0)) for c in cols if cfg.get(c['id'],{}).get('sans_figure')]
    cites={k.split('|')[0]+'|'+'|'.join(k.split('|')[1:]) for k in(f"{'-'.join(c['items'])}|{c['col']}|{r['figure']}" for c in C if c['fig'] for r in c['banque'])}
    # figures citées de collèges absents de la banque : ce qu'il serait utile d'envoyer
    dem={}
    for f in F:
        for y in segments(f):
            for a,g in re.findall(r"([A-ZÉ][\w.’'-]*(?:[ -][\w’'-]+){0,3})\s*\(?[Ff]igs?\.?\s*(\d+(?:\.\d+)?)",y):
                if not any(a==n or a.endswith(' '+n) for v in cfg.values() for n in v.get('noms',[])): dem.setdefault(a.strip(),set()).add((os.path.basename(f)[5:-5],g))
    L=[f"{len(F)} fiches lues ; {ok} figures citées déjà dans Sensei ; {len(add)} À AJOUTER"]
    L+=['  + '+k+('  (item absent de Sensei : à créer)' if d['nouvel_item'] else '')+' : '+d['fiche'][:150] for k,d in add.items()]
    if manq: L.append('PAQUETS À TÉLÉCHARGER dans <banque>/paquets puis relancer : '+', '.join(manq))
    if neufs: L.append('NOUVEAU COLLÈGE dans la banque, à déclarer dans colleges_images.json puis relancer : '+', '.join(f"{c['id']} ({c['nom']})" for c in neufs))
    for i,n,v in sf:
        if n!=v: L.append(f'NOUVELLES IMAGES SANS NUMÉRO DE FIGURE dans « {i} » : {v} -> {n} ; à rattacher par le diagnostic (n° {v+1} à {n})')
    if abs_: L.append('CITÉES MAIS ABSENTES DE LA BANQUE : '+' ; '.join(f"{'-'.join(c['items'])} {c['col']} {c['fig']}" for c in abs_))
    if sans: L.append('COLLÈGE CITÉ SANS NUMÉRO : '+' ; '.join(f"{'-'.join(c['items'])} {c['texte'][:80]}" for c in sans))
    if ret: L.append('RETIRÉES DE SENSEI DEPUIS (ne pas remettre) : '+', '.join(ret))
    if eca: L.append('ÉCARTÉES : '+', '.join(eca))
    perdues=[k for k in et['liees'] if k not in cites]
    if perdues: L.append('PLUS CITÉES DANS LA FICHE (carte gardée, à signaler) : '+', '.join(perdues))
    L.append('COLLÈGES CITÉS MAIS PAS ENCORE DANS LA BANQUE (figures) : '+', '.join(f'{a} {len(v)}' for a,v in sorted(dem.items(),key=lambda x:-len(x[1]))))
    open(sortie+'/bilan.txt','w',encoding='utf-8').write('\n'.join(L)+'\n');print('\n'.join(L))
def fini(page,fiches,banque,vf='',vb=''):
    cfg,et,cols,neufs,idx,par,F,C,lies=contexte(page,fiches,banque);L=set(et['liees']);n0=len(L)
    for c in C:
        for r in c['banque']:
            if etat_figure(cfg,lies,c['items'],c['col'],r['figure'])[0]: L.add(f"{'-'.join(c['items'])}|{c['col']}|{r['figure']}")
    et['liees']=sorted(L,key=lambda k:[int(z) if z.isdigit() else z for z in re.split(r'(\d+)',k)])
    et['sans_figure']={c['id']:len(idx[c['id']]) for c in cols if cfg.get(c['id'],{}).get('sans_figure')}
    if vf: et['version_fiches']=vf
    if vb: et['version_banque']=vb
    json.dump(et,open(ETAT,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print(f'état noté : {len(L)} figures liées ({len(L)-n0} de plus)')
if __name__=='__main__':
    if len(sys.argv)<5 or sys.argv[1] not in('bilan','fini'): sys.exit(__doc__)
    globals()[sys.argv[1]](*sys.argv[2:])
