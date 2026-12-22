Fabrication de l'application (aucun contenu ni mot de passe ici).
1. Copier la page source dans `src.html`, avec `fonts.css` à côté et les scripts dans `tools/`.
2. `python3 tools/build.py` : version autonome, avec la manette et les notes.
3. Mettre le mot de passe dans `mot-de-passe.txt` et le `data.json` actuel dans le dossier du site (garde le même sel, donc les appareils restent déverrouillés).
4. `node tools/pwa.js <dossier du site>` : version chiffrée à publier à la racine du dépôt.

Deuxième application, dans `flashcards/` : source dans `fc/src.html`, `fonts_fc.css` dans `fc/fonts.css`, puis `python3 tools/build_fc.py` et `node tools/pwa.js <dossier> flashcards`.

`maj_flashcards.sh <index.html> <fichier mot de passe>` fait tout pour Flashcards (fabrication, tests, chiffrement), puis il reste à noter la version de la source dans `version_flashcards.txt`, publier, et contrôler avec `BABA_DIR=<dossier du mot de passe> node live_fc.js <adresse>`.
