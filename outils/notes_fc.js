/* Flashcards EDN : notes juste / à revoir / faux, révision espacée, manette */
(() => {
  const LS = 'flashcards_notes_v1', NEUVES = 20, { today, compute, delai } = SR;
  const G = [['ko', 'Faux'], ['mid', 'À revoir'], ['ok', 'Juste']];
  let notes = {}, hist = [], review = false;
  try{ notes = JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){}
  const store = () => { try{ localStorage.setItem(LS, JSON.stringify(notes)); }catch(e){} };
  /* le filtre « À revoir » suit la dernière note */
  const setm = id => { const n = notes[id]; if(n) marks[id] = n.g === 'ok' ? 'ok' : 'rev'; else delete marks[id]; };
  Object.keys(notes).forEach(setm);
  const isFs = () => !$('fs').hidden;
  const active = () => isFs() || view === 'one';

  function grade(g){
    const c = deck[i];
    if(!c || !back || !active()) return;
    const h = { id: c.id, old: notes[c.id], deck, i };
    notes[c.id] = compute(notes[c.id], g); store(); setm(c.id);
    if(review){
      deck = deck.slice(); deck.splice(i, 1);
      if(g === 'ko') deck.splice(Math.min(i + 5, deck.length), 0, c);
      if(i >= deck.length) i = 0;
    } else i = (i + 1) % deck.length;
    h.after = deck; hist.push(h);
    back = false; state(); draw();
  }
  function undo(){
    const h = hist[hist.length - 1];
    if(!h || h.after !== deck){ hist = []; return; }
    hist.pop();
    if(h.old) notes[h.id] = h.old; else delete notes[h.id];
    store(); setm(h.id); deck = h.deck; i = h.i; back = true; state(); draw();
  }
  const mix2 = a => { a = a.slice(); for(let k = a.length - 1; k > 0; k--){ const j = Math.floor(Math.random()*(k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  function dueList(){
    const t = today(), all = scope();
    const vues = Object.values(notes).filter(n => n.day === t && n.neuf).length;
    return mix2(all.filter(c => notes[c.id] && notes[c.id].due <= t))
      .concat(mix2(all.filter(c => !notes[c.id])).slice(0, Math.max(0, NEUVES - vues)));
  }

  const rv = document.createElement('button');
  rv.className = 'pill'; rv.id = 'review';
  $('modes').append(rv);
  rv.addEventListener('click', () => {
    hist = []; review = true; deck = dueList(); i = 0; back = false; opener = rv;
    $('fs').hidden = false; $('app').inert = true; document.body.style.overflow = 'hidden';
    drawfs(); $('fs').focus();
  });

  const bar = el => { if(!el) return; const c = deck[i], t = today();
    el.innerHTML = c && back ? G.map(([g, l]) => `<button class="nt nt-${g}" data-m="${g}">${l}<small>${delai(compute(notes[c.id], g).due - t)}</small></button>`).join('') : ''; };
  const draw0 = draw, drawfs0 = drawfs, state0 = state, go0 = go, close0 = closefs;
  draw = function(){ draw0(); bar($('mk')); };
  drawfs = function(){
    drawfs0(); bar($('fsmk'));
    if(!review) return;
    $('fsn').textContent = deck.length ? deck.length + (deck.length > 1 ? ' restantes' : ' restante') : '';
    if(!deck.length){ $('fs').classList.remove('back'); $('fstag').innerHTML = ''; $('fsprog').style.width = '100%'; $('fsin').innerHTML = '<div class="empty">Révision terminée pour aujourd’hui</div>'; }
  };
  state = function(){ state0(); rv.textContent = `À réviser aujourd’hui (${dueList().length})`; };
  go = function(d){ hist = []; go0(d); };
  setMark = grade;
  const end = () => { if(review){ review = false; hist = []; build(); } state(); };
  closefs = function(){ close0(); end(); };
  $('fsx').addEventListener('click', end);
  document.addEventListener('visibilitychange', () => { if(!document.hidden && !isFs()) state(); });

  window.mntAdapter = {
    ls: 'flashcards_manette_v1', isFs,
    place(box){ $('app').append(box); },
    run(a){
      if(a === 'exit'){ if(!isFs()) return false; closefs(); return true; }
      if(!active() || (!deck.length && !hist.length)) return isFs();
      if(a === 'next') go(1);
      else if(a === 'prev') go(-1);
      else if(a === 'show'){
        const b = $('fsbody');
        if(!back) flip();
        else if(isFs() && b.scrollTop + b.clientHeight < b.scrollHeight - 4) b.scrollTop += b.clientHeight * .7; /* longue réponse : la suite */
      }
      else if(a === 'hide'){ if(back) flip(); else undo(); }
      else grade(a);
      return true;
    }
  };
  const st = document.createElement('style');
  st.textContent = '#mk,#fsmk{flex-wrap:nowrap;max-width:640px;margin-left:auto;margin-right:auto}.nt{flex:1;font-weight:700;border:0;border-radius:12px;padding:10px 6px;min-height:44px}.nt small{display:block;font-weight:600;font-size:13px}.nt-ko{background:#fbdcdc;color:#8c2424}.nt-mid{background:#fdeccb;color:#7a4b06}.nt-ok{background:#d8f1df;color:#1f5a2c}#app .mnt{margin-top:32px;--ink-dim:var(--dim);--shadow:none}.mnt .reg-mark{min-height:44px;border-radius:22px;border:1px solid var(--pillline);background:var(--pill);color:var(--pillink);font-weight:600;font-size:15px}';
  document.head.append(st);
  state(); draw();
})();
