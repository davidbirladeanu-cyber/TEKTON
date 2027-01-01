/* Tekton - adversarul calculator. Nu se uita in mana sau in deck-ul adversarului.
   La fiecare pas incearca toate mutarile pe o copie a jocului si o alege pe cea mai buna. */
(function (root) {
const T = typeof module !== 'undefined' ? require('./game.js') : root.Tekton;
const C = T.CARDS, LANES = [0, 1, 2, 3];

function score(pi) {
  const G = T.G;
  if (G.winner !== null) return G.winner === pi ? 1e6 : -1e6;
  const side = i => {
    const p = G.players[i];
    let v = p.hand.length * 0.8 + Math.min(p.coins, 10) * 0.6 + Math.min(p.mana, 10) * 0.4 - p.loan * 0.5;
    v += p.life * 2 + (p.life < 8 ? (p.life - 8) * 1.5 : 0);
    LANES.forEach(l => {
      const s = p.field[l];
      s.cs.forEach(c => { const st = T.stats(i, l, c); v += 2 + st.atk * 1.5 + st.hp + st.str.length * 1.2 - st.weak.length * 1.2; });
      if (s.s) v += 0.4 * (C[s.s.id].hp - s.s.wounds) + 0.5;
      if (s.cs.some(c => T.enchantApplies(s, c))) s.es.forEach(e => { if (C[e.id].fx.regen || C[e.id].fx.grow) v += 2; });
      // cati adversari raman fara cineva care sa le stea in fata
      const guards = s.cs.filter(c => !c.tapped).length;
      G.players[1 - i].field[l].cs.map(c => T.stats(1 - i, l, c).atk).sort((x, y) => y - x).slice(guards).forEach(atk => v -= atk * (s.s ? 0.25 : 0.7));
    });
    return v;
  };
  let v = side(pi) - 1.25 * side(1 - pi);
  if (G.frozenUntil > G.turnNo) LANES.forEach(l => G.players[1 - pi].field[l].cs.forEach(c => { const f = T.stats(1 - pi, l, c); if (!f.has('Untired')) v += f.atk * 0.8; }));
  if (G.frozenUntil >= G.turnNo && G.cur === pi) LANES.forEach(l => G.players[pi].field[l].cs.forEach(c => { if (c.lastAtk !== G.players[pi].turns) v -= 0.5; }));
  return v;
}

function moves() {
  const G = T.G, me = G.cur, p = G.players[me], list = [];
  if (G.pending) return list;
  // toti deodata, de pe toate liniile
  if ((G.rules || T.DEFAULT).multi) {
    const all = LANES.flatMap(l => p.field[l].cs.filter(c => T.canAttack(c.uid) && !T.blocked(l, l, c)).map(c => ({ l, c })));
    if (new Set(all.map(a => a.l)).size > 1) list.push({ type: 'attack', uids: all.map(a => a.c.uid) });
  }
  LANES.forEach(l => {
    const ready = p.field[l].cs.filter(c => T.canAttack(c.uid));
    if (!ready.length) return;
    const groups = ready.map(c => [c]);
    if (ready.length > 1) groups.unshift(ready);
    groups.forEach(g => {
      const fly = g.every(c => T.stats(me, l, c).has('Flying'));
      LANES.forEach(to => { if ((to === l || fly) && g.some(c => !T.blocked(l, to, c))) list.push({ type: 'attack', uids: g.map(c => c.uid), to }); });
    });
  });
  const creatures = i => LANES.flatMap(l => G.players[i].field[l].cs.map(c => ({ side: i, lane: l, zone: 'c', u: c.uid })));
  p.hand.forEach((id, hi) => {
    const need = T.need(id), add = (t, sac) => { if (!T.check(hi, t, sac)) list.push({ type: 'play', hi, id, t, sac: sac || [] }); };
    if (need === 'none') add({});
    else if (need === 'lane') {
      // sacrifica doar cat trebuie, incepand cu cele mai slabe creaturi
      const multi = (G.rules || T.DEFAULT).multi;
      LANES.forEach(lane => {
      // cu o creatura pe linie, cea de pe linia aleasa trebuie sacrificata
      const sac = multi ? [] : p.field[lane].cs.map(c => c.uid);
      if (p.coins + T.sacValue(sac) < T.cost(id)) for (const c of p.field.flatMap(s => s.cs).filter(c => !T.fresh(c.uid)).sort((x, y) => C[x.id].cost - C[y.id].cost)) {
        if (p.coins + T.sacValue(sac) >= T.cost(id)) break;
        if (!sac.includes(c.uid)) sac.push(c.uid);
      }
      add({ lane }, sac);
      });
    } else if (need === 'twoOwn') creatures(me).forEach(a => creatures(me).forEach(b => { if (a.lane < b.lane) add({ u: a.u, u2: b.u }); }));
    else if (need === 'tradePair') creatures(me).forEach(a => creatures(1 - me).forEach(b => { if (a.lane === b.lane) add({ u: a.u, u2: b.u }); }));
    else if (need === 'ownCreature' || need === 'anyCreature') creatures(me).forEach(t => add(t));
    else if (need === 'enemyCard') { creatures(1 - me).forEach(t => add(t)); LANES.forEach(lane => ['s', 'e'].forEach(zone => add({ side: 1 - me, lane, zone }))); }
    else LANES.forEach(lane => add({ side: me, lane }));
  });
  return list;
}

// cine pe cine apara, din punctul de vedere al celui atacat: adauga pe rand perechea care ajuta cel mai mult
function blocks() {
  const G = T.G;
  if (!G.pending) return {};
  const def = 1 - G.cur, { to, uids } = G.pending, start = T.save();
  const guardsFor = a => G.players[def].field[to[a]].cs.filter(c => !c.tapped).map(c => c.uid);
  const worth = b => { T.restore(T.save(start)); T.simulate(() => T.block(b)); const v = score(def); T.restore(start); return v; };
  let chosen = {};
  let best = worth(chosen);
  const add = (a, ds) => Object.assign({}, chosen, { [a]: (chosen[a] || []).concat(ds) });
  for (;;) {
    let next = null;
    const used = Object.values(chosen).flat();
    // un aparator in plus, sau toti cei liberi de pe linie pe acelasi atacator (ca sa-l omoare impreuna)
    uids.forEach(a => {
      const free = guardsFor(a).filter(d => !used.includes(d));
      free.map(d => [d]).concat(free.length > 1 ? [free] : []).forEach(ds => {
        const b = add(a, ds), v = worth(b);
        if (v > best + 0.05) { best = v; next = b; }
      });
    });
    if (!next) return chosen;
    chosen = next;
  }
}
// scorul calculatorului (0-3000): cu cat e mai mic, cu atat muta mai des la intamplare. 3000 = cel mai bine
let level = 3000;
const careless = () => Math.random() < Math.pow(Math.max(0, 3000 - level) / 3000, 1.3);
// calculatorul apara un atac
function defend() {
  const G = T.G;
  if (!G.pending) return;
  let chosen = blocks();
  if (careless()) {
    chosen = {};
    const used = [];
    G.pending.uids.forEach(a => {
      const free = G.players[1 - G.cur].field[G.pending.to[a]].cs.filter(c => !c.tapped && !used.includes(c.uid)).map(c => c.uid);
      // cu cat e mai slab, cu atat apara mai rar
      if (free.length && Math.random() < 0.15 + 0.35 * level / 3000) { const d = free[Math.floor(Math.random() * free.length)]; used.push(d); chosen[a] = [d]; }
    });
  }
  T.block(chosen);
}

// ce carte arunca: cea mai greu de jucat acum (se uita doar in mana lui)
function discard() {
  const G = T.G;
  if (!G.discard) return;
  const p = G.players[G.discard[0]];
  const far = id => T.cost(id) - (C[id].type === 'creature' ? p.coins : p.mana);
  let hi = 0;
  p.hand.forEach((id, i) => { if (far(id) > far(p.hand[hi])) hi = i; });
  if (careless()) hi = Math.floor(Math.random() * p.hand.length);
  T.discard(hi);
}

function apply(m) {
  if (m.type === 'attack') T.attack(m.uids, m.to);
  else T.play(m.hi, m.t, m.sac);
}
// o mutare de proba; la atac presupunem ca adversarul apara cat poate de bine
function trial(m) {
  T.simulate(() => apply(m));
  // mana adversarului nu se vede: conteaza doar ca ramane cu o carte mai putin
  while (T.G.discard) { if (T.G.discard[0] === T.G.cur) discard(); else T.discard(0); }
  if (T.G.pending) { const b = blocks(); T.simulate(() => T.block(b)); }
}

// Loan/Borrow merita doar daca deblocheaza o carte in tura asta
function loanHelps() {
  const p = T.G.players[T.G.cur];
  return p.hand.some(id => C[id].type !== 'creature' && C[id].op !== 'loan' && T.cost(id) > p.mana && T.cost(id) <= p.mana + 2);
}

/* Face o singura mutare. Intoarce mutarea sau null cand nu mai are ce face. */
function step() {
  if (T.G.winner !== null || T.G.pending || T.G.discard) return null;
  const me = T.G.cur;
  if (careless()) {
    // slab inseamna si ca uita: lasa cartile in mana, nu ataca si incheie tura
    if (Math.random() < (3000 - level) / 3000 * 0.55) return null;
    const any = moves();
    const m = any[Math.floor(Math.random() * any.length)];
    if (m) apply(m);
    return m || null;
  }
  const base = score(me), start = T.save();
  let best = null, bestScore = base + 0.05;
  const all = moves(), plays = all.filter(m => m.type === 'play'), attacks = all.filter(m => m.type === 'attack');
  for (const m of plays.concat(attacks)) {
    // dupa atac nu mai pot fi puse carti: ataca doar daca nu mai e nimic bun de pus
    if (m.type === 'attack' && best && best.type === 'play') break;
    T.restore(T.save(start));
    trial(m);
    let v = score(me);
    if (m.type === 'play' && C[m.id].op === 'loan') v = loanHelps() ? base + 0.5 : -Infinity;
    if (v > bestScore) { best = m; bestScore = v; }
  }
  T.restore(start);
  if (best) apply(best);
  return best;
}

const API = { discard, step, score, moves, blocks, defend, setLevel: v => { level = v; } };
if (typeof module !== 'undefined') module.exports = API; else root.TektonAI = API;
})(this);
