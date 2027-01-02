# Suivi des flashcards (application Flashcards EDN)

Ce document sert de mémoire. Une nouvelle conversation peut reprendre le travail en lisant ce fichier et `regle-flashcards.md` (même dossier).

Dernière mise à jour : 2 janvier 2027 (nouveau design : voir `PASSATION.md`).

## 1. Où sont les choses

- **Cartes** : dans l'artefact « Sensei », ex-« Flashcards EDN » (page unique, les cartes sont dans le bloc `<script id="data">`).
- **Fiches sources** : artefact « Sources Fiches EDN » (`sources/item-N.html`), sinon PDF fournis dans la conversation.
- **Application** : ce dépôt, dossier `flashcards/` (version chiffrée). Mise à jour automatique chaque dimanche soir, ou à la demande, à partir de l'artefact.
- **Règle de création des cartes** : `outils/regle-flashcards.md`. C'est la référence.
- **Outils** : `fusion.py` (remplace ou ajoute les cartes d'un item dans la page), `controle.js` (contrôle des cartes), `maj_flashcards.sh` (tests + fabrication de l'application), `pdf2txt.py` (PDF de fiche → texte balisé : gras, vert, étoiles), `ajout_images.py` (cartes-images « À regarder » : voir « Iconographie » dans `PASSATION.md`), `design.py` (présentation actuelle, avec `page_sensei.html`). `iconographie.py`, `essentiel_ensemble.py`, `mise_en_page.py` et `antibio.py` datent de l'ancienne page : ne plus s'en servir.

Aucune fiche, aucune carte en clair et aucun mot de passe ne doivent entrer dans ce dépôt.

## 2. Items déjà refaits avec la nouvelle règle

| Item | Sujet | Cartes | Source | Remarques |
|---|---|---|---|---|
| 245 | Insuffisance surrénale | 52 | Sources | Relu en détail par l'utilisatrice : sert de modèle de style |
| 315 | Leucémies aiguës | 56 | Sources | |
| 24 | Complications de la grossesse | 75 | Sources | |
| 318 | Leucémie lymphoïde chronique | 34 | Sources | Nouvel item |
| 319 | Lymphomes malins | 73 | Sources | Refait le 25/12/2026 après passage en vert d’une partie des lymphomes cutanés dans la fiche ; dont 5 pièges des annales ; + 12 cartes-images |
| 296 | Agranulocytose médicamenteuse | 45 | Sources | Nouvel item ; carbimazole mis en évidence ; familles de médicaments sans le détail des molécules |
| 212 | Hémogramme | 94 | Sources | Nouvel item ; dont 15 pièges |
| 213 | Anémie | 113 | Sources | Nouvel item ; dont 14 pièges |
| 214 | Thrombopénie | 92 | Sources | Nouvel item ; dont 6 pièges |
| 215 | Purpuras | 92 | Sources | Nouvel item ; dont 9 pièges |
| 216 | Syndrome hémorragique | 92 | Sources | Nouvel item ; dont 4 pièges |
| 217 | Syndrome mononucléosique | 35 | Sources | Refait ; dont 7 pièges ; rangé en Médecine interne |
| 220 | Adénopathie superficielle | 69 | Sources | Refait ; dont 7 pièges ; rangé en Médecine interne |
| 275 | Splénomégalie | 48 | Sources | Refait ; dont 7 pièges ; rangé en Médecine interne |
| 316 | Syndromes myélodysplasiques | 31 | Sources | Refait ; dont 6 pièges |
| 317 | Syndromes myéloprolifératifs | 40 | Sources | Nouvel item ; dont 2 pièges |
| 320 | Myélome multiple | 49 | Sources | Refait ; dont 5 pièges |
| Spécial hémato : ne pas confondre | Cartes transversales des 15 items d'hématologie | 47 | Sources | À sa demande : phénotypes et translocations dans le sens « marqueur ou anomalie → maladie », scores pronostiques avec leurs critères ; Placé comme « Essentiel » d'Hématologie (E-hemato) ; à tenir à jour si une fiche change |
| 241 | Goitre, nodules, cancers thyroïdiens | 52 | Sources | Fait le 28/12/2026 ; dont 2 pièges ; + 1 carte-image |
| 244 | Adénome hypophysaire | 61 | Sources | Nouvel item (28/12/2026) ; dont 3 pièges |
| 223 | Dyslipidémies | 74 | Sources | Nouvel item (28/12/2026) ; dont 8 pièges ; rangé en Endocrinologie |
| 250 | Dénutrition | 52 | Sources | Nouvel item (28/12/2026) ; dont 7 pièges ; sous-partie Nutrition |
| 251 | Amaigrissement | 53 | Sources | Nouvel item (28/12/2026) ; dont 5 pièges ; sous-partie Nutrition |
| Spécial endoc : ne pas confondre | Notions proches ou piégeuses, opposées deux à deux | 39 | Sources | E-endoc, « Essentiel » d'Endocrinologie. Cartes EN PLUS : ne jamais retirer des items ce qui y figure (demande explicite). Fiches 240 à 246, 255, 268, 124 |
| 357 | Péritonite aiguë | 36 | Sources | Refait le 02/01/2027 (fiche modifiée) ; dont 2 pièges ; + 6 situations d'antibiothérapie et 2 images gardées |
| 358 | Pancréatite aiguë | 42 | Sources | Refait le 02/01/2027 (fiche modifiée) ; dont 3 pièges |
| 354 | Syndrome occlusif | 59 | Sources | Nouveau (02/01/2027) ; dont 5 pièges |
| 356 | Appendicite | 42 | Sources | Nouvel item (02/01/2027) ; dont 4 pièges |
| 269 | Douleurs abdominales aiguës | 101 | Sources | Nouvel item (02/01/2027) ; dont 9 pièges ; fiche très longue |
| 272 | Ulcère gastrique et duodénal, gastrite | 54 | Sources | Nouvel item (02/01/2027) ; dont 5 pièges ; schémas d'éradication d'Helicobacter pylori gardés (molécules, durée), sans posologie ; sous-partie « Estomac et duodénum » |
| 219 | Pathologie du fer | 53 | Sources | Nouvel item (02/01/2027) ; dont 5 pièges ; rangé en Hématologie |
| 278 | Ictère | 64 | Sources | Nouvel item (02/01/2027) ; dont 6 pièges |
| 36 | Contraception | 57 | Sources | Nouvel item (02/01/2027) ; dont 4 pièges ; sous-partie « Contraception, IVG et fertilité » |
| 37 | IVG | 52 | Sources | Nouvel item (02/01/2027) ; dont 5 pièges |
| 38 | Infertilité du couple | 47 | Sources | Nouvel item (02/01/2027) |
| 39 | Assistance médicale à la procréation | 41 | Sources | Nouvel item (02/01/2027) ; dont 3 pièges |
| Essentiel soins palliatifs | Socle commun aux items 139 à 143 | 65 | PDF | Version complète (pas la version raccourcie) |
| 139 | Soins palliatifs : repères, organisation | 33 | PDF | Seulement ce qui est propre à l'item |
| 140 | Soins palliatifs : accompagnement, éthique | 19 | PDF | idem |
| 141 | Soins palliatifs : sédation, demande de mort | 12 | PDF | idem |
| 142 | Soins palliatifs en pédiatrie | 23 | PDF | idem |
| 143 | Soins palliatifs en réanimation | 16 | PDF | idem |

Tous les autres items ont encore leurs anciennes cartes (ancienne méthode).

## 3. Ce qui reste à faire

- **Hématologie** : terminée le 25 décembre 2026 (212 à 217, 220, 275, 296, 315 à 320, et le paquet « Spécial hémato »).
- **Endocrinologie** : 240, 242, 243, 246, 255 ont encore leurs anciennes cartes (fiches inchangées depuis le 25/12/2026) ; à refaire si elle le demande.
- **312, 313, 314** (tumeurs du sein, du testicule, de la vessie) : cartes de cours à créer (images « À regarder » déjà en place), fiches dans Sources (ils étaient classés par erreur en hématologie).
- **Autres items qui ont une fiche dans Sources** : à refaire matière par matière, à la demande.
- **Items sans fiche dans Sources** (PDF à demander) : 28, 134 à 138, 229, 158, 333, 338, 339, 188, 203, 205, 209, 226, 359, 360, 321 à 327, 329, 330, 152, 154, 157, 170, Essentiel métabo.
- Travailler par petits lots : la méthode consomme beaucoup.

## 4. Méthode pour un item

1. Récupérer la fiche (Sources, ou PDF → `pdf2txt.py`). Vérifier le vert et les marques « tombé ».
2. Rédiger les cartes selon `regle-flashcards.md` (un rédacteur).
3. Relecture contradictoire contre la fiche, puis correction (un relecteur-correcteur).
4. `fusion.py` pour mettre les cartes dans une copie de la page ; vérifier que seule la ligne des cartes a changé.
5. (Avant de finir : revérifier que la fiche n'a pas changé dans Sources. En convertissant une fiche HTML en texte, protéger les « < » non balisés, sinon du texte disparaît, comme pour la 320.) `maj_flashcards.sh` (tous les tests doivent passer), mise à jour de l'artefact, puis commit et push de l'application ; vérifier la version en ligne.
6. Ne jamais lancer de passage « raccourcir » en bloc sur des cartes que l'utilisatrice n'a pas lues : il retire des informations qui comptent.

## 5. Préférences de l'utilisatrice (résumé ; le détail est dans la règle)

- Une flashcard n'est pas la fiche : révision rapide du soir, le fait à retenir, peu de mots par ligne. Mais on ne retire pas d'information utile pour gagner des mots (ex. pourcentages des trajectoires de fin de vie : à garder).
- Pas d'explication, pas d'évidence, pas de redite d'une carte à l'autre, pas de détail « too much » (tableaux de pharmacologie, molécules par classe, classifications fines), sauf si marqué tombé.
- Deux idées différentes = deux lignes, ou deux cartes.
- Tout ce qui est marqué tombé (★, ECN, ●) a sa carte. Une marque sur un titre de partie ne force pas une carte par paragraphe.
- Rang A et rang B : aucune différence. Encadré d'alerte = désaccord entre sources, pas une priorité.
- Listes d'étiologies, clinique, facteurs de risque, contre-indications, complications, effets indésirables : complètes, même longues.
- Jamais de posologie. Antibiothérapie d'infectiologie : depuis le 25/12/2026, les situations de BABA Infection sont dans Sensei, dans leurs items, parties « Antibiothérapie · … » (source « BABA Infection »), sans posologies (durées, dose unique et volumes de remplissage gardés) ; colorations, vecteurs et effets indésirables des antibiotiques dans l'item sans numéro « Repères : colorations et vecteurs » (E-reperes, Infectiologie). Pas d'onglet à part (refusé par l'utilisatrice) : un réglage « Antibiothérapie : Avec / Seule » dans « Changer » (`antibio.py`, test `atb.js`). `fusion.py` garde ces cartes quand on refait un item. Non repris, sans intérêt pour elle : liste des germes avec leurs antibiotiques, Bestiaire. BABA Infection sera supprimée seulement après son accord.
- Vert = hors sujet, jamais de carte. Rien qui ne soit dans la fiche.
- Ordre de la fiche, pas de mélange.
- Jamais de carte « quelles affirmations sont fausses ? » ni de ligne « X = faux » : écrire le vrai en positif. Les pièges utiles prennent la forme d'une situation clinique → conduite (appréciées, non comptées dans le total).
- Abréviations : AEG, N, TT, DA, PdC, ++, ↑ ↓ →. Aussi FDR, ATCD. Les maladies s'écrivent en entier (pas HPN, TE…), sauf sigles connus (SMP, LH, MAT, PTT, LLC… : liste dans la règle), et rien n'est écrit deux fois dans une même carte : règle 13 b bis et 13 b ter. Réponses rangées en pastilles et sous-pastilles : 13 b quater. Appliqué à toute l'hématologie le 27/12/2026 ; pas encore aux autres matières.
- Regrouper par appareil sur une ligne, sans écrire le nom du groupe.
- Soins palliatifs : l'Essentiel porte les notions communes ; en cas de contradiction, l'Essentiel l'emporte ; les items ne gardent que leurs particularités. Révision : « Essentiel, puis tous les items ».
- Pour ajuster : l'utilisatrice signale les cartes dans l'application (« En trop », « Trop chargée », « Incomplète ») ou les commente en conversation ; on corrige carte par carte.

## 6. Points en attente de sa réponse

- 318 : suivi sans traitement, « annuel » (cours) ou « tous les 6 mois » (annales) : les deux sont sur la carte.
- 245 : délai « HSHC en moins de 15 min » gardé (délai, pas dose) ; doses « exigibles » retirées.
- 142 : carte « LAT chez un nouveau-né, parents opposés » gardée dans l'item, en tension avec l'Essentiel.
- 319 (à vérifier dans la fiche) : LH « cancer le plus fréquent chez les moins de 40 ans » ; IPI noté « age adjusted » alors que la liste (avec âge et sites extra-ganglionnaires) est celle de l'IPI classique ; « 70 % » attribué à la forme scléronodulaire ; deux formulations de « E » (Ann Arbor), toutes deux gardées.
- Hématologie, contradictions entre fiches ou dans une fiche : score de CIVD « > 5 » ou « ≥ 5 » (216, carte : ≥ 5) ; myélofibrose après TE ≥ 20 ans ou 10 à 20 ans (317) ; vaccin pneumocoque, deux schémas (275) ; IEC contre-indiqué toujours ou si déshydraté (320).
- DRESS : tranché par l'utilisatrice, **2 à 6 semaines** sur toutes les cartes (la fiche 220 dit encore 9 à 15 jours : ne pas reprendre ce délai).
- Endocrinologie, contradictions entre fiches : cortisol de 8 h qui élimine l'insuffisance corticotrope, > 135 ng/ml (244) ou > 180 ng/ml (245 ; retenu dans le Spécial endoc) ; antithyroïdiens et grossesse, contre-indiqués (241) ou faible dose possible (242) ; Bethesda 5-6, « lobectomie ou thyroïdectomie subtotale » (241) ; échographie du Hashimoto, homogène (241) ou hétérogène (243).
- Digestif, contradictions dans les fiches : CRP de l'appendicite > 8 ou > 10 mg/L (356, carte : 8) ; retard de méconium > 48 h ou > 24 h (354) ; AINS après ulcère « interdits même avec IPP » ou IPP préventif si arrêt impossible (272) ; SIRS à 38,3 °C (357) ou 38 °C (358) ; invagination 2 mois à 2 ans ou 10-18 mois (269).
- Fiches 219, 278, 36 à 39, points douteux : 219 « TCMH < 32 % » (unité), insuffisance surrénale centrale ou périphérique dans l'hémochromatose ; 278 Gilbert classé dans les hépatites cholestatiques ; 36 tabac après 35 ans en contre-indication relative ou absolue, cyprotérone « à activité androgénique », oubli de désogestrel 6 h ou 12 h ; 38 « TESE non réalisée si AZFc » (classiquement AZFa et AZFb), tératospermie « > 30 % ».
- 213 : « PUVAthérapie » du nouveau-né ictérique dans la fiche, « photothérapie » sur la carte (seul écart volontaire).
- BABA Infection : cinq situations de neutropénie fébrile ajoutées d'après la fiche 296 ; deux recoupent des cartes existantes avec une nuance.
