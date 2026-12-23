/* Flashcards EDN : notes juste / à revoir / faux, reprise des erreurs (sans dates), manette */
(() => {
  const LS = 'flashcards_notes_v1';
  const G = [['ko', 'Faux'], ['mid', 'À revoir'], ['ok', 'Juste']];
  let notes = {}, hist = [], review = false;
  try{ notes = JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){}
  const store = () => { try{ localStorage.setItem(LS, JSON.stringify(notes)); }catch(e){} };
  /* le filtre « À revoir » suit la dernière note */
  const PZ = 'flashcards_pause_v1';
  let pauses = {};
  try{ pauses = JSON.parse(localStorage.getItem(PZ)) || {}; }catch(e){}
  /* la pause ne concerne que « Mes notions » */
  for(const k in pauses) if(BY[k] && !BY[k].it.nm) delete pauses[k];
  const setm = id => { const n = notes[id]; if(pauses[id]) marks[id] = 'pause'; else if(n) marks[id] = n.g === 'ok' ? 'ok' : 'rev'; else delete marks[id]; };
  Object.keys({ ...notes, ...pauses }).forEach(setm);
  const isFs = () => !$('fs').hidden;

  /* point par point : la réponse se dévoile un point principal à la fois */
  const PP = 'flashcards_points_v1';
  let pp = false, vus = 1;
  try{ pp = localStorage.getItem(PP) === '1'; }catch(e){}
  const total = c => c.a.filter(x => x[0] === 0).length;
  const reste = () => pp && back && deck[i] && active() ? Math.max(0, total(deck[i]) - vus) : 0;
  const cacher = el => { if(!el) return; const n = reste(); if(!n) return;
    el.querySelectorAll('.a>ul>li').forEach((li, k) => li.classList.toggle('later', k >= vus));
    const p = document.createElement('p'); p.className = 'encore'; p.textContent = n > 1 ? `Encore ${n} points` : 'Encore 1 point'; el.querySelector('.a').after(p); };

  /* cartes signalées */
  const SG = 'flashcards_signal_v1';
  let sig = {};
  try{ sig = JSON.parse(localStorage.getItem(SG)) || {}; }catch(e){}
  const garderSig = () => { try{ localStorage.setItem(SG, JSON.stringify(sig)); }catch(e){} };
  const fb = document.createElement('button');
  fb.id = 'flagfs'; fb.className = 'flag'; $('fsx').before(fb);
  function signaler(){
    const c = deck[i]; if(!c || !active()) return;
    if(sig[c.id]) delete sig[c.id]; else sig[c.id] = { it: c.it.n, q: c.q, m: '' };
    garderSig(); listeSig(); draw();
  }
  fb.addEventListener('click', signaler);
  const pb = document.createElement('button');
  pb.id = 'pausefs'; pb.className = 'flag'; $('fsx').before(pb);
  pb.addEventListener('click', () => mettrePause());
  const etatP = b => { const c = deck[i]; b.hidden = !c || !c.it.nm; b.textContent = c && pauses[c.id] ? '▶ Reprendre' : 'Ⅱ Pause'; };
  const etat = b => { const c = deck[i], on = !!(c && sig[c.id]); b.hidden = !c; b.textContent = on ? '⚑ Signalée' : '⚐ Signaler'; b.setAttribute('aria-pressed', on); };
  const boite = document.createElement('details');
  boite.className = 'mnt'; boite.id = 'signalees';
  function listeSig(){
    const ks = Object.keys(sig);
    boite.hidden = !ks.length;
    boite.innerHTML = `<summary>Cartes signalées (${ks.length})</summary><p>Copiez la liste et envoyez-la à Claude pour corriger les cartes.</p>` + ks.map(k => `<div class="sg"><b>${esc(sig[k].it)} · ${esc(sig[k].q)}</b><input data-sg="${k}" value="${esc(sig[k].m)}" placeholder="Ce qui ne va pas (facultatif)" aria-label="Ce qui ne va pas"><button class="reg-mark" data-rm="${k}">Retirer</button></div>`).join('') + '<div class="mnt-row"><b></b><button class="reg-mark" data-copy>Copier la liste</button></div>';
  }
  boite.addEventListener('input', e => { const k = e.target.dataset.sg; if(k && sig[k]){ sig[k].m = e.target.value; garderSig(); } });
  boite.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.rm){ delete sig[b.dataset.rm]; garderSig(); listeSig(); draw(); return; }
    const t = 'Cartes à corriger dans Flashcards EDN :\n' + Object.keys(sig).map(k => `- [${k}] ${sig[k].it} · ${sig[k].q}${sig[k].m ? ' → ' + sig[k].m : ''}`).join('\n');
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copié ✓'; }, () => prompt('Copiez ce texte', t)) : prompt('Copiez ce texte', t);
  });
  const active = () => isFs() || view === 'one';

  function grade(g){
    const c = deck[i];
    if(!c || !back || !active()) return;
    const h = { id: c.id, old: notes[c.id], deck, i };
    notes[c.id] = { g }; store(); setm(c.id);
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
    if(h.pause){ pause(h.id, h.pause !== 'on'); }
    else if(h.old) notes[h.id] = h.old; else delete notes[h.id];
    store(); setm(h.id); deck = h.deck; i = h.i; back = true; vus = Infinity; state(); draw();
  }
  /* cartes dont la dernière note n'est pas « juste », dans l'ordre du cours */
  function pause(id, on){ if(on) pauses[id] = 1; else delete pauses[id]; try{ localStorage.setItem(PZ, JSON.stringify(pauses)); }catch(e){} setm(id); }
  /* mettre en pause : la carte n'est plus montrée, on la retrouve dans « En pause » */
  function mettrePause(){
    const c = deck[i]; if(!c || !c.it.nm || !active()) return;
    const on = !pauses[c.id], h = { id: c.id, pause: on ? 'on' : 'off', deck, i };
    pause(c.id, on);
    if(on !== (f.st === 'pause')){ deck = deck.slice(); deck.splice(i, 1); if(i >= deck.length) i = 0; }
    h.after = deck; hist.push(h); back = false; state(); draw();
    if(isFs() && !deck.length && !review) closefs();
  }
  const errs = () => scope().filter(c => !pauses[c.id] && notes[c.id] && notes[c.id].g !== 'ok');

  const rv = document.createElement('button');
  rv.className = 'pill'; rv.id = 'review';
  $('modes').append(rv);
  rv.addEventListener('click', () => {
    hist = []; review = true; deck = errs(); i = 0; back = false; opener = rv;
    $('fs').hidden = false; $('app').inert = true; document.body.style.overflow = 'hidden';
    drawfs(); $('fs').focus();
  });

  /* manette réglée pour noter : pas besoin des boutons à l'écran */
  const auto = () => { try{ const m = JSON.parse(localStorage.getItem('flashcards_manette_v1')) || {}; return !!(m.ok && m.mid && m.ko); }catch(e){ return false; } };
  const bar = el => { if(!el) return; const c = deck[i];
    el.innerHTML = c && back && !auto() ? G.map(([g, l]) => `<button class="nt nt-${g}" data-m="${g}">${l}</button>`).join('') : ''; };
  const bpp = document.createElement('button');
  bpp.className = 'pill plain'; bpp.id = 'points'; bpp.textContent = 'Point par point';
  bpp.setAttribute('aria-pressed', pp);
  const outils = document.createElement('span'); outils.className = 'outils'; document.querySelector('.meta').append(outils); outils.append(bpp); if($('shuffle')) $('shuffle').hidden = true; /* toujours l'ordre du cours */
  bpp.addEventListener('click', () => { pp = !pp; try{ localStorage.setItem(PP, pp ? '1' : '0'); }catch(e){} bpp.setAttribute('aria-pressed', pp); back = false; draw(); });
  flip = function(){ if(reste()) vus++; else { back = !back; vus = 1; } draw(); };
  const draw0 = draw, drawfs0 = drawfs, state0 = state, go0 = go, close0 = closefs;
  draw = function(){ draw0(); bar($('mk')); cacher($('one'));
    if($('one')){ const b = document.createElement('button'); b.className = 'flag'; etat(b); b.addEventListener('click', signaler); const q = document.createElement('button'); q.className = 'flag'; etatP(q); q.addEventListener('click', () => mettrePause()); const r = document.createElement('div'); r.className = 'row'; r.append(b, q); $('stage').append(r); } };
  drawfs = function(){
    const y = back && vus > 1 && vus < Infinity ? $('fsbody').scrollTop : 0;
    drawfs0(); bar($('fsmk')); cacher($('fsin')); etat(fb); etatP(pb);
    if(pp && y !== null && back && vus > 1 && vus < Infinity){ $('fsbody').scrollTop = y; const li = $('fsin').querySelectorAll('.a>ul>li')[vus - 1]; if(li) li.scrollIntoView({ block: 'nearest' }); }
    if(!review) return;
    $('fsn').textContent = deck.length ? deck.length + (deck.length > 1 ? ' restantes' : ' restante') : '';
    if(!deck.length){ $('fs').classList.remove('back'); $('fstag').innerHTML = ''; $('fsprog').style.width = '100%'; $('fsin').innerHTML = '<div class="empty">Terminé, plus d’erreur à reprendre</div>'; }
  };
  state = function(){ state0(); const n = errs().length; rv.textContent = `Revoir mes erreurs (${n})`; rv.disabled = !n; };
  go = function(d){ hist = []; go0(d); };
  setMark = grade;
  /* pause de tout un sujet (bouton de l'artefact) : gardée sur l'appareil, les notes sont conservées */
  save = (id, v) => { if(BY[id] && BY[id].it.nm) pause(id, v === 'pause'); };
  const end = () => { if(review){ review = false; hist = []; build(); } state(); };
  closefs = function(){ close0(); end(); };
  $('fsx').addEventListener('click', end);

  window.mntAdapter = {
    ls: 'flashcards_manette_v1', isFs,
    extra: [['flag', 'Signaler la carte'], ['pause', 'Mettre en pause (Mes notions)']],
    place(box){ $('app').append(box, boite); },
    run(a){
      if(a === 'exit'){ if(!isFs()) return false; closefs(); return true; }
      if(!active() || (!deck.length && !hist.length)) return isFs();
      if(a === 'next') go(1);
      else if(a === 'prev') go(-1);
      else if(a === 'show'){
        const b = $('fsbody');
        if(!back || reste()) flip();
        else if(isFs() && b.scrollTop + b.clientHeight < b.scrollHeight - 4) b.scrollTop += b.clientHeight * .7; /* longue réponse : la suite */
      }
      else if(a === 'hide'){ if(back){ back = false; vus = 1; draw(); } else undo(); }
      else if(a === 'flag') signaler();
      else if(a === 'pause') mettrePause();
      else grade(a);
      return true;
    }
  };
  const st = document.createElement('style');
  st.textContent = '#mk,#fsmk{flex-wrap:nowrap;max-width:640px;margin-left:auto;margin-right:auto}.nt{flex:1;font-weight:700;border:0;border-radius:12px;padding:10px 6px;min-height:44px}#app .outils{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.later{visibility:hidden}.encore{margin:6px 0 0;color:var(--th);font-weight:600;font-size:16px}.flag{border:0;background:none;color:var(--dim);font-size:15px;min-height:44px;padding:6px 10px;white-space:nowrap}.flag[aria-pressed=true]{color:#a3401f;font-weight:600}.sg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line)}.sg b{flex:1 1 100%;font-weight:600}.sg input{flex:1 1 200px;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:6px 12px;font:inherit;font-size:16px}@media(max-width:640px){#fs .fshead{flex-wrap:wrap;gap:0 4px}#fs .fshead .n{margin-right:auto}#fs .fshead .tag{flex:1 1 100%;order:1}}#review:disabled{opacity:.5;cursor:default}.nt-ko{background:#fbdcdc;color:#8c2424}.nt-mid{background:#fdeccb;color:#7a4b06}.nt-ok{background:#d8f1df;color:#1f5a2c}#app .mnt{margin-top:32px;--ink-dim:var(--dim);--shadow:none}.mnt .reg-mark{min-height:44px;border-radius:22px;border:1px solid var(--pillline);background:var(--pill);color:var(--pillink);font-weight:600;font-size:15px}';
  document.head.append(st);
  listeSig(); state(); build();
})();
