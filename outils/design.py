#!/usr/bin/env python3
"""Présentation actuelle de Sensei (page de choix colorée, puis plein écran), appliquée aux cartes d'une page.
usage : python3 -I design.py <page entrée> <page sortie>
Ne reprend de l'entrée que ses données (<script id="data">), et y met les couleurs des matières ; tout le reste vient de
page_sensei.html (même dossier). Relançable sans risque. Changer l'apparence ou une couleur : ici ou dans page_sensei.html."""
import json,os,re,sys
# tmvi2g7w9 : Soins palliatifs
# tmwnkdf27 : Médecine du travail
# tmx9mz0dw : Cancérologie
C={'cardio':'#e9454f',
   'pneumo':'#059ab2',
   'dig':'#769805',
   'metabo':'#d44bac',
   'endoc':'#07a366',
   'nephro':'#9c8a0d',
   'neuro':'#6878fe',
   'urg':'#ac5ee3',
   'dsa':'#be7705',
   'infectio':'#d26704',
   'thera':'#0ca086',
   'gyneco':'#0d93d2',
   'pedia':'#c254ca',
   'mi':'#1e86fe',
   'hemonco':'#e54377',
   'derm':'#e84e10',
   'sp':'#26a51b',
   'tmvi2g7w9':'#9169f5',
   'tmwnkdf27':'#059d9c',
   'loco':'#ad8106',
   'tmx9mz0dw':'#df468f',
   'n-gyneco':'#0d93d2'}
mix=lambda c:'#'+''.join('%02x'%round(int(c[i:i+2],16)*.12+255*.88) for i in(1,3,5))
def main(a,b):
    s=open(a,encoding='utf8').read();m=re.findall(r'<script[^>]*id="data"[^>]*>(.*?)</script>',s,re.S)
    if len(m)!=1:sys.exit('données introuvables dans '+a)
    d=json.loads(m[0]);nb=lambda d:sum(len(x['cards']) for x in d['items']+(d.get('notions') or {}).get('items',[]));n=nb(d)
    for t in d['themes']+(d.get('notions') or {}).get('themes',[]):
        if t['id'] in C:t['c']=C[t['id']];t['bg']=mix(t['c'])
        else:print('matière nouvelle, couleur gardée telle quelle :',t['name'],t.get('c'))
    p=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'page_sensei.html'),encoding='utf8').read()
    if p.count('@@DATA@@')!=1:sys.exit('modèle page_sensei.html abîmé')
    j=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c');assert json.loads(j)==d and nb(json.loads(j))==n
    open(b,'w',encoding='utf8').write(p.replace('@@DATA@@',j));print('design appliqué :',n,'cartes')
main(*sys.argv[1:3])
