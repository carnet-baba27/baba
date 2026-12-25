# Suivi des flashcards (application Flashcards EDN)

Ce document sert de mémoire. Une nouvelle conversation peut reprendre le travail en lisant ce fichier et `regle-flashcards.md` (même dossier).

Dernière mise à jour : 25 décembre 2026.

## 1. Où sont les choses

- **Cartes** : dans l'artefact « Flashcards EDN » (page unique, les cartes sont dans le bloc `<script id="data">`).
- **Fiches sources** : artefact « Sources Fiches EDN » (`sources/item-N.html`), sinon PDF fournis dans la conversation.
- **Application** : ce dépôt, dossier `flashcards/` (version chiffrée). Mise à jour automatique chaque nuit à partir de l'artefact.
- **Règle de création des cartes** : `outils/regle-flashcards.md`. C'est la référence.
- **Outils** : `fusion.py` (remplace ou ajoute les cartes d'un item dans la page), `controle.js` (contrôle des cartes), `maj_flashcards.sh` (tests + fabrication de l'application), `pdf2txt.py` (PDF de fiche → texte balisé : gras, vert, étoiles), `essentiel_ensemble.py` et `mise_en_page.py` (présentation de la page, à réappliquer seulement si une autre conversation a réécrit la page).

Aucune fiche, aucune carte en clair et aucun mot de passe ne doivent entrer dans ce dépôt.

## 2. Items déjà refaits avec la nouvelle règle

| Item | Sujet | Cartes | Source | Remarques |
|---|---|---|---|---|
| 245 | Insuffisance surrénale | 52 | Sources | Relu en détail par l'utilisatrice : sert de modèle de style |
| 315 | Leucémies aiguës | 56 | Sources | |
| 24 | Complications de la grossesse | 75 | Sources | |
| 318 | Leucémie lymphoïde chronique | 34 | Sources | Nouvel item |
| 319 | Lymphomes malins | 77 | Sources | Nouvel item ; dont 5 pièges des annales |
| 296 | Agranulocytose médicamenteuse | 45 | Sources | Nouvel item ; carbimazole mis en évidence ; familles de médicaments sans le détail des molécules |
| Essentiel soins palliatifs | Socle commun aux items 139 à 143 | 65 | PDF | Version complète (pas la version raccourcie) |
| 139 | Soins palliatifs : repères, organisation | 33 | PDF | Seulement ce qui est propre à l'item |
| 140 | Soins palliatifs : accompagnement, éthique | 19 | PDF | idem |
| 141 | Soins palliatifs : sédation, demande de mort | 12 | PDF | idem |
| 142 | Soins palliatifs en pédiatrie | 23 | PDF | idem |
| 143 | Soins palliatifs en réanimation | 16 | PDF | idem |

Tous les autres items ont encore leurs anciennes cartes (ancienne méthode).

## 3. Ce qui reste à faire

- **Hématologie** (fiches dans Sources) : refaire 217, 220, 275, 316, 320 ; créer 212, 213, 214, 215, 216, 312, 313, 314, 317 (319 fait). Puis un paquet « Spécial hémato : ne pas confondre » (une carte par question transversale, une ligne par maladie : examen du diagnostic, score, etc. ; uniquement ce qui est dans les fiches ; rien d'écrit en négatif).
- **Autres items qui ont une fiche dans Sources** : à refaire matière par matière, à la demande.
- **Items sans fiche dans Sources** (PDF à demander) : 28, 134 à 138, 229, 158, 333, 338, 339, 188, 203, 205, 209, 226, 359, 360, 321 à 327, 329, 330, 152, 154, 157, 170, Essentiel métabo.
- Travailler par petits lots : la méthode consomme beaucoup.

## 4. Méthode pour un item

1. Récupérer la fiche (Sources, ou PDF → `pdf2txt.py`). Vérifier le vert et les marques « tombé ».
2. Rédiger les cartes selon `regle-flashcards.md` (un rédacteur).
3. Relecture contradictoire contre la fiche, puis correction (un relecteur-correcteur).
4. `fusion.py` pour mettre les cartes dans une copie de la page ; vérifier que seule la ligne des cartes a changé.
5. `maj_flashcards.sh` (tous les tests doivent passer), mise à jour de l'artefact, puis commit et push de l'application ; vérifier la version en ligne.
6. Ne jamais lancer de passage « raccourcir » en bloc sur des cartes que l'utilisatrice n'a pas lues : il retire des informations qui comptent.

## 5. Préférences de l'utilisatrice (résumé ; le détail est dans la règle)

- Une flashcard n'est pas la fiche : révision rapide du soir, le fait à retenir, peu de mots par ligne. Mais on ne retire pas d'information utile pour gagner des mots (ex. pourcentages des trajectoires de fin de vie : à garder).
- Pas d'explication, pas d'évidence, pas de redite d'une carte à l'autre, pas de détail « too much » (tableaux de pharmacologie, molécules par classe, classifications fines), sauf si marqué tombé.
- Deux idées différentes = deux lignes, ou deux cartes.
- Tout ce qui est marqué tombé (★, ECN, ●) a sa carte. Une marque sur un titre de partie ne force pas une carte par paragraphe.
- Rang A et rang B : aucune différence. Encadré d'alerte = désaccord entre sources, pas une priorité.
- Listes d'étiologies, clinique, facteurs de risque, contre-indications, complications, effets indésirables : complètes, même longues.
- Jamais de posologie. Antibiothérapie d'infectiologie : dans l'application BABA Infection, pas ici (exception gardée : carte d'antibiothérapie de l'item 296).
- Vert = hors sujet, jamais de carte. Rien qui ne soit dans la fiche.
- Ordre de la fiche, pas de mélange.
- Jamais de carte « quelles affirmations sont fausses ? » ni de ligne « X = faux » : écrire le vrai en positif. Les pièges utiles prennent la forme d'une situation clinique → conduite (appréciées, non comptées dans le total).
- Abréviations : AEG, N, TT, DA, PdC, ++, ↑ ↓ →.
- Regrouper par appareil sur une ligne, sans écrire le nom du groupe.
- Soins palliatifs : l'Essentiel porte les notions communes ; en cas de contradiction, l'Essentiel l'emporte ; les items ne gardent que leurs particularités. Révision : « Essentiel, puis tous les items ».
- Pour ajuster : l'utilisatrice signale les cartes dans l'application (« En trop », « Trop chargée », « Incomplète ») ou les commente en conversation ; on corrige carte par carte.

## 6. Points en attente de sa réponse

- 318 : suivi sans traitement, « annuel » (cours) ou « tous les 6 mois » (annales) : les deux sont sur la carte.
- 245 : délai « HSHC en moins de 15 min » gardé (délai, pas dose) ; doses « exigibles » retirées.
- 142 : carte « LAT chez un nouveau-né, parents opposés » gardée dans l'item, en tension avec l'Essentiel.
- 319 (à vérifier dans la fiche) : LH « cancer le plus fréquent chez les moins de 40 ans » ; IPI noté « age adjusted » alors que la liste (avec âge et sites extra-ganglionnaires) est celle de l'IPI classique ; « 70 % » attribué à la forme scléronodulaire ; deux formulations de « E » (Ann Arbor), toutes deux gardées.
- BABA Infection : cinq situations de neutropénie fébrile ajoutées d'après la fiche 296 ; deux recoupent des cartes existantes avec une nuance.
