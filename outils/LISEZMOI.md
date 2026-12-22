Fabrication de l'application (aucun contenu ni mot de passe ici).
1. Copier la page source dans `src.html`, avec `fonts.css` à côté et les scripts dans `tools/`.
2. `python3 tools/build.py` : version autonome, avec la manette et les notes.
3. Mettre le mot de passe dans `mot-de-passe.txt` et le `data.json` actuel dans le dossier du site (garde le même sel, donc les appareils restent déverrouillés).
4. `node tools/pwa.js <dossier du site>` : version chiffrée à publier à la racine du dépôt.
