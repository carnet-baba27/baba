import re,os,fonts
s=open('fc/src.html').read()
s,n=re.subn(r'<link href="https://fonts[^>]*>',lambda m:fonts.embed(open('fc/fonts.css').read()),s); assert n==1
s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
js=''.join(open('tools/'+f).read() for f in ('notes_fc.js','manette.js')); assert '</script' not in js
a='</body>'; assert s.count(a)==1
s=s.replace(a,'<script>\n'+js+'</script>\n'+a)
open(os.environ.get('BABA_DIR','/home/user/BABA-Infection')+'/Flashcards.html','w').write(s)
