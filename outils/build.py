import re,fonts
css=open('fonts.css').read()
s=open('src.html').read()
s,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>',lambda m:fonts.embed(css),s); assert n==1
import os
seed=open('seen.json').read() if os.path.exists('seen.json') else '{}' # dates de révision (facultatif)
a='let babaDb = null;'; assert s.count(a)==1
s=s.replace(a,'/* dates de révision reprises de l\'artefact */\nfor(const [k,v] of Object.entries('+seed+')) if(v.last > ((itemsSeen[k]||{}).last||0)) itemsSeen[k]=v;\n'+a)
s=s.replace('</style>\n<style>@font-face','\n@media(max-width:640px){.pagenav{flex-wrap:wrap;column-gap:14px;row-gap:0}.pagenav button{margin-bottom:0}}</style>\n<style>@font-face',1); assert 'column-gap:14px;row-gap:0' in s
a='.includes(initial)) showPage(initial);'; assert s.count(a)==1
s=s.replace(a,'.includes(initial)) queueMicrotask(() => showPage(initial));')
js=open('tools/sr.js').read()+open('tools/notes.js').read()+open('tools/manette.js').read(); assert '</script' not in js
s+='\n<script>\n'+js+'</script>\n'
open('/home/user/BABA-Infection/BABA-Infection.html','w').write(s)
