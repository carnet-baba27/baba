# Passation : reprendre l'application dans une nouvelle conversation

À lire avec `SUIVI-FLASHCARDS.md`, `regle-flashcards.md` et `LISEZMOI.md` (même dossier).

## Ce qu'une conversation « tableau de bord » doit avoir

1. Ce dépôt cloné avec le droit de pousser (dépôt `baba`, pousser directement sur `main`, sans pull request, auteur des commits : `baba <noreply@users.noreply.github.com>`).
2. Le mot de passe de l'application dans un fichier local hors du dépôt (par exemple `../BABA-Infection/mot-de-passe.txt`). Il n'est écrit nulle part ici : l'utilisatrice le donne. Ne jamais en créer un nouveau, sinon les appareils se verrouillent.
3. Les outils d'artefact (lecture de « Flashcards EDN », « BABA Infection », « Sources Fiches EDN »).
4. Node avec Playwright (déjà présents dans l'environnement).

Règles : aucune fiche, aucune carte en clair, aucun mot de passe, ni nom ni adresse de l'utilisatrice dans le dépôt. Avant chaque push, vérifier avec `grep` que le mot de passe n'y est pas.

## La tâche de chaque nuit (à recréer dans la nouvelle conversation, puis supprimer l'ancienne)

Une seule tâche doit exister. Nom : « MAJ Flashcards EDN », chaque jour vers 4 h 45 (heure de Paris), dans la conversation tableau de bord. Ce qu'elle fait :

1. Lire la version de l'artefact « Flashcards EDN ». `git pull --ff-only`. Si la version est celle de `outils/version_flashcards.txt` : s'arrêter, répondre en une ligne.
2. Sinon, récupérer `index.html` de l'artefact dans un dossier de travail. **Images** : avec `list_files`, lister les fichiers `img/<empreinte>.jpg` de l'artefact ; récupérer, dans un dossier d'images hors du dépôt, seulement ceux qui n'ont pas encore leur `flashcards/img/<empreinte>.bin` dans le dépôt (les nouveaux). Pour cela, appeler `read_file` avec `paths` (jamais `path`, qui renvoie l'image dans la conversation au lieu de l'enregistrer), par lots d'au plus 32 fichiers et 4 Mo au total (environ 20 images par appel) ; copier chaque fichier enregistré sous `<dossier d'images>/<empreinte>.jpg` (c'est le client qui nomme les fichiers enregistrés) ; vérifier son sha256 avec celui que donne `list_files` ; ne pas ouvrir les images soi-même. Essayé le 25/12/2026 avec deux images : `paths` les enregistre bien (sous `…/artifact-files/<artefact>/img/<empreinte>.jpg`, sha256 identiques), mais le client les affiche aussi dans la conversation : ne récupérer que les nouvelles. Ne jamais mettre une image en clair dans le dépôt.
3. Si la page n'a plus la nouvelle présentation (pas de `id="pan"`), l'appliquer à la copie de travail : `python3 -I outils/mise_en_page.py <entrée> <sortie>`, puis `python3 -I outils/essentiel_ensemble.py <entrée> <sortie>` ; de même, si elle n'a plus l'iconographie (pas de `/*ICONO*/`) : `python3 -I outils/iconographie.py <entrée> <sortie>`, puis, si elle n'a plus le réglage « Antibiothérapie » (pas de `/*ATB*/`) : `python3 -I outils/antibio.py <entrée> <sortie>` ; le signaler, sans modifier l'artefact.
4. `bash outils/maj_flashcards.sh <index.html> <fichier du mot de passe> <dossier d'images>` (le dossier d'images peut être vide ou omis s'il n'y a pas de nouvelle image). Le script chiffre les nouvelles images dans `flashcards/img/`, garde telles quelles celles qui y sont déjà, retire celles que la page ne cite plus, et s'arrête sans rien modifier (« Images manquantes ») si une image citée n'est ni dans le dépôt ni dans le dossier : la récupérer alors dans l'artefact et relancer. Les chemins peuvent être relatifs. Si l'échec n'est pas une assertion d'un test (délai dépassé, « ProtocolError », navigateur fermé : machine chargée), relancer une fois le script avant de toucher à quoi que ce soit. Si un test échoue parce que la page a changé, corriger les scripts sans affaiblir les tests ; sinon ne rien publier et l'expliquer.
5. Écrire la version dans `outils/version_flashcards.txt`, vérifier l'absence de secrets et d'image en clair (dans `flashcards/`, seuls `icon-180.png` et `icon-512.png` sont des images ; le test `icono.js` le vérifie), commit (avec `flashcards/img/`), push.
6. Attendre que `https://<site>/flashcards/data.json` soit identique au fichier local, puis `node outils/live_fc.js <adresse du site>/flashcards/`.
7. `node outils/controle.js <index.html> <dossier local hors dépôt>` : le détail reste hors du dépôt.
8. Répondre en français simple : cartes et items avant/après, items ajoutés, images ajoutées ou retirées, problèmes ; le contrôle seulement s'il y a du nouveau.

## Iconographie (cartes-images « À regarder »)

- Une carte-image est une carte ordinaire de son item, partie « À regarder », à la fin de l'item, avec un champ `img` (`img/<empreinte>.jpg`). Dans l'artefact, l'image est un fichier à part, au chemin `img/<empreinte>.jpg`.
- Ajout (conversation de création) : l'utilisatrice envoie des captures avec un index (image 1 = figure x.y du collège) ; ne garder que les figures citées dans la rubrique « À regarder » de la fiche de l'item. Écrire une description JSON, puis `python3 -I outils/ajout_images.py <page entrée> <page sortie> <dossier d'images> <description.json>` (mode d'emploi en tête du script). Publier ensuite la page ET les nouveaux fichiers du dossier d'images sous `img/` dans l'artefact. `fusion.py` garde les cartes-images d'un item quand on refait ses cartes.
- Dans la page : réglage « Images » (Avec / Sans / Seules) et « Sens » (Image → texte / Texte → image) en haut du panneau « Changer », gardés sur l'appareil ; `outils/iconographie.py` ajoute cela à la page (une seule fois).
- Dans l'application : chaque image est chiffrée à part (`flashcards/img/<empreinte>.bin` = iv de 12 octets puis AES-256-GCM, même clé que la page, le nom `<empreinte>` en donnée associée : un fichier renommé ou échangé est refusé). `pwa.js` ne rechiffre pas une image déjà en place, sauf si le JPEG fourni sous le même nom est différent. `notes_fc.js` remplace `imgSrc` pour la déchiffrer (au plus 40 images déchiffrées gardées en mémoire), et pré-charge toutes les images dans le cache pour le hors-connexion (au premier lancement puis à chaque retour du réseau ; il s'arrête s'il reste moins de 20 Mo de stockage) ; `sw.js` sert ces fichiers depuis le cache d'abord, et une mise en cache qui échoue (stockage plein) ne bloque ni l'image ni la mise à jour des cartes en ligne.
- À savoir : la première ouverture télécharge toutes les images (environ 200 Ko par image), aussi sur l'iPhone en données mobiles. Une image n'est jamais remplacée sous le même nom sur un appareil (cache par nom) : pour changer une image, repartir d'une nouvelle capture (nouveau nom), et retirer l'ancienne carte (`"supprimer": true` avec `image` ou avec `id`). Si le stockage de l'appareil est plein, les images non encore en cache et la dernière version des cartes ne sont disponibles qu'en ligne.
- Formats des captures : PNG, JPEG, WebP, TIFF (gris 16 bits ramené à 8 bits) ; HEIC seulement si `pillow_heif` est installé, sinon message « format non lu ».
- Test : `icono.js` (lancé par `maj_flashcards.sh` après les autres tests) ; il passe aussi quand la page n'a aucune image ou une seule. Il couvre iPad portrait et paysage, iPhone portrait et paysage, le retour du réseau et le stockage plein.

## Mise à jour immédiate, demandée depuis une autre conversation

Envoyer un message (`send_message`) à la conversation tableau de bord, c'est-à-dire la conversation rattachée à la tâche « MAJ Flashcards EDN » (champ `persistent_session_id`, via `list_triggers`) : elle fait la mise à jour et répond quand c'est en ligne. Ne pas lancer la tâche à la main depuis une autre conversation (`fire_trigger`) : le lancement peut partir dans une conversation neuve, sans le dépôt ni le mot de passe. Ne jamais envoyer le mot de passe.

## Les deux applications

- **Flashcards** : dossier `flashcards/`. Pas de révision espacée par jours, pas de mélange, « Revoir mes erreurs », manette, signalement avec motif, point par point, iconographie (images chiffrées).
- **BABA Infection** : racine du dépôt. Garde ses délais en jours. Mise à jour à la main : `build.py`, puis `pwa.js <dossier du site>`, tests `tn.js`, `tm.js`, `tp.js`, puis `data.json` à la racine.

## Conversations de création de cartes

Elles n'ont pas besoin du mot de passe : elles mettent les cartes dans l'artefact (méthode dans `SUIVI-FLASHCARDS.md`) et la tâche de nuit met l'application à jour. Elles tiennent `SUIVI-FLASHCARDS.md` à jour si elles peuvent pousser ; sinon elles donnent le texte à l'utilisatrice pour la conversation tableau de bord.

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
