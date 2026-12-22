import re,fonts
s=open('fc/src.html').read()
s,n=re.subn(r'<link href="https://fonts[^>]*>',lambda m:fonts.embed(open('fc/fonts.css').read()),s); assert n==1
s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
js=''.join(open('tools/'+f).read() for f in ('sr.js','notes_fc.js','manette.js')); assert '</script' not in js
a='</body>'; assert s.count(a)==1
s=s.replace(a,'<script>\n'+js+'</script>\n'+a)
open('/home/user/BABA-Infection/Flashcards.html','w').write(s)
