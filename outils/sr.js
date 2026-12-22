/* Révision espacée, commune aux applications */
const SR = (() => {
  const PAS = [3, 7, 15, 30, 60];
  /* la journée change à 4 h du matin, heure locale */
  const today = () => { const d = new Date(Date.now() - 4*36e5); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  function compute(n, g){
    const t = today(), same = n && n.day === t;
    const base = !n ? null : same ? n.base : { s: n.s, due: n.due };
    const fail = g === 'ko' || !!(same && n.fail);
    let s, due;
    if(g === 'ko'){ s = 0; due = t; }
    else if(fail){ s = 0; due = t + 1; }
    else if(g === 'mid'){ s = Math.max((base ? base.s : 0) - 1, 0); due = t + 1; }
    else if(base && base.due > t){ s = base.s; due = base.due; } /* en avance : la date prévue ne bouge pas */
    else { s = (base ? base.s : 0) + 1; due = t + PAS[Math.min(s, PAS.length) - 1]; }
    return { s, due, day: t, base, fail, g, neuf: same ? !!n.neuf : !n };
  }
  const delai = n => n <= 0 ? 'cette séance' : n === 1 ? 'demain' : n + ' j';
  return { today, compute, delai };
})();
