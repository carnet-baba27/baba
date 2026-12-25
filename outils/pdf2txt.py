"""PDF de fiche -> texte balisé. usage : pdf2txt.py <pdf> <sortie.txt>
Marque le vert (<c>…</c>), le gras (**…**), garde ★ et ●, et signale les pastilles de rang et surlignages par leur couleur de fond quand c'est simple."""
import sys,fitz,collections
doc=fitz.open(sys.argv[1]); out=[]; cols=collections.Counter()
def vert(c):
    r,g,b=(c>>16)&255,(c>>8)&255,c&255
    return g>r+35 and g>b+35 and g<200
for pno,page in enumerate(doc):
    out.append(f"\n=== page {pno+1} ===")
    d=page.get_text('dict')
    for bl in d['blocks']:
        for ln in bl.get('lines',[]):
            s=''
            for sp in ln['spans']:
                t=sp['text']
                if not t.strip(): s+=t; continue
                cols[sp['color']]+=len(t)
                if sp['flags']&16 or 'Bold' in sp['font']: t='**'+t.strip()+'**'+(' ' if t.endswith(' ') else '')
                if vert(sp['color']): t='<c>'+t+'</c>'
                s+=t
            if s.strip(): out.append(s.replace('</c><c>','').replace('****',''))
open(sys.argv[2],'w').write('\n'.join(out))
print(sys.argv[1].split('/')[-1],'pages',len(doc),'couleurs',[(hex(c),n) for c,n in cols.most_common(8)])
