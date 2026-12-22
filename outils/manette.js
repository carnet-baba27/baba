/* Manette : clavier Bluetooth (mode K) ou manette de jeu, boutons à apprendre dans Réglages */
(() => {
  const AD = window.mntAdapter, LS = AD ? AD.ls : 'baba_manette_v1';
  const esc = t => String(t).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const ACTIONS = [
    ['show', 'Voir le verso'], ['hide', 'Annuler / revenir au recto'],
    ['next', 'Carte suivante'], ['prev', 'Carte précédente'], ['ok', 'Juste'], ['mid', 'À revoir'], ['ko', 'Faux'], ['exit', 'Quitter le plein écran']
  ];
  const DEF_KEY = { ArrowRight:'next', ArrowLeft:'prev', ArrowDown:'show', ArrowUp:'hide', Escape:'exit', Digit1:'ko', Digit2:'mid', Digit3:'ok' };
  const DEF_PAD = { b15:'next', b14:'prev', b0:'show', b1:'hide', b9:'exit' };
  let map = {}, learning = null;
  try{ map = JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){}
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
    if(learning){
      for(const k in map) if(map[k].tok === tok) delete map[k];
      map[learning] = { tok, label }; learning = null; save(); render();
      return true;
    }
    for(const k in map) if(map[k].tok === tok) return run(k);
    return def && !map[def] ? run(def) : false;
  }

  document.addEventListener('keydown', e => {
    if(e.isComposing || (!learning && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
    const code = e.code || e.key;
    if(e.repeat){ if(isFs()) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    /* hors plein écran, les flèches non réglées gardent leur rôle habituel (défilement) */
    const label = e.key === ' ' ? 'Espace' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if(input('k:' + code, 'Touche ' + label, isFs() ? DEF_KEY[code] : null)){
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);

  const held = {};
  let looping = false;
  function pressed(p){
    const s = new Set();
    p.buttons.forEach((b, i) => { if(b.pressed || b.value > .5) s.add('b' + i); });
    p.axes.forEach((v, i) => {
      if(i < 4){ if(v > .6) s.add('a' + i + '+'); else if(v < -.6) s.add('a' + i + '-'); }
      else if(i === 9 && Math.abs(v) <= 1.01 && v !== 0) s.add('h' + v.toFixed(1));
    });
    return s;
  }
  function poll(){
    let any = false;
    for(const p of (navigator.getGamepads ? navigator.getGamepads() : [])){
      if(!p) continue;
      any = true;
      const now = pressed(p), old = held[p.index] || new Set();
      held[p.index] = now;
      for(const t of now) if(!old.has(t)) input('g:' + t, 'Bouton ' + t.replace(/^b/, ''), DEF_PAD[t]);
    }
    looping = any;
    if(any) requestAnimationFrame(poll);
  }
  const start = () => { if(!looping){ looping = true; requestAnimationFrame(poll); } };
  addEventListener('gamepadconnected', start);
  addEventListener('gamepaddisconnected', e => { delete held[e.gamepad.index]; });
  start();

  const st = document.createElement('style');
  st.textContent = '.mnt{border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin-bottom:16px;box-shadow:var(--shadow)}.mnt summary{font-weight:700;cursor:pointer}.mnt p{color:var(--ink-dim);font-size:14px;margin:10px 0}.mnt-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.mnt-row b{flex:1;font-weight:600}.mnt-row span{color:var(--ink-dim);font-size:13px}.mnt button{padding:8px 14px}';
  document.head.append(st);
  const box = document.createElement('details');
  box.className = 'mnt';
  if(AD) AD.place(box); else regList.before(box);
  function render(){
    const rows = ACTIONS.map(([k, l]) => `<div class="mnt-row"><b>${l}</b><span>${learning === k ? 'Appuyez sur la manette…' : map[k] ? esc(map[k].label) : 'Non réglé'}</span><button class="reg-mark" data-act="${k}">${learning === k ? 'Annuler' : 'Régler'}</button></div>`).join('');
    box.innerHTML = `<summary>Manette</summary><p>Touchez « Régler », puis appuyez sur le bouton voulu de la manette. Ce réglage reste sur cet appareil.</p>${rows}<div class="mnt-row"><b></b><button class="reg-mark" data-act="reset">Tout effacer</button></div>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if(!b) return;
    e.stopPropagation();
    if(b.dataset.act === 'reset'){ map = {}; learning = null; save(); }
    else learning = learning === b.dataset.act ? null : b.dataset.act;
    render();
  });
  document.querySelectorAll('.pagenav button').forEach(b => b.addEventListener('click', () => { if(learning){ learning = null; render(); } }));
  render();
})();
