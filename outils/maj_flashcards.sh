#!/bin/bash
# Fabrique et teste la version chiffrée de Flashcards. Ne publie rien.
# usage : maj_flashcards.sh <index.html de l'artefact> <fichier du mot de passe>
set -euo pipefail
ICI=$(cd "$(dirname "$0")" && pwd); DEPOT=$(dirname "$ICI")
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
mkdir -p "$W/tools" "$W/fc"
cp "$ICI"/*.py "$ICI"/*.js "$W/tools/"; cp "$ICI/fonts_fc.css" "$W/fc/fonts.css"
cp "$1" "$W/fc/src.html"; cp "$2" "$W/mot-de-passe.txt"
export BABA_DIR="$W"; cd "$W"
python3 tools/build_fc.py
timeout 55 node tools/tf.js 'iPad (gen 7)' & A=$!
timeout 55 node tools/tf.js 'iPhone 13' & B=$!
timeout 55 node tools/rl.js 0/3 & C=$!
timeout 55 node tools/rl.js 1/3 & C2=$!
timeout 55 node tools/rl.js 2/3 & C3=$!
timeout 55 node tools/sel.js & E=$!
timeout 55 node tools/opt.js & F=$!
timeout 55 node tools/notions.js & G=$!
R=0; wait $A || R=1; wait $B || R=1; wait $C || R=1; wait $C2 || R=1; wait $C3 || R=1; wait $E || R=1; wait $F || R=1; wait $G || R=1
[ $R = 0 ] || { echo 'TESTS EN ECHEC : rien n’est modifié.'; exit 1; }
node tools/pwa.js "$DEPOT/flashcards" flashcards
! grep -rqF "$(cat "$2")" --exclude-dir=.git "$DEPOT" || { echo 'MOT DE PASSE EN CLAIR DANS LE DEPOT'; exit 1; }
echo 'PRET A PUBLIER'
