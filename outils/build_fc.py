import re,os,fonts
s=open('fc/src.html').read()
s,n=re.subn(r'<link href="https://fonts[^>]*>',lambda m:fonts.embed(open('fc/fonts.css').read()),s); assert n==1
s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
# rouvrir le dernier item dans sa propre matière (absent de l'artefact ; le test rl.js le vérifie)
s=s.replace('if(D.items.some(x=>x.n===s.it))f.it=s.it;','const z=D.items.find(x=>x.n===s.it);if(z){f.it=z.n;f.th=z.theme}')
js=''.join(open('tools/'+f).read() for f in ('notes_fc.js','manette.js')); assert '</script' not in js
a='</body>'; assert s.count(a)==1
s=s.replace(a,'<script>\n'+js+'</script>\n'+a)
open(os.environ.get('BABA_DIR','/home/user/BABA-Infection')+'/Flashcards.html','w').write(s)
