#!/bin/bash
# Fabrique et teste la version chiffrée de Flashcards. Ne publie rien.
# usage : maj_flashcards.sh <index.html de l'artefact> <fichier du mot de passe> [dossier des images de l'artefact (img/)]
# Le dossier d'images contient les <empreinte>.jpg cités par la page ; seules celles qui ne sont pas encore chiffrées
# dans flashcards/img/ sont nécessaires. Tout est fabriqué et testé dans une copie : en cas d'échec, rien n'est modifié.
set -euo pipefail
ICI=$(cd "$(dirname "$0")" && pwd); DEPOT=$(dirname "$ICI")
IMG=""; [ -n "${3:-}" ] && IMG=$(cd "$3" && pwd)
[ -f "$1" ] || { echo "Page introuvable : $1"; exit 1; }
PAGE=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
[ -s "$2" ] || { echo "Fichier du mot de passe introuvable ou vide : $2"; exit 1; }
MDP=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
mkdir -p "$W/tools" "$W/fc"
cp "$ICI"/*.py "$ICI"/*.js "$W/tools/"; cp "$ICI/page_sensei.html" "$W/tools/"; cp "$ICI/fonts_fc.css" "$W/fc/fonts.css"
cp "$PAGE" "$W/fc/src.html"; cp "$MDP" "$W/mot-de-passe.txt"
export BABA_DIR="$W"; cd "$W"
python3 tools/build_fc.py
cp -R "$DEPOT/flashcards" "$W/site"
timeout 55 node tools/tf.js 'iPad (gen 7)' & A=$!
timeout 55 node tools/tf.js 'iPhone 13' & B=$!
timeout 55 node tools/rl.js 0/3 & C=$!
timeout 55 node tools/rl.js 1/3 & C2=$!
timeout 55 node tools/rl.js 2/3 & C3=$!
timeout 55 node tools/opt.js & F=$!
timeout 55 node tools/notions.js & G=$!
# version chiffrée (page + images) dans la copie
timeout 40 node tools/pwa.js "$W/site" flashcards ${IMG:+"$IMG"} & H=$!
R=0; wait $A || R=1; wait $B || R=1; wait $C || R=1; wait $C2 || R=1; wait $C3 || R=1; wait $F || R=1; wait $G || R=1; wait $H || R=1
# test de l'iconographie sur la copie chiffrée, après les autres (moins de charge en même temps)
[ $R = 0 ] && { timeout 150 node tools/icono.js "$W/site" || R=1; }
# deuxième vague : le reste, en même temps
[ $R = 0 ] && {
  timeout 90 node tools/sel.js & A=$!
  timeout 60 node tools/atb.js & B=$!
  timeout 60 node tools/parcours.js & C=$!
  timeout 60 node tools/opt.js 'iPhone 13' & E=$!
  timeout 60 node tools/geste.js & F=$!
  wait $A || R=1; wait $B || R=1; wait $C || R=1; wait $E || R=1; wait $F || R=1; }
[ $R = 0 ] || { echo 'TESTS EN ECHEC : rien n’est modifié.'; exit 1; }
! grep -rqF "$(cat "$MDP")" "$W/site" "$ICI" || { echo 'MOT DE PASSE EN CLAIR : rien n’est modifié.'; exit 1; }
rm -rf "$DEPOT/flashcards/img"; cp -R "$W/site/." "$DEPOT/flashcards/"
! grep -rqF "$(cat "$MDP")" --exclude-dir=.git "$DEPOT" || { echo 'MOT DE PASSE EN CLAIR DANS LE DEPOT'; exit 1; }
echo 'PRET A PUBLIER'
