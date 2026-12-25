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
2. Sinon, récupérer `index.html` de l'artefact dans un dossier de travail.
3. Si la page n'a plus la nouvelle présentation (pas de `id="pan"`), l'appliquer à la copie de travail : `python3 -I outils/mise_en_page.py <entrée> <sortie>`, puis `python3 -I outils/essentiel_ensemble.py <entrée> <sortie>` ; le signaler, sans modifier l'artefact.
4. `bash outils/maj_flashcards.sh <index.html> <fichier du mot de passe>`. Si un test échoue parce que la page a changé, corriger les scripts sans affaiblir les tests ; sinon ne rien publier et l'expliquer.
5. Écrire la version dans `outils/version_flashcards.txt`, vérifier l'absence de secrets, commit, push.
6. Attendre que `https://<site>/flashcards/data.json` soit identique au fichier local, puis `node outils/live_fc.js <adresse du site>/flashcards/`.
7. `node outils/controle.js <index.html> <dossier local hors dépôt>` : le détail reste hors du dépôt.
8. Répondre en français simple : cartes et items avant/après, items ajoutés, problèmes ; le contrôle seulement s'il y a du nouveau.

## Mise à jour immédiate, demandée depuis une autre conversation

Envoyer un message (`send_message`) à la conversation tableau de bord, c'est-à-dire la conversation rattachée à la tâche « MAJ Flashcards EDN » (champ `persistent_session_id`, via `list_triggers`) : elle fait la mise à jour et répond quand c'est en ligne. Ne pas lancer la tâche à la main depuis une autre conversation (`fire_trigger`) : le lancement peut partir dans une conversation neuve, sans le dépôt ni le mot de passe. Ne jamais envoyer le mot de passe.

## Les deux applications

- **Flashcards** : dossier `flashcards/`. Pas de révision espacée par jours, pas de mélange, « Revoir mes erreurs », manette, signalement avec motif, point par point.
- **BABA Infection** : racine du dépôt. Garde ses délais en jours. Mise à jour à la main : `build.py`, puis `pwa.js <dossier du site>`, tests `tn.js`, `tm.js`, `tp.js`, puis `data.json` à la racine.

## Conversations de création de cartes

Elles n'ont pas besoin du mot de passe : elles mettent les cartes dans l'artefact (méthode dans `SUIVI-FLASHCARDS.md`) et la tâche de nuit met l'application à jour. Elles tiennent `SUIVI-FLASHCARDS.md` à jour si elles peuvent pousser ; sinon elles donnent le texte à l'utilisatrice pour la conversation tableau de bord.
