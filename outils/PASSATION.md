# Passation : reprendre l'application dans une nouvelle conversation

À lire avec `SUIVI-FLASHCARDS.md`, `regle-flashcards.md` et `LISEZMOI.md` (même dossier).

## Ce qu'une conversation « tableau de bord » doit avoir

1. Ce dépôt cloné avec le droit de pousser (dépôt `baba`, pousser directement sur `main`, sans pull request, auteur des commits : `baba <noreply@users.noreply.github.com>`).
2. Le mot de passe de l'application dans un fichier local hors du dépôt (par exemple `../BABA-Infection/mot-de-passe.txt`). Il n'est écrit nulle part ici : l'utilisatrice le donne. Ne jamais en créer un nouveau, sinon les appareils se verrouillent.
3. Les outils d'artefact (lecture de « Sensei », ex-« Flashcards EDN », et de « Sources Fiches EDN »).
4. Node avec Playwright (déjà présents dans l'environnement).

Règles : aucune fiche, aucune carte en clair, aucun mot de passe, ni nom ni adresse de l'utilisatrice dans le dépôt. Avant chaque push, vérifier avec `grep` que le mot de passe n'y est pas.

## La tâche de chaque semaine (à recréer dans la nouvelle conversation, puis supprimer l'ancienne)

Une seule tâche doit exister. Nom : « MAJ Flashcards EDN », chaque dimanche à 22 h 41 (heure de Paris ; chaque nuit jusqu’au 31/12/2026, réduit à sa demande pour consommer moins ; entre deux, seulement si elle le demande), dans la conversation tableau de bord. Ce qu'elle fait :

1. Lire la version de l'artefact « Sensei » (ex-« Flashcards EDN »). `git pull --ff-only`. Si la version est celle de `outils/version_flashcards.txt` : s'arrêter, répondre en une ligne.
2. Sinon, récupérer `index.html` de l'artefact dans un dossier de travail. **Images** : avec `list_files`, lister les fichiers `img/<empreinte>.jpg` de l'artefact ; récupérer, dans un dossier d'images hors du dépôt, seulement ceux qui n'ont pas encore leur `flashcards/img/<empreinte>.bin` dans le dépôt (les nouveaux). Pour cela, appeler `read_file` avec `paths` (jamais `path`, qui renvoie l'image dans la conversation au lieu de l'enregistrer), par lots d'au plus 32 fichiers et 4 Mo au total (environ 20 images par appel) ; copier chaque fichier enregistré sous `<dossier d'images>/<empreinte>.jpg` (c'est le client qui nomme les fichiers enregistrés) ; vérifier son sha256 avec celui que donne `list_files` ; ne pas ouvrir les images soi-même. Essayé le 25/12/2026 avec deux images : `paths` les enregistre bien (sous `…/artifact-files/<artefact>/img/<empreinte>.jpg`, sha256 identiques), mais le client les affiche aussi dans la conversation : ne récupérer que les nouvelles. Ne jamais mettre une image en clair dans le dépôt.
3. Si la page n'a plus le design actuel (pas de `DESIGN-SENSEI` dans le fichier), l'appliquer à la copie de travail : `python3 -I outils/design.py <entrée> <sortie>` ; le signaler, sans modifier l'artefact. **Ne plus jamais utiliser** `mise_en_page.py`, `essentiel_ensemble.py`, `iconographie.py` ni `antibio.py` : ils datent de l'ancienne page et l'abîmeraient. Une matière nouvelle garde la couleur donnée par sa création ; en choisir une vive et l'ajouter dans `design.py`.
4. `bash outils/maj_flashcards.sh <index.html> <fichier du mot de passe> <dossier d'images>` (le dossier d'images peut être vide ou omis s'il n'y a pas de nouvelle image). Le script chiffre les nouvelles images dans `flashcards/img/`, garde telles quelles celles qui y sont déjà, retire celles que la page ne cite plus, et s'arrête sans rien modifier (« Images manquantes ») si une image citée n'est ni dans le dépôt ni dans le dossier : la récupérer alors dans l'artefact et relancer. Les chemins peuvent être relatifs. Si l'échec n'est pas une assertion d'un test (délai dépassé, « ProtocolError », navigateur fermé : machine chargée), relancer une fois le script avant de toucher à quoi que ce soit. Si un test échoue parce que la page a changé, corriger les scripts sans affaiblir les tests ; sinon ne rien publier et l'expliquer.
5. Écrire la version dans `outils/version_flashcards.txt`, vérifier l'absence de secrets et d'image en clair (dans `flashcards/`, seuls `icon-180.png` et `icon-512.png` sont des images ; le test `icono.js` le vérifie), commit (avec `flashcards/img/`), push.
6. Attendre que `https://<site>/flashcards/data.json` soit identique au fichier local, puis `node outils/live_fc.js <adresse du site>/flashcards/`.
7. `node outils/controle.js <index.html> <dossier local hors dépôt>` : le détail reste hors du dépôt.
8. Répondre en français simple : cartes et items avant/après, items ajoutés, images ajoutées ou retirées, problèmes ; le contrôle seulement s'il y a du nouveau.

## Design de Sensei (26 décembre 2026, validé par l'utilisatrice)

- `page_sensei.html` est la page sans les cartes ; `design.py` y met les cartes d'une page et une couleur vive par matière. La page de l'artefact en est la sortie directe : **toute modification de l'apparence se fait dans ces deux fichiers**, puis `design.py`, `maj_flashcards.sh`, mise à jour de l'artefact.
- Organisation : matière → sous-thèmes entiers et items à cocher (dans une même matière, ils s'additionnent, c'est voulu) → « Réviser » ouvre directement le plein écran. « Réglages » n'apparaît qu'une fois quelque chose coché, et ne montre que ce qui concerne la sélection. Rien de coché = rien à réviser. « Mes notions » est sous les matières.
- Deux notes seulement : **À revoir** (revient dans la reprise des erreurs jusqu'à la réussite) et **Juste** ; l'ancien « Faux » a été réuni avec « À revoir » (demande du 27/12/2026). Manette : action « Agrandir l'image » (les directions déplacent alors l'image), « Tout dévoiler », « Marque-page » (carte à relire dans le cours ; liste « Marque-pages » sous les matières, cachée si vide, gardée sur l'appareil). Refusés sur la manette : « Revoir mes erreurs », « Item suivant ». Fonds en plein écran (demande du 27/12/2026, `fond` dans `notes_fc.js`) : **rouge** pour une carte marquée, à partir du passage suivant et jusqu'au retrait du marque-page ; **bleu lilas** (#b9bdf6, le jaune a été refusé) pour les situations hors du cours (parties « Pièges des annales », « Pièges classiques des annales », « Spécial partiels », et cartes-images de source « Annales EDN ») ; le rouge passe devant. Garder ces noms de parties pour les nouvelles situations, sinon le fond lilas ne s'applique pas. Les parties « Antibiothérapie · … » gardent le fond normal.
- Tablette : ni À revoir / Juste, ni Précédent / Suivant à l'écran (elle utilise toujours la manette) ; réglage « Boutons à l'écran » pour les remettre. Téléphone : ils restent. Pas de rappel de la sélection en plein écran.
- À ne pas proposer de nouveau : couleurs pastel ou ternes, onglet « Antibiothérapie », mode « sans antibiothérapie », panneau de réglages toujours visible, mélange, délais en jours.
- Tests : `ui.js` = gestes communs ; `parcours.js` (parcours complet, 3 écrans), `geste.js` (doigt), et les anciens, adaptés.

## Iconographie (cartes-images « À regarder »)

- Une carte-image est une carte ordinaire de son item, partie « À regarder », à la fin de l'item, avec un champ `img` (`img/<empreinte>.jpg`). Dans l'artefact, l'image est un fichier à part, au chemin `img/<empreinte>.jpg`.
- Ajout (conversation de création) : l'utilisatrice envoie des captures avec un index (image 1 = figure x.y du collège) ; ne garder que les figures citées dans la rubrique « À regarder » de la fiche de l'item. Écrire une description JSON, puis `python3 -I outils/ajout_images.py <page entrée> <page sortie> <dossier d'images> <description.json>` (mode d'emploi en tête du script). Publier ensuite la page ET les nouveaux fichiers du dossier d'images sous `img/` dans l'artefact. `fusion.py` garde les cartes-images d'un item quand on refait ses cartes.
- Dans la page : réglage « Images » (Avec / Sans / Seules) et « Sens » (Image → texte / Texte → image) dans « Réglages », montrés seulement si la sélection contient des images, gardés sur l'appareil. Réglage « Situations cliniques » (Avec / Sans, demande du 27/12/2026, révision rapide) sur le même principe : enlève les cartes au fond lilas (`estSitu` dans `page_sensei.html`), jamais celles d'antibiothérapie.
- Dans l'application : chaque image est chiffrée à part (`flashcards/img/<empreinte>.bin` = iv de 12 octets puis AES-256-GCM, même clé que la page, le nom `<empreinte>` en donnée associée : un fichier renommé ou échangé est refusé). `pwa.js` ne rechiffre pas une image déjà en place, sauf si le JPEG fourni sous le même nom est différent. `notes_fc.js` remplace `imgSrc` pour la déchiffrer (au plus 40 images déchiffrées gardées en mémoire), et pré-charge toutes les images dans le cache pour le hors-connexion (au premier lancement puis à chaque retour du réseau ; il s'arrête s'il reste moins de 20 Mo de stockage) ; `sw.js` sert ces fichiers depuis le cache d'abord, et une mise en cache qui échoue (stockage plein) ne bloque ni l'image ni la mise à jour des cartes en ligne.
- À savoir : la première ouverture télécharge toutes les images (environ 200 Ko par image), aussi sur l'iPhone en données mobiles. Une image n'est jamais remplacée sous le même nom sur un appareil (cache par nom) : pour changer une image, repartir d'une nouvelle capture (nouveau nom), et retirer l'ancienne carte (`"supprimer": true` avec `image` ou avec `id`). Si le stockage de l'appareil est plein, les images non encore en cache et la dernière version des cartes ne sont disponibles qu'en ligne.
- Formats des captures : PNG, JPEG, WebP, TIFF (gris 16 bits ramené à 8 bits) ; HEIC seulement si `pillow_heif` est installé, sinon message « format non lu ».
- Test : `icono.js` (lancé par `maj_flashcards.sh` après les autres tests) ; il passe aussi quand la page n'a aucune image ou une seule. Il couvre iPad portrait et paysage, iPhone portrait et paysage, le retour du réseau et le stockage plein.

## Tâche mensuelle : images de Sensei

Tâche programmée « Images de Sensei », le premier dimanche du mois à 23 h 23 (heure de Paris), rattachée à la conversation tableau de bord ; la mise à jour de l’application passe avant, à 22 h 41 ; ce passage-ci met donc l’application à jour lui-même (étape 7). Choix de l'utilisatrice : la tâche est prenante, elle passe donc un dimanche, juste avant la réinitialisation de la limite hebdomadaire (lundi matin). Un cron ne sait pas dire « premier dimanche » : la tâche se réveille chaque dimanche et s'arrête en une ligne si le jour n'est pas entre 1 et 7. Travailler en économisant, sans workflow. À recréer si on change de conversation. Elle est différente de « Images du Dojo » (le 2, conversation neuve), qui ne s'occupe que du Dojo.

But : une figure de la banque **Iconographie EDN** va dans Sensei quand la rubrique « 📷 À regarder » d'une fiche (**Sources Fiches EDN**) la cite. Un collège sans fiche attend dans la banque (il sert déjà au Dojo) ; ce n'est pas une anomalie. Banque et fiches sont en lecture seule.

1. **Quelque chose a changé ?** Comparer les versions des artefacts Iconographie EDN et Sources Fiches EDN avec `version_banque` et `version_fiches` de `outils/liaison_images.json`. Les deux identiques → une ligne, fin.
2. **Télécharger** la page actuelle de Sensei, toutes les fiches `sources/item-*.html`, et de la banque `colleges.json` et chaque `<collège>/index.json`.
3. **Bilan** : `python3 -I outils/liaison_images.py bilan <page> <fiches> <banque> <sortie>`. S'il demande des paquets, les télécharger dans `<banque>/paquets/` et relancer. S'il signale un nouveau collège, le déclarer dans `outils/colleges_images.json` (tous les noms par lesquels les fiches le citent ; `sans_figure` si ses images n'ont pas de numéro, `par_item` si les numéros de figure repartent à 1 à chaque chapitre, comme en orthopédie) et relancer.
4. **Relire chaque image proposée, à l'œil** : l'image montre bien ce que dit la fiche ET la légende du livre. Réécrire la réponse `a` de `description.json` : le diagnostic d'abord, court, puis les signes de la fiche ; corriger les coquilles de la légende. Une phrase de fiche qui couvre plusieurs figures est à répartir (chaque carte ne garde que ce que son image montre). Légende et image en désaccord : décrire l'image et le dire. Fiche double (114-164) : choisir l'item (`items_possibles`). Item absent de Sensei : ajouter `nom`, `theme`, `sub` lus dans le Planning (collection `items`). Doute sur l'image ou l'item : ne pas l'ajouter, la lister. Une image à ne jamais mettre va dans `ecartees` de `liaison_images.json`.
5. **Images sans numéro de figure** (imagerie, annales) signalées comme nouvelles : les rattacher par le diagnostic, selon « Iconographie : rattacher de nouvelles images », avec une seconde relecture ; les généralités restent dans la banque.
6. **Ajouter et tester** : `ajout_images.py`, puis `maj_flashcards.sh` (« PRET A PUBLIER » obligatoire). Relancer le bilan sur la nouvelle page : il doit afficher 0 à ajouter (sauf douteuses).
7. **Mettre à jour** l'artefact Sensei (page + nouvelles `img/*.jpg`, en partant de sa version actuelle), puis l’application comme la tâche de chaque semaine (version, commit, push, vérification en ligne).
8. **Noter** : `liaison_images.py fini <page finale> <fiches> <banque> <version fiches> <version banque>`, commit et push de `liaison_images.json`. Seulement si tout a réussi : sinon les anciennes versions restent, et le passage suivant recommence. Une carte retirée ensuite de Sensei ne revient pas.
9. **Compte rendu** court : images ajoutées par item, figures citées mais absentes de la banque, douteuses, collèges en attente.

Le mois d'un nouveau collège, ou si l'utilisatrice le demande, on peut faire ce passage tout de suite, sans attendre. Une carte n'est jamais retirée par cette tâche.

## Mise à jour immédiate, demandée depuis une autre conversation

Envoyer un message (`send_message`) à la conversation tableau de bord, c'est-à-dire la conversation rattachée à la tâche « MAJ Flashcards EDN » (champ `persistent_session_id`, via `list_triggers`) : elle fait la mise à jour et répond quand c'est en ligne. Ne pas lancer la tâche à la main depuis une autre conversation (`fire_trigger`) : le lancement peut partir dans une conversation neuve, sans le dépôt ni le mot de passe. Ne jamais envoyer le mot de passe.

## Les applications

- **Flashcards** : dossier `flashcards/`. Pas de révision espacée par jours, pas de mélange, « Revoir mes erreurs », manette, signalement avec motif, point par point, iconographie (images chiffrées).
- **BABA Infection** : supprimée le 26 décembre 2026 à la demande de l'utilisatrice (artefact et application) ; ses situations, colorations et vecteurs sont dans Sensei. À la racine, `index.html` ne fait que renvoyer vers Sensei et `sw.js` nettoie les appareils : les garder. `build.py`, `sr.js`, `notes.js`, `tn.js`, `tm.js`, `tp.js` ne servent plus. Le dossier local `BABA-Infection` contient encore le mot de passe de Sensei : ne pas le supprimer.

## Conversations de création de cartes

Elles n'ont pas besoin du mot de passe : elles mettent les cartes dans l'artefact (méthode dans `SUIVI-FLASHCARDS.md`) et la tâche du dimanche soir met l’application à jour (plus tôt si l’utilisatrice le demande dans la conversation tableau de bord). Elles tiennent `SUIVI-FLASHCARDS.md` à jour si elles peuvent pousser ; sinon elles donnent le texte à l'utilisatrice pour la conversation tableau de bord.

### Iconographie : rattacher de nouvelles images (méthode, décembre 2026)

- L'artefact Flashcards s'appelle maintenant **Sensei** (même identifiant, même adresse).
- Règle de l'utilisatrice : une image se rattache au **bon item du programme**, même s'il n'a pas encore de cartes de cours.
  `ajout_images.py` crée l'item quand l'entrée donne `nom` et `theme` (et `sub` ; pour une matière nouvelle :
  `theme_nom`, `theme_c`, `theme_bg`). Les titres, matières et sous-thèmes viennent de l'artefact Planning (collection `items`).
- Sources : collèges avec numéros de figure (anatomie pathologique, dermatologie) → seulement les figures citées dans
  « 📷 À regarder » des fiches ; annales → la vraie question en `q`, réponse en gras, puis « réponse confirmée par la suite
  du sujet » ou « réponse déduite du collège » ; document personnel d'imagerie → rattachement par diagnostic, relu une
  seconde fois, les généralités (plans de coupe, séquences, images normales) restent dans la banque.
- Étapes : description JSON → `ajout_images.py <page actuelle de l'artefact> <sortie> <dossier d'images> <desc.json>` →
  `maj_flashcards.sh <sortie> <mot de passe> <dossier d'images>` → mettre à jour l'artefact (page + nouvelles `img/*.jpg`)
  → commit et push. Toujours repartir de la page **actuelle** de l'artefact (une autre conversation peut l'avoir modifiée).
