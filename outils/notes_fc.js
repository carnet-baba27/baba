/* Flashcards EDN : notes juste / à revoir (« ko » ; l'ancien « faux » et l'ancien « à revoir » réunis, 27/12/2026 ; d'anciennes notes « mid » restent à revoir), reprise des erreurs (sans dates), manette */
(() => {
  const LS = 'flashcards_notes_v1';
  const G = [['ko', 'À revoir'], ['ok', 'Juste']];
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
  const total = c => c.img ? 1 : c.a.filter(x => x[0] === 0).length; /* carte-image : tout d'un coup */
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
  /* motifs en un toucher : la liste copiée dit au projet quoi corriger */
  const MOT = [['hs', 'En trop'], ['tc', 'Trop chargée'], ['mq', 'Incomplète']];
  const motifs = s => MOT.filter(([k]) => (s.r || []).includes(k)).map(([, l]) => l);
  /* au doigt : signaler / retirer. À la manette (cycle = true) : signalée, puis chaque motif, puis retirée */
  function signaler(cycle){
    const c = deck[i]; if(!c || !active()) return;
    const s = sig[c.id], neuf = !s;
    if(!s) sig[c.id] = { it: c.it.n, q: c.q, s: c.src || '', m: '', r: [] };
    else if(cycle === true){
      /* plusieurs motifs cochés au doigt : on repart de « signalée » ; un commentaire n'est jamais effacé d'un appui */
      const r = s.r || [], n = r.length === 1 ? MOT.findIndex(([k]) => k === r[0]) + 1 : r.length ? -1 : 0;
      if(n < 0) s.r = []; else if(n < MOT.length) s.r = [MOT[n][0]]; else if(s.m) s.r = []; else delete sig[c.id];
    }
    else delete sig[c.id];
    garderSig(); listeSig(); draw();
    if(neuf && !isFs()){ const m = document.querySelector('#stage .mot'); if(m) m.scrollIntoView({ block: 'nearest' }); }
  }
  function motif(k){
    const c = deck[i], s = c && sig[c.id]; if(!s) return;
    const r = s.r || []; s.r = r.includes(k) ? r.filter(x => x !== k) : r.concat(k);
    garderSig(); listeSig(); draw();
  }
  const puces = el => { const c = deck[i], s = c && sig[c.id]; el.hidden = !s;
    el.innerHTML = s ? MOT.map(([k, l]) => `<button data-mot="${k}" aria-pressed="${(s.r || []).includes(k)}">${l}</button>`).join('') : ''; };
  const surPuce = e => { const b = e.target.closest('[data-mot]'); if(b){ e.stopPropagation(); motif(b.dataset.mot); const k = $('mntFocus'); if(isFs() && k) k.focus({ preventScroll: true }); /* la manette doit continuer à répondre */ } };
  const fm = document.createElement('div');
  fm.id = 'fsmot'; fm.className = 'mot'; fm.setAttribute('aria-label', 'Ce qui ne va pas'); fm.addEventListener('click', surPuce);
  fb.addEventListener('click', () => signaler());
  const pb = document.createElement('button');
  pb.id = 'pausefs'; pb.className = 'flag'; $('fsx').before(pb);
  pb.addEventListener('click', () => mettrePause());
  const etatP = b => { const c = deck[i]; b.hidden = !c || !c.it.nm; b.textContent = c && pauses[c.id] ? '▶ Reprendre' : 'Ⅱ Pause'; };
  const etat = b => { const c = deck[i], on = !!(c && sig[c.id]); b.hidden = !c; const m = on ? motifs(sig[c.id]) : []; b.textContent = on ? '⚑ Signalée' + (m.length ? ' · ' + (m.length > 1 ? m.length + ' motifs' : m[0]) : '') : '⚐ Signaler'; b.setAttribute('aria-pressed', on); };
  const boite = document.createElement('details');
  boite.className = 'mnt'; boite.id = 'signalees';
  function listeSig(){
    const ks = Object.keys(sig);
    boite.hidden = !ks.length;
    boite.innerHTML = `<summary>Cartes signalées (${ks.length})</summary><p>Copiez la liste et envoyez-la à Claude pour corriger les cartes.</p>` + ks.map(k => `<div class="sg"><b>${esc(sig[k].it)} · ${esc(BY[k] && BY[k].img && sig[k].s ? sig[k].s : sig[k].q)}</b>${motifs(sig[k]).length ? `<span class="sgm">${esc(motifs(sig[k]).join(' · '))}</span>` : ''}<input data-sg="${k}" value="${esc(sig[k].m)}" placeholder="Ce qui ne va pas (facultatif)" aria-label="Ce qui ne va pas"><button class="reg-mark" data-rm="${k}">Retirer</button></div>`).join('') + '<div class="mnt-row"><b></b><button class="reg-mark" data-copy>Copier la liste</button></div>';
  }
  boite.addEventListener('input', e => { const k = e.target.dataset.sg; if(k && sig[k]){ sig[k].m = e.target.value; garderSig(); } });
  boite.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.rm){ delete sig[b.dataset.rm]; garderSig(); listeSig(); draw(); return; }
    const t = 'Cartes à corriger dans Flashcards EDN :\n' + Object.keys(sig).map(k => `- [${k}] ${sig[k].it} · ${sig[k].q}${sig[k].s || (BY[k] && BY[k].src) ? ' | ' + (sig[k].s || BY[k].src) : ''}${motifs(sig[k]).length ? ' (' + motifs(sig[k]).join(' ; ').toLowerCase() + ')' : ''}${sig[k].m ? ' → ' + sig[k].m : ''}`).join('\n');
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copié ✓'; }, () => prompt('Copiez ce texte', t)) : prompt('Copiez ce texte', t);
  });
  /* marque-page : carte à relire dans le cours, quelle que soit sa note ; liste sur la page de choix, toutes matières */
  const MQ = 'flashcards_marque_v1';
  let mq = {};
  try{ mq = JSON.parse(localStorage.getItem(MQ)) || {}; }catch(e){}
  const mb = document.createElement('button');
  mb.id = 'marquefs'; mb.className = 'flag'; $('fsx').before(mb);
  mb.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.6-6 4.6z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const etatM = () => { const c = deck[i], on = !!(c && mq[c.id]); mb.hidden = !c; mb.setAttribute('aria-pressed', on); mb.setAttribute('aria-label', on ? 'Retirer le marque-page' : 'Mettre un marque-page'); };
  const lm = document.createElement('details');
  lm.className = 'mnt'; lm.id = 'marques'; $('filters').after(lm);
  const marquees = () => ALL.filter(c => mq[c.id]);
  function listeM(){
    const L = marquees(); lm.hidden = !L.length; if(!L.length) lm.open = false;
    lm.innerHTML = `<summary>Marque-pages (${L.length})</summary><div class="mnt-row"><button class="bt" data-relire>Relire ces cartes</button></div>` + L.map(c => `<div class="sg"><b>${esc(c.it.nm || c.it.e ? c.it.name : 'Item ' + c.it.n)} · ${esc(c.img ? c.src : c.q)}</b><span class="mqs">${esc(c.img ? c.sec : [c.sec, c.src].filter(Boolean).join(' · '))}</span><button class="reg-mark" data-rq="${esc(c.id)}">Retirer</button></div>`).join('');
  }
  const garderM = () => { try{ localStorage.setItem(MQ, JSON.stringify(mq)); }catch(e){} listeM(); };
  /* fonds en plein écran. Rouge : carte marquée, à partir du passage suivant (pas pendant qu'on la marque), jusqu'au retrait du marque-page.
     Bleu lilas : situation tirée des annales, des partiels ou des pièges de fin de fiche, donc hors du cours. Le rouge passe devant. */
  const horsCours = c => /^(Pièges (classiques )?des annales|Spécial partiels)/.test(c.sec) || /^Annales EDN/.test(c.src);
  let vue = null, rouge = false;
  const fond = () => { const c = deck[i], id = c && isFs() ? c.id : null; if(id !== vue){ vue = id; rouge = !!(id && mq[id]); } if(id && !mq[id]) rouge = false;
    $('fs').classList.toggle('marq', rouge); $('fs').classList.toggle('situ', !!id && !rouge && horsCours(c)); };
  /* ne change ni la note, ni la carte affichée, ni la taille de l'image */
  function marquer(){ const c = deck[i]; if(!c || !active()) return; if(mq[c.id]) delete mq[c.id]; else mq[c.id] = 1; garderM(); etatM(); fond(); }
  mb.addEventListener('click', () => { marquer(); const k = $('mntFocus'); if(k) k.focus({ preventScroll: true }); });
  lm.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.rq){ delete mq[b.dataset.rq]; garderM(); return; }
    hist = []; revue = true; deck = marquees(); i = 0; ouvrir(b);
  });
  const active = () => isFs();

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
    if(on !== (!rq && f.st === 'pause')){ deck = deck.slice(); deck.splice(i, 1); if(i >= deck.length) i = 0; }
    h.after = deck; hist.push(h); back = false; state(); draw();
    if(isFs() && !deck.length && !review) closefs();
  }
  const errs = () => scope().filter(c => !pauses[c.id] && notes[c.id] && notes[c.id].g !== 'ok');

  const rv = document.createElement('button');
  rv.className = 'pill'; rv.id = 'review';
  rv.className = 'bt'; $('b2').append(rv); /*ORGA*/
  rv.addEventListener('click', () => {
    hist = []; review = revue = true; deck = errs(); i = 0; ouvrir(rv);
  });

  /* manette réglée pour noter : pas besoin des boutons à l'écran */
  const auto = () => { try{ const m = JSON.parse(localStorage.getItem('flashcards_manette_v1')) || {}; return !!(m.ok && (m.ko || m.mid)); }catch(e){ return false; } };
  const bar = el => { if(!el) return; const c = deck[i];
    el.innerHTML = c && back && boutons() && (btn || !auto()) ? G.map(([g, l]) => `<button class="nt nt-${g}" data-m="${g}">${l}</button>`).join('') : ''; };
  const bpp = document.createElement('button');
  bpp.className = 'sw'; bpp.id = 'points'; bpp.textContent = 'Point par point';
  bpp.setAttribute('aria-pressed', pp);
  const outils = document.createElement('span'); outils.className = 'outils'; $('regpts').append(outils); outils.append(bpp); if($('shuffle')) $('shuffle').hidden = true; /* toujours l'ordre du cours */
  bpp.addEventListener('click', () => { pp = !pp; try{ localStorage.setItem(PP, pp ? '1' : '0'); }catch(e){} bpp.setAttribute('aria-pressed', pp); back = false; draw(); });
  flip = function(){ if(reste()) vus++; else { back = !back; vus = 1; } draw(); };
  const draw0 = draw, drawfs0 = drawfs, state0 = state, go0 = go, close0 = closefs;
  draw = function(){ draw0(); bar($('mk')); cacher($('one'));
    if($('one')){ const b = document.createElement('button'); b.className = 'flag'; etat(b); b.addEventListener('click', () => signaler()); const q = document.createElement('button'); q.className = 'flag'; etatP(q); q.addEventListener('click', () => mettrePause()); const r = document.createElement('div'); r.className = 'row'; r.append(b, q); const m = document.createElement('div'); m.className = 'mot'; puces(m); m.addEventListener('click', surPuce); $('stage').append(r, m); } };
  drawfs = function(){
    const y = back && vus > 1 && vus < Infinity ? $('fsbody').scrollTop : 0;
    drawfs0(); bar($('fsmk')); cacher($('fsin')); etat(fb); etatP(pb); etatM(); fond(); if(!fm.parentNode) fb.closest('.fshead').after(fm); puces(fm);
    if(pp && y !== null && back && vus > 1 && vus < Infinity){ $('fsbody').scrollTop = y; const li = $('fsin').querySelectorAll('.a>ul>li')[vus - 1]; if(li) li.scrollIntoView({ block: 'nearest' }); }
    if(!review) return;
    $('fsn').textContent = deck.length ? deck.length + (deck.length > 1 ? ' restantes' : ' restante') : '';
    if(!deck.length){ $('fs').classList.remove('back'); $('fstag').innerHTML = ''; $('fsprog').style.width = '100%'; $('fsin').innerHTML = '<div class="empty">Terminé, plus d’erreur à reprendre</div>'; }
  };
  state = function(){ state0(); const n = errs().length; rv.textContent = `Revoir mes erreurs (${n})`; rv.disabled = rv.hidden = !n; };
  go = function(d){ hist = []; go0(d); };
  setMark = grade;
  /* pause de tout un sujet (bouton de l'artefact) : gardée sur l'appareil, les notes sont conservées */
  save = (id, v) => { if(BY[id] && BY[id].it.nm) pause(id, v === 'pause'); };
  const end = () => { vue = null; review = false; hist = []; state(); draw(); };
  closefs = function(){ close0(); end(); };
  $('fsx').addEventListener('click', end);

  window.mntAdapter = {
    ls: 'flashcards_manette_v1', isFs,
    noms: { ko: 'À revoir' }, sans: ['mid'],
    extra: [['zoom', 'Agrandir l’image'], ['all', 'Tout dévoiler'], ['book', 'Marque-page'], ['flag', 'Signaler la carte'], ['pause', 'Mettre en pause (Mes notions)']],
    place(box){ $('regend').append(boite, box); },
    run(a){
      if(a === 'exit'){ if(!isFs()) return false; closefs(); return true; }
      if(!active() || (!deck.length && !hist.length)) return isFs();
      const ph = $('fsin').querySelector('.ph:not(.load):not(.err)'), b0 = $('fsbody');
      if(a === 'zoom'){ if(ph){ icoZ(ph); if(ph.classList.contains('z')) b0.scrollTop += ph.getBoundingClientRect().top - b0.getBoundingClientRect().top; else b0.scrollTop = 0; } return true; }
      if(a === 'book'){ marquer(); return true; }
      /* toute la réponse d'un coup, même en « Point par point » */
      if(a === 'all'){ if(!back || reste()){ back = true; vus = Infinity; draw(); } return true; }
      /* image agrandie : les quatre directions déplacent l'image, sans changer de carte */
      if(ph && ph.classList.contains('z')){
        const w = ph.clientWidth * .4, h = b0.clientHeight * .4;
        if(a === 'next'){ ph.scrollLeft += w; return true; }
        if(a === 'prev'){ ph.scrollLeft -= w; return true; }
        if(a === 'show'){ b0.scrollTop += h; return true; }
        if(a === 'hide'){ b0.scrollTop -= h; return true; }
      }
      if(a === 'next') go(1);
      else if(a === 'prev') go(-1);
      else if(a === 'show'){
        const b = $('fsbody');
        if(!back || reste()) flip();
        else if(isFs() && b.scrollTop + b.clientHeight < b.scrollHeight - 4) b.scrollTop += b.clientHeight * .7; /* longue réponse : la suite */
      }
      else if(a === 'hide'){ if(back){ back = false; vus = 1; draw(); } else undo(); }
      else if(a === 'flag') signaler(true);
      else if(a === 'pause') mettrePause();
      else grade(a);
      return true;
    }
  };
  const st = document.createElement('style');
  st.textContent = '#mk,#fsmk{flex-wrap:nowrap;max-width:640px;margin-left:auto;margin-right:auto}.nt{flex:1;font-weight:700;border:0;border-radius:12px;padding:10px 6px;min-height:44px}#app .outils{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.later{visibility:hidden}.encore{margin:6px 0 0;color:var(--th);font-weight:600;font-size:16px}.flag{border:0;background:none;color:var(--dim);font-size:15px;min-height:44px;padding:6px 10px;white-space:nowrap}.flag[aria-pressed=true]{color:#a3401f;font-weight:600}.mot{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:2px 0 6px}.mot[hidden]{display:none}#fsmot{justify-content:flex-end;padding:0 16px}.mot button{min-height:40px;border:1px solid var(--line);border-radius:20px;background:#fff;color:var(--dim);font:inherit;font-size:14px;padding:6px 12px}.mot button[aria-pressed=true]{background:#fbe9e2;border-color:#e2b3a2;color:#a3401f;font-weight:600}.sgm{flex:1 1 100%;color:#a3401f;font-size:14px}.sg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line)}.sg b{flex:1 1 100%;font-weight:600}.sg input{flex:1 1 200px;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:6px 12px;font:inherit;font-size:16px}@media(max-width:640px){#fs .fshead{flex-wrap:wrap;gap:0 4px}#fs .fshead .n{margin-right:auto}#fs .fshead .tag{flex:1 1 100%;order:1}}#review:disabled{opacity:.5;cursor:default}#marquefs{padding:6px 10px;display:inline-flex;align-items:center}#marquefs[hidden]{display:none}#marquefs path{fill:none}#marquefs[aria-pressed=true] path{fill:currentColor}#fs.marq{background:#f6595f;color:#1a0406;--th:#3d0408!important;--dim:#3d0408}#fs.situ{background:#b9bdf6;--th:#2c2f7a!important;--dim:#363a66}#fs.marq :is(.flag,.st),#fs.situ :is(.flag,.st){color:var(--dim)}#app #marques{margin-top:18px}#app #marques[hidden],#qres:not([hidden])~#marques{display:none}.mqs{flex:1 1 200px;min-width:0;color:var(--dim);font-size:14px}.nt-ko{background:#fbdcdc;color:#8c2424}.nt-ok{background:#d8f1df;color:#1f5a2c}#app .mnt{margin-top:32px;--ink-dim:var(--dim);--shadow:none}.mnt .reg-mark{min-height:44px;border-radius:22px;border:1px solid var(--pillline);background:var(--pill);color:var(--pillink);font-weight:600;font-size:15px}';
  document.head.append(st);
  /* iconographie : dans l'application, chaque image est un fichier chiffré img/<empreinte>.bin (iv de 12 octets, puis AES-256-GCM,
     le nom en donnée associée), ouvert avec la clé de la page ; gardé dans le cache du service worker pour le hors-connexion */
  if(typeof IMG !== 'undefined' && IMG){
    const CACHE = 'flashcards-v1', vues = {}, prets = {}, MAXI = 40, MARGE = 20e6;
    const brute = () => { try{ const s = localStorage.getItem('flashcards_cle'); return s ? Uint8Array.from(atob(s), c => c.charCodeAt(0)) : null; }catch(e){ return null; } };
    const chemin = g => g.replace(/\.jpg$/, '.bin');
    let cle = null;
    const lire = async u => {
      let k = null;
      try{ if(window.caches){ k = await caches.open(CACHE); const r = await k.match(u); if(r) return await r.arrayBuffer(); } }catch(e){ k = null; }
      const r = await fetch(u); if(!r.ok) throw new Error('image absente');
      if(k) try{ await k.put(u, r.clone()); }catch(e){}
      return await r.arrayBuffer();
    };
    if(brute()){
      /* mémoire : au plus MAXI images déchiffrées gardées ; les plus anciennes sont libérées, jamais une image affichée ou tout juste demandée */
      const menage = () => {
        const ks = Object.keys(prets); if(ks.length <= (window.icoMax || MAXI)) return;
        const la = new Set([...document.querySelectorAll('.ph img')].map(e => e.getAttribute('src'))), t = Date.now();
        ks.sort((a, b) => prets[a].t - prets[b].t);
        for(const k of ks.slice(0, ks.length - (window.icoMax || MAXI))){
          const p = prets[k]; if(la.has(p.u) || t - p.t < 2000) continue;
          URL.revokeObjectURL(p.u); delete prets[k]; delete vues[k]; delete icoU[k];
        }
      };
      imgSrc = c => {
        const k = c.img; if(prets[k]) prets[k].t = Date.now();
        const r = vues[k] || (vues[k] = (async () => {
          cle = cle || crypto.subtle.importKey('raw', brute(), 'AES-GCM', false, ['decrypt']);
          const b = new Uint8Array(await lire(chemin(k)));
          const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: new TextEncoder().encode(k.replace(/^.*\//, '').replace(/\.jpg$/, '')) }, await cle, b.subarray(12));
          const u = URL.createObjectURL(new Blob([clair], { type: 'image/jpeg' }));
          prets[k] = { u, t: Date.now() };
          return u;
        })().catch(e => { delete vues[k]; throw e; }));
        menage();
        return r;
      };
      /* en arrière-plan : toutes les images dans le cache, celles qui ne servent plus en sortent.
         Relancé au retour du réseau. S'arrête avant de remplir le stockage (marge gardée pour la mise à jour des cartes). */
      const place = async () => { try{ const e = await navigator.storage.estimate(); return !(e && e.quota) || e.quota - (e.usage || 0) > MARGE; }catch(e){ return true; } };
      try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }catch(e){}
      let enCours = null;
      const charger = () => enCours || (enCours = (async () => {
        if(!window.caches) return 0;
        await new Promise(r => setTimeout(r, 1500));
        const k = await caches.open(CACHE), ici = new URL('img/', location.href).href, liste = [...new Set(ALL.filter(c => c.img).map(c => chemin(c.img)))];
        const utiles = new Set(liste.map(u => new URL(u, location.href).href));
        for(const q of await k.keys()) if(q.url.startsWith(ici) && !utiles.has(q.url)) await k.delete(q);
        let n = 0, j = 0;
        for(const u of liste){
          try{
            if(await k.match(u)){ n++; continue; }
            if(j++ % 10 === 0 && !(await place())) break;
            const r = await fetch(u); if(r.ok){ await k.put(u, r); n++; }
          }catch(e){ if(e && e.name === 'QuotaExceededError') break; }
        }
        return n;
      })().catch(() => 0).finally(() => { enCours = null; }));
      window.icoPret = charger();
      addEventListener('online', () => { window.icoPret = charger(); if(document.querySelector('.ph.err')) draw(); });
    }
  }
  listeSig(); listeM(); state(); build();
})();
