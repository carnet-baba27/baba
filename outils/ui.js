/* gestes communs des tests sur la page de choix de Sensei (matières → sous-thèmes et items → Réglages → Réviser).
   Un clic passe par la vraie page : rien n'est changé par le code. */
module.exports=p=>{const u={
  E:(f,a)=>p.evaluate(f,a),len:()=>p.evaluate(()=>deck.length),
  coche:(k,x)=>p.getAttribute(`#filters [data-k="${k}"][data-x="${x}"]`,'aria-pressed'),
  /* ouvre une matière (ou un groupe de « Mes notions ») */
  async matiere(id){await u.reglages(false);if(await p.getAttribute('#band','aria-expanded')!=='true')await p.click('#band');await p.click(`#filters [data-k="th"][data-x="${id}"]`)},
  /* touche une ligne : item, sous-thème ('sub') ou « Tous les items » ('tous','') */
  async ligne(k,x){await u.reglages(false);await p.click(`#filters [data-k="${k}"][data-x="${x}"]`)},
  async rien(){await u.reglages(false);if(await p.isVisible('#raz'))await p.click('#raz')},
  /* ne garde que ces items */
  async seul(...ns){await u.rien();for(const n of ns)await u.ligne('it',n)},
  async tous(){await u.rien();await u.ligne('tous','')},
  async reglages(o){if(await p.isVisible('#reg')!==o)await p.click('#rg')},
  /* réglage de la feuille : ab, ic, sens, st, sec */
  async regle(k,v){await u.reglages(true);if(k==='sec'&&await p.getAttribute('#partie','aria-expanded')!=='true')await p.click('#partie');await p.click(`#reg [data-k="${k}"][data-x="${v}"]`)},
  /* bouton ou bloc de la feuille : points, btn, .mnt summary, #signalees summary */
  async dansReglages(s){await u.reglages(true);await p.click('#reg '+s)},
  async reviser(){await u.reglages(false);await p.click('#openfs')},
  async quitter(){if(!await p.evaluate(()=>document.getElementById('fs').hidden))await p.click('#fsx')}};return u};
