/* Notes juste / à revoir / faux et révision espacée des situations cliniques */
(() => {
  const LS = 'baba_notes_v1', NEUVES = 20, { today, compute, delai } = SR;
  let notes = {}, hist = [], review = false;
  try{ notes = JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){}
  const save = () => { try{ localStorage.setItem(LS, JSON.stringify(notes)); }catch(e){} };
  const $ = id => document.getElementById(id);
  const key = c => c.group + '|' + c.situation;
  const isFs = () => fsS.classList.contains('open');
  const flipped = () => isFs() ? fsFlipped : cardS.classList.contains('flipped');

  function show(verso){
    if(isFs()){ fsFlipped = verso; renderFsS(); }
    renderCardS();
    cardS.classList.toggle('flipped', !isFs() && verso);
    refresh();
  }
  function grade(g){
    const c = deckS[idxS];
    if(!c || !flipped()) return false;
    const k = key(c), h = { k, old: notes[k], deck: deckS, idx: idxS };
    notes[k] = compute(notes[k], g); save();
    if(review){
      deckS = deckS.slice(); deckS.splice(idxS, 1);
      if(g === 'ko') deckS.splice(Math.min(idxS + 5, deckS.length), 0, c);
      if(idxS >= deckS.length) idxS = 0;
    } else idxS = (idxS + 1) % deckS.length;
    h.after = deckS; hist.push(h);
    show(false);
    return true;
  }
  function undo(){
    const h = hist[hist.length - 1];
    if(!h || h.after !== deckS){ hist = []; return false; }
    hist.pop();
    if(h.old) notes[h.k] = h.old; else delete notes[h.k];
    save(); deckS = h.deck; idxS = h.idx; show(true);
    return true;
  }

  const mix = shuffle;
  function dueList(){
    const t = today(), all = computeDeckS();
    const vues = Object.values(notes).filter(n => n.day === t && n.neuf).length;
    return mix(all.filter(c => notes[key(c)] && notes[key(c)].due <= t))
      .concat(mix(all.filter(c => !notes[key(c)])).slice(0, Math.max(0, NEUVES - vues)));
  }
  function startReview(){ hist = []; review = true; deckS = dueList(); idxS = 0; openFsS(); }
  function endReview(){
    if(isFs()) return;
    if(review){ review = false; hist = []; deckS = computeDeckS(); idxS = 0; renderCardS(); }
    refresh();
  }

  const G = [['ko', 'Faux'], ['mid', 'À revoir'], ['ok', 'Juste']];
  const bar = () => { const d = document.createElement('div'); d.className = 'nt'; d.innerHTML = G.map(([g, l]) => `<button class="nt-${g}" data-n="${g}">${l}<small></small></button>`).join(''); d.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if(b){ e.stopPropagation(); b.blur(); grade(b.dataset.n); } }); return d; };
  const barFs = bar(), barN = bar();
  document.querySelector('#fsS .fs-zone').after(barFs);
  document.querySelector('#flashViewS .deck').after(barN);
  const go = document.createElement('button');
  go.id = 'reviewS'; go.className = 'toolbar-btn';
  $('openFsS').after(go);
  go.addEventListener('click', startReview);

  function refresh(){
    const c = deckS[idxS], on = !!c && flipped(), t = today();
    [barFs, barN].forEach(b => {
      b.classList.toggle('on', on);
      if(on) b.querySelectorAll('[data-n]').forEach(x => { x.querySelector('small').textContent = delai(compute(notes[key(c)], x.dataset.n).due - t); });
    });
    if(!isFs()) go.textContent = `À réviser aujourd'hui (${dueList().length})`;
  }

  const st = document.createElement('style');
  st.textContent = '.nt{display:none;gap:8px;padding:10px 14px;max-width:640px;width:100%;margin:0 auto}.nt.on{display:flex}.nt button{flex:1;font:inherit;font-weight:700;border:0;border-radius:12px;padding:11px 6px;cursor:pointer}.nt small{display:block;font-weight:600;font-size:12px}.nt-ko{background:#fbdcdc;color:#8c2424}.nt-mid{background:#fdeccb;color:#7a4b06}.nt-ok{background:#d8f1df;color:#1f5a2c}';
  document.head.append(st);

  /* se greffer sur l'affichage existant */
  const fs0 = renderFsS, go0 = fsGo, close0 = closeFsS;
  renderFsS = function(){
    fs0();
    if(review){
      $('fsProgS').textContent = deckS.length + (deckS.length > 1 ? ' restantes' : ' restante');
      if(!deckS.length){ $('fsProgS').textContent = ''; fsFaceS.innerHTML = '<div class="fs-empty">Révision terminée pour aujourd\'hui</div>'; fsS.classList.remove('flipped'); }
    }
    refresh();
  };
  fsGo = function(d){ hist = []; go0(d); };
  closeFsS = function(){ close0(); endReview(); };
  $('fsCloseS').addEventListener('click', endReview);
  ['nextCardS', 'prevCardS', 'shuffleCardS'].forEach(i => $(i).addEventListener('click', () => { hist = []; }));
  new MutationObserver(refresh).observe(cardS, { attributes: true, attributeFilter: ['class', 'data-grp'] });
  new MutationObserver(refresh).observe($('progressS'), { childList: true, characterData: true, subtree: true });
  document.addEventListener('visibilitychange', () => { if(!document.hidden) refresh(); });
  refresh();
  window.babaNotes = { grade, undo };
})();
