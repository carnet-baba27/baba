"""Ajoute des cartes-images (« À regarder ») à la page de l'artefact Flashcards EDN.
usage : ajout_images.py <page entrée> <page sortie> <dossier d'images sortie> <description.json>

description.json = liste d'entrées :
  {"item": "213", "image": "captures/fig-3-2.png", "src": "Collège d'hématologie, fig. 3.2",
   "a": ["Ce qu'il faut reconnaître", ["sous-point", 1]...], "q": "Que montre cette image ?", "t": "★"}
  - image : chemin de la capture (relatif au fichier JSON) ; PNG, JPEG, WebP, TIFF… (HEIC seulement si pillow_heif est installé)
  - a : une phrase, une liste de phrases, ou des paires [0|1, texte] comme les autres cartes
  - q (facultatif) : question courte ; t (facultatif) : marque « tombé »
  - si l'item n'existe pas encore dans la page, il est créé quand l'entrée donne "nom" et "theme" (id de matière),
    avec en option "sub" (sous-thème) et, pour une matière nouvelle, "theme_nom", "theme_c", "theme_bg"
  - "supprimer": true retire la carte de cette image dans cet item ; la capture n'est plus nécessaire si on donne
    l'identifiant de la carte à la place de l'image : {"item": "213", "id": "213-i0a1b2c3d", "supprimer": true}

Pour chaque entrée : l'image est convertie en JPEG (plus grand côté ≤ 1600 px, qualité 82, sans métadonnées) et écrite dans
<dossier d'images sortie>/<empreinte>.jpg, où l'empreinte est celle du fichier source (stable d'un passage à l'autre) ;
la carte a l'id <item>-i<8 premiers caractères de l'empreinte>, la partie « À regarder » et le champ img "img/<empreinte>.jpg".
Les cartes-images sont rangées à la fin de leur item. Relancer avec la même description ne change rien (idempotent).
Le dossier de sortie est à publier tel quel comme dossier img/ de l'artefact."""
import sys, json, re, os, hashlib
from PIL import Image, ImageOps
try:
    import pillow_heif; pillow_heif.register_heif_opener()  # photos d'iPhone (HEIC), si le module est là
except ImportError: pass

SEC = 'À regarder'; Q = 'Que montre cette image ?'; COTE = 1600; QUALITE = 82
src, out, dimg, desc = sys.argv[1:5]
s = open(src, encoding='utf-8').read()
m = re.search(r'(<script[^>]*id="data"[^>]*>)(.*?)(</script>)', s, re.S); brut = m.group(2)
D = json.loads(brut)
enc = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
assert enc(D) == brut, 'la page ne se réécrit pas à l identique : arrêt'
entrees = json.load(open(desc, encoding='utf-8')); assert isinstance(entrees, list), 'la description doit être une liste'
base = os.path.dirname(os.path.abspath(desc)); os.makedirs(dimg, exist_ok=True)

def reponse(a, k):
    if isinstance(a, str): a = [a]
    assert isinstance(a, list) and a, (k, 'réponse vide')
    r = []
    for x in a:
        if isinstance(x, str): x = [0, x]
        assert isinstance(x, list) and len(x) == 2 and x[0] in (0, 1) and isinstance(x[1], str) and x[1].strip(), (k, 'réponse mal formée')
        r.append([x[0], x[1].strip()])
    assert r[0][0] == 0, (k, 'commence par un sous-point')
    return r

def convertir(chemin, cible):
    try: im = Image.open(chemin); im.load()
    except Exception: sys.exit(f'format non lu : {chemin} ; envoyer une capture PNG ou JPEG. Rien n est écrit.')
    im = ImageOps.exif_transpose(im)
    if im.mode.startswith('I') or im.mode == 'F':  # niveaux de gris 16 ou 32 bits (export d'imagerie) : ramenés à 8 bits
        lo, hi = im.getextrema(); d = 256 if hi > 255 else 1
        im = im.point(lambda v: v * (1 / d)).convert('L')
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); fond = Image.new('RGB', im.size, (255, 255, 255)); fond.paste(im, mask=im.split()[3]); im = fond
    else: im = im.convert('RGB')
    if max(im.size) > COTE: im.thumbnail((COTE, COTE), Image.LANCZOS)
    net = Image.new('RGB', im.size); net.paste(im)  # image neuve : aucune métadonnée
    net.save(cible, 'JPEG', quality=QUALITE, optimize=True)

bilan = {'ajoutées': 0, 'mises à jour': 0, 'inchangées': 0, 'retirées': 0}; touches = []
for k, e in enumerate(entrees):
    n = str(e['item']); it = next((i for i in D['items'] if i['n'] == n), None)
    if it is None and e.get('nom') and e.get('theme'):
        # item sans carte de cours : on le crée (nom, matière, sous-thème donnés par l'entrée), rangé après les items de sa matière
        if not any(t['id'] == e['theme'] for t in D['themes']):
            assert e.get('theme_nom'), (k, 'nouvelle matière sans nom', e['theme'])
            D['themes'].append({'id': e['theme'], 'name': e['theme_nom'], 'c': e.get('theme_c', '#5b6f8a'), 'bg': e.get('theme_bg', '#e8eef6')})
        it = {'n': n, 'name': e['nom'], 'sub': e.get('sub', ''), 'theme': e['theme'], 'cards': []}
        pos = max((j for j, i in enumerate(D['items']) if i['theme'] == e['theme']), default=len(D['items']) - 1)
        D['items'].insert(pos + 1, it); bilan['items créés'] = bilan.get('items créés', 0) + 1
    assert it, (k, 'item inconnu (donner nom et theme pour le créer)', n)
    if it not in touches: touches.append(it)
    if e.get('supprimer') and e.get('id'):  # retrait par identifiant, sans la capture d'origine
        assert re.fullmatch(re.escape(n) + r'-i[0-9a-f]{8}', e['id']), (k, 'id attendu : <item>-i<8 caractères>', e['id'])
        anc = next((c for c in it['cards'] if c['id'] == e['id'] and c.get('img')), None)
        if anc: it['cards'].remove(anc); bilan['retirées'] += 1
        continue
    chemin = e.get('image') or e.get('fichier'); assert chemin, (k, 'image manquante')
    chemin = chemin if os.path.isabs(chemin) else os.path.join(base, chemin); assert os.path.isfile(chemin), (k, 'fichier introuvable', chemin)
    h = hashlib.sha256(open(chemin, 'rb').read()).hexdigest()[:20]; i = n + '-i' + h[:8]
    anc = next((c for c in it['cards'] if c['id'] == i), None)
    if e.get('supprimer'):
        if anc: it['cards'].remove(anc); bilan['retirées'] += 1
        continue
    assert isinstance(e.get('src'), str) and e['src'].strip(), (k, 'src : la figure et le collège')
    assert isinstance(e.get('t', ''), str)
    cible = os.path.join(dimg, h + '.jpg')
    if not os.path.isfile(cible): convertir(chemin, cible)
    c = {'id': i, 'q': (e.get('q') or Q).strip(), 't': e.get('t', '').strip(), 'sec': SEC, 'src': e['src'].strip(), 'a': reponse(e.get('a'), k), 'img': 'img/' + h + '.jpg'}
    if anc is None: it['cards'].append(c); bilan['ajoutées'] += 1
    elif anc == c: bilan['inchangées'] += 1
    else: it['cards'][it['cards'].index(anc)] = c; bilan['mises à jour'] += 1
# les cartes-images à la fin de l'item, dans leur ordre
for it in touches: it['cards'] = [c for c in it['cards'] if not c.get('img')] + [c for c in it['cards'] if c.get('img')]
tous = [c['id'] for i in D['items'] for c in i['cards']] + [c['id'] for i in (D.get('notions') or {}).get('items', []) for c in i['cards']]
assert len(tous) == len(set(tous)), 'id en double dans la page'
utiles = {c['img'].split('/')[-1] for i in D['items'] for c in i['cards'] if c.get('img')}
manque = sorted(x for x in utiles if not os.path.isfile(os.path.join(dimg, x)))
open(out, 'w', encoding='utf-8').write(s[:m.start(2)] + enc(D) + s[m.end(2):])
print('cartes-images : ' + ', '.join(f'{v} {t}' for t, v in bilan.items()) + f' ; {len(utiles)} images dans la page')
if manque: print(f'attention : {len(manque)} images de la page ne sont pas dans {dimg} (déjà dans l artefact ?)')
