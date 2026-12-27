/* Manette : clavier Bluetooth (mode K) ou manette de jeu, boutons à apprendre dans Réglages */
(() => {
  const AD = window.mntAdapter, LS = AD ? AD.ls : 'baba_manette_v1';
  const esc = t => String(t).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const ACTIONS = [
    ['show', 'Voir le verso'], ['hide', 'Annuler / revenir au recto'],
    ['next', 'Carte suivante'], ['prev', 'Carte précédente'], ['ok', 'Juste'], ['mid', 'À revoir'], ['ko', 'Faux'], ...(AD && AD.extra || []), ['exit', 'Quitter le plein écran']
  ].filter(([k]) => !(AD && AD.sans || []).includes(k)).map(([k, l]) => [k, AD && AD.noms && AD.noms[k] || l]);
  const DEF_KEY = { ArrowRight:'next', ArrowLeft:'prev', ArrowDown:'show', ArrowUp:'hide', Escape:'exit', Digit1:'ko', Digit2:'mid', Digit3:'ok' };
  const DEF_PAD = { b15:'next', b14:'prev', b0:'show', b1:'hide', b9:'exit' };
  let map = {}, learning = null;
  try{ map = JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){}
  /* action retirée : son bouton redevient libre (ou sert à « À revoir » s'il n'y en avait pas d'autre) */
  for(const k of AD && AD.sans || []){ if(k === 'mid' && map.mid && !map.ko) map.ko = map.mid; delete map[k]; for(const c in DEF_KEY) if(DEF_KEY[c] === k) delete DEF_KEY[c]; }
  const save = () => { try{ localStorage.setItem(LS, JSON.stringify(map)); }catch(e){} };
  const $ = id => document.getElementById(id);
  const isFs = () => AD ? AD.isFs() : fsS.classList.contains('open');

  const PAGES = {
    'page-situations': ['cardS','nextCardS','prevCardS','flashViewS'], 'page-gram': ['cardG','nextCardG','prevCardG'],
    'page-vect': ['cardV','nextCardV','prevCardV'], 'page-abx': ['card','nextCard','prevCard','flashView']
  };
  const NOTE = ['ok', 'mid', 'ko'];
  function run(a){
    if(AD) return AD.run(a);
    if(isFs()){
      if(a === 'next') fsGo(1);
      else if(a === 'prev') fsGo(-1);
      else if(a === 'exit') closeFsS();
      else if(NOTE.includes(a)) babaNotes.grade(a);
      else if((a === 'show') !== fsFlipped) fsAct('flip');
      else if(a === 'hide') babaNotes.undo();
      return true;
    }
    const page = document.querySelector('.page.active'), ids = page && PAGES[page.id];
    if(!ids || a === 'exit' || !$(ids[0]).offsetParent) return false;
    if(a === 'next') $(ids[1]).click();
    else if(a === 'prev') $(ids[2]).click();
    else if(NOTE.includes(a)){ if(page.id === 'page-situations') babaNotes.grade(a); }
    else if((a === 'show') !== $(ids[0]).classList.contains('flipped')) $(ids[0]).click();
    else if(a === 'hide' && page.id === 'page-situations') babaNotes.undo();
    return true;
  }
  /* renvoie true si le bouton a servi */
  function input(tok, label, def){
    if(learning && (isFs() || !box.open || !box.offsetParent)){ learning = null; render(); }
    if(learning){
      for(const k in map) if(map[k].tok === tok) delete map[k];
      map[learning] = { tok, label }; learning = null; save(); render();
      return true;
    }
    for(const k in map) if(map[k].tok === tok) return run(k);
    return def && !map[def] ? run(def) : false;
  }

  /* journal pour comprendre une manette qui ne répond plus */
  let journal = [], dernier = Date.now();
  try{ journal = JSON.parse(localStorage.getItem(LS + '_diag')) || []; }catch(e){}
  const note = t => { journal.push(new Date().toLocaleTimeString('fr-FR') + ' ' + t); journal = journal.slice(-60); try{ localStorage.setItem(LS + '_diag', JSON.stringify(journal)); }catch(e){} };
  const signal = t => { const s = Math.round((Date.now() - dernier) / 1000); if(s >= 5) note(t + ' reçu après ' + s + ' s'); dernier = Date.now(); };

  /* l'iPad n'envoie les touches qu'à une page dont un élément a le focus : en garder un en plein écran */
  const kf = document.createElement('input');
  kf.id = 'mntFocus'; kf.readOnly = true; kf.tabIndex = -1;
  kf.setAttribute('inputmode', 'none'); kf.setAttribute('aria-hidden', 'true'); kf.autocomplete = 'off';
  kf.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none;font-size:16px';
  const fsEl = $(AD ? 'fs' : 'fsS');
  fsEl.append(kf);
  const texte = el => el && el !== kf && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  function garder(){
    if(!isFs() || document.hidden || texte(document.activeElement)) return;
    if(document.activeElement !== kf){ kf.focus({ preventScroll: true }); garde = Date.now(); }
    else if(Date.now() - dernier > 4000 && Date.now() - garde > 4000){ garde = Date.now(); kf.blur(); kf.focus({ preventScroll: true }); }
  }
  let garde = 0;
  setInterval(garder, 1000);
  fsEl.addEventListener('click', garder);
  addEventListener('focus', () => { garder(); });
  addEventListener('blur', () => { if(isFs()) note('page : focus perdu'); });
  document.addEventListener('visibilitychange', () => { note(document.hidden ? 'page masquée' : 'page affichée'); garder(); });

  const bas = {}; /* dernière fois que chaque touche a été reçue */
  function touche(e){
    const code = e.code || e.key;
    /* hors plein écran, les flèches non réglées gardent leur rôle habituel (défilement) */
    const label = e.key === ' ' ? 'Espace' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    signal('Touche ' + label);
    return input('k:' + code, 'Touche ' + label, isFs() ? DEF_KEY[code] : null);
  }
  document.addEventListener('keydown', e => {
    if(e.isComposing || (!learning && texte(e.target))) return;
    const code = e.code || e.key, avant = bas[code] || 0;
    bas[code] = Date.now();
    /* une vraie répétition suit de près ; sinon le relâchement précédent s'est perdu et c'est un nouvel appui */
    if(e.repeat && Date.now() - avant < 1000){ if(isFs()) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if(e.repeat) note('appui pris pour une répétition, rattrapé');
    if(touche(e)){ e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('keyup', e => {
    const code = e.code || e.key, vu = bas[code];
    delete bas[code];
    if(vu || learning || !isFs() || texte(e.target)) return;
    note('appui manqué, rattrapé au relâchement'); touche(e);
  }, true);

  const held = {};
  function pressed(p){
    const s = new Set();
    p.buttons.forEach((b, i) => { if(b.pressed || b.value > .5) s.add('b' + i); });
    p.axes.forEach((v, i) => {
      if(i < 4){ if(v > .6) s.add('a' + i + '+'); else if(v < -.6) s.add('a' + i + '-'); }
      else if(i === 9 && Math.abs(v) <= 1.01 && v !== 0) s.add('h' + v.toFixed(1));
    });
    return s;
  }
  /* ne jamais arrêter d'écouter, même si la manette disparaît un moment */
  let minuteur = 0;
  function poll(){
    clearTimeout(minuteur);
    let any = false;
    try{
      const vus = new Set();
      for(const p of (navigator.getGamepads ? navigator.getGamepads() : [])){
        if(!p || p.connected === false) continue;
        any = true; vus.add(String(p.index));
        const now = pressed(p), old = held[p.index] || new Set();
        held[p.index] = now;
        for(const t of now) if(!old.has(t)){ const l = 'Bouton ' + t.replace(/^b/, ''); signal(l); input('g:' + t, l, DEF_PAD[t]); }
      }
      for(const k in held) if(!vus.has(k)) delete held[k];
    }catch(e){ note('erreur manette : ' + e.message); }
    minuteur = setTimeout(poll, any ? 16 : 300);
  }
  addEventListener('gamepadconnected', () => { note('manette de jeu connectée'); poll(); });
  addEventListener('gamepaddisconnected', () => note('manette de jeu déconnectée'));
  poll();

  const st = document.createElement('style');
  st.textContent = '.mnt{border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin-bottom:16px;box-shadow:var(--shadow)}.mnt summary{font-weight:700;cursor:pointer}.mnt p{color:var(--ink-dim);font-size:14px;margin:10px 0}.mnt-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.mnt-row b{flex:1;font-weight:600}.mnt-row span{color:var(--ink-dim);font-size:13px}.mnt button{padding:8px 14px}';
  document.head.append(st);
  const box = document.createElement('details');
  box.className = 'mnt';
  if(AD) AD.place(box); else regList.before(box);
  function render(){
    const rows = ACTIONS.map(([k, l]) => `<div class="mnt-row"><b>${l}</b><span>${learning === k ? 'Appuyez sur la manette…' : map[k] ? esc(map[k].label) : 'Non réglé'}</span><button class="reg-mark" data-act="${k}">${learning === k ? 'Annuler' : 'Régler'}</button></div>`).join('');
    box.innerHTML = `<summary>Manette</summary><p>Touchez « Régler », puis appuyez sur le bouton voulu de la manette. Ce réglage reste sur cet appareil.</p>${rows}<div class="mnt-row"><b></b><button class="reg-mark" data-act="diag">Copier le diagnostic</button><button class="reg-mark" data-act="reset">Tout effacer</button></div>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if(!b) return;
    e.stopPropagation();
    if(b.dataset.act === 'diag'){
      const t = journal.join('\n') || 'Rien à signaler';
      navigator.clipboard ? navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copié ✓'; }, () => prompt('Copiez ce texte', t)) : prompt('Copiez ce texte', t);
      return;
    }
    if(b.dataset.act === 'reset'){ map = {}; learning = null; save(); }
    else learning = learning === b.dataset.act ? null : b.dataset.act;
    render();
  });
  document.querySelectorAll('.pagenav button').forEach(b => b.addEventListener('click', () => { if(learning){ learning = null; render(); } }));
  render();
})();
