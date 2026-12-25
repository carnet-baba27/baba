"""Banque d'images « Iconographie EDN » : range chaque image UNE seule fois (empreinte des pixels), en paquets.
usage : banque.py <dossier banque> <id collège> <nom> <source> <index.json> <motif du nom de fichier, ex. 'dir/Screenshot {n:03d}.png'>
index.json = liste de lignes {n, ...champs libres...}. Relancer avec le même lot ne change rien."""
import sys,os,json,hashlib,io,base64,glob
from PIL import Image
B,cid,nom,source,idx,motif=sys.argv[1:7]; MAXP=6_500_000
os.makedirs(B+'/paquets',exist_ok=True); os.makedirs(B+'/'+cid,exist_ok=True)
man=json.load(open(B+'/manifest.json')) if os.path.exists(B+'/manifest.json') else {}   # empreinte -> paquet
packs={}
def pack(name):
    if name not in packs:
        p=B+'/paquets/'+name+'.json'; packs[name]=json.load(open(p)) if os.path.exists(p) else {}
    return packs[name]
def taille(name): return sum(len(v) for v in pack(name).values())
noms=sorted(os.path.basename(p)[:-5] for p in glob.glob(B+'/paquets/p*.json')); courant=noms[-1] if noms else 'p01'
def ahash(im):
    g=im.convert('L').resize((8,8)); px=list(g.getdata()); m=sum(px)/64; return ''.join('1' if v>m else '0' for v in px)
rows=json.load(open(idx)); neuf=0; dbl=0; vus={}; proches=[]
for r in rows:
    f=motif.format(n=r['n']); im=Image.open(f); im.load()
    rgb=im.convert('RGB'); h=hashlib.sha256(rgb.tobytes()+str(rgb.size).encode()).hexdigest()[:16]
    a=ahash(rgb)
    if a in vus and vus[a][1]!=h: proches.append((vus[a][0],r['n']))
    vus.setdefault(a,(r['n'],h))
    if h in man: dbl+=1
    else:
        j=io.BytesIO(); rgb.save(j,'JPEG',quality=92,optimize=True); data=j.getvalue(); mime='jpeg'
        if len(rgb.getcolors(4096) or [])>0:      # peu de couleurs : schéma, le PNG est plus net
            q=io.BytesIO(); rgb.save(q,'PNG',optimize=True)
            if len(q.getvalue())<len(data)*1.5: data=q.getvalue(); mime='png'
        uri='data:image/'+mime+';base64,'+base64.b64encode(data).decode()
        if taille(courant)+len(uri)>MAXP and pack(courant): courant='p%02d'%(int(courant[1:])+1)
        pack(courant)[h]=uri; man[h]=courant; neuf+=1
    r['img']=h; r['paquet']=man[h]; r['l']=rgb.size[0]; r['h']=rgb.size[1]
for n,p in packs.items(): open(B+'/paquets/'+n+'.json','w').write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v) for k,v in p.items())+'\n}\n')
json.dump(man,open(B+'/manifest.json','w'),indent=0)
open(B+'/'+cid+'/index.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False) for r in rows)+'\n]\n')
C=json.load(open(B+'/colleges.json')) if os.path.exists(B+'/colleges.json') else []
C=[c for c in C if c['id']!=cid]+[{'id':cid,'nom':nom,'source':source,'n':len(rows)}]; json.dump(C,open(B+'/colleges.json','w'),ensure_ascii=False,indent=1)
print(f"{cid} : {len(rows)} lignes, {neuf} images nouvelles, {dbl} déjà rangées (doublons), {len(proches)} paires très ressemblantes : {proches[:12]}")
