import re,base64,urllib.request
css=open('fonts.css').read()
blocks=re.findall(r'/\* (latin|latin-ext) \*/\s*(@font-face \{.*?\})',css,re.S)
cache={}; out=[]
for _,b in blocks:
    u=re.search(r'url\((.*?)\)',b)[1]
    if u not in cache: cache[u]=base64.b64encode(urllib.request.urlopen(u).read()).decode()
seen={}
for u in cache:
    bs=[b for _,b in blocks if u in b]
    w=sorted(int(re.search(r'font-weight: (\d+)',b)[1]) for b in bs)
    b=re.sub(r'font-weight: \d+',f'font-weight: {w[0]} {w[-1]}',bs[0])
    out.append(b.replace(u,'data:font/woff2;base64,'+cache[u]))
s=open('src.html').read()
s,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>',lambda m:'<style>'+'\n'.join(out)+'</style>',s); assert n==1
import os
seed=open('seen.json').read() if os.path.exists('seen.json') else '{}' # dates de révision (facultatif)
a='let babaDb = null;'; assert s.count(a)==1
s=s.replace(a,'/* dates de révision reprises de l\'artefact */\nfor(const [k,v] of Object.entries('+seed+')) if(v.last > ((itemsSeen[k]||{}).last||0)) itemsSeen[k]=v;\n'+a)
s=s.replace('</style>\n<style>@font-face','\n@media(max-width:640px){.pagenav{flex-wrap:wrap;column-gap:14px;row-gap:0}.pagenav button{margin-bottom:0}}</style>\n<style>@font-face',1); assert 'column-gap:14px;row-gap:0' in s
a='.includes(initial)) showPage(initial);'; assert s.count(a)==1
s=s.replace(a,'.includes(initial)) queueMicrotask(() => showPage(initial));')
js=open('tools/notes.js').read()+open('tools/manette.js').read(); assert '</script' not in js
s+='\n<script>\n'+js+'</script>\n'
open('/home/user/BABA-Infection/BABA-Infection.html','w').write(s)
