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
    let v = p.hand.length * 0.8 + p.coins * 0.6 + p.mana * 0.4 - p.loan * 0.5;
    v += p.life * 2 + (p.life < 8 ? (p.life - 8) * 1.5 : 0);
    LANES.forEach(l => {
      const s = p.field[l], st = T.stats(i, l);
      if (st) v += 2 + st.atk * 1.5 + st.hp + st.str.length * 1.2 - st.weak.length * 1.2;
      if (s.s) v += 0.4 * (C[s.s.id].hp - s.s.wounds) + 0.5;
      if (st && T.enchantApplies(s)) s.es.forEach(e => { if (C[e.id].fx.regen || C[e.id].fx.grow) v += 2; });
      // line descoperit in fata unei creaturi adverse
      const foe = T.stats(1 - i, l);
      if (foe && (!st || s.c.tapped)) v -= foe.atk * (s.s ? 0.25 : 0.7);
    });
    return v;
  };
  let v = side(pi) - 1.25 * side(1 - pi);
  if (G.frozenUntil > G.turnNo) LANES.forEach(l => { const f = T.stats(1 - pi, l); if (f && !f.has('Untired')) v += f.atk * 0.8; });
  if (G.frozenUntil >= G.turnNo) LANES.forEach(l => { if (G.cur === pi && G.players[pi].field[l].c && G.players[pi].field[l].c.lastAtk !== G.players[pi].turns) v -= 0.5; });
  return v;
}

function moves() {
  const G = T.G, me = G.cur, p = G.players[me], list = [];
  LANES.forEach(l => {
    if (!T.canAttack(l)) return;
    const fly = T.stats(me, l).has('Flying');
    LANES.forEach(to => { if (to === l || fly) list.push({ type: 'attack', lane: l, to }); });
  });
  p.hand.forEach((id, hi) => {
    const need = T.need(id), add = (t, sac) => { if (!T.check(hi, t, sac)) list.push({ type: 'play', hi, id, t, sac: sac || [] }); };
    if (need === 'none') add({});
    else if (need === 'emptyLane') {
      const mine = LANES.filter(l => p.field[l].c);
      for (let m = 0; m < 1 << mine.length; m++) {
        const sac = mine.filter((_, i) => m >> i & 1);
        // nu sacrifica daca are deja destui Soul Coins
        if (sac.length && p.coins >= C[id].cost) continue;
        LANES.forEach(lane => add({ lane }, sac));
      }
    } else if (need === 'twoOwn') LANES.forEach(a => LANES.forEach(b => { if (a < b) add({ lane: a, lane2: b }); }));
    else [0, 1].forEach(side => LANES.forEach(lane => (need === 'enemyCard' ? ['c', 's', 'e'] : ['c']).forEach(zone => add({ side, lane, zone }))));
  });
  return list;
}

function apply(m) {
  if (m.type === 'attack') T.attack(m.lane, m.to);
  else T.play(m.hi, m.t, m.sac);
}

// Loan/Borrow merita doar daca deblocheaza o carte in tura asta
function loanHelps() {
  const p = T.G.players[T.G.cur];
  return p.hand.some(id => C[id].type !== 'creature' && C[id].op !== 'loan' && C[id].cost > p.mana && C[id].cost <= p.mana + 2);
}

/* Face o singura mutare. Intoarce mutarea sau null cand nu mai are ce face. */
function step() {
  if (T.G.winner !== null) return null;
  const me = T.G.cur, base = score(me), start = T.save();
  let best = null, bestScore = base + 0.05;
  const all = moves(), plays = all.filter(m => m.type === 'play'), attacks = all.filter(m => m.type === 'attack');
  for (const m of plays.concat(attacks)) {
    // dupa atac nu mai pot fi puse carti: ataca doar daca nu mai e nimic bun de pus
    if (m.type === 'attack' && best && best.type === 'play') break;
    T.restore(T.save(start));
    T.simulate(() => apply(m));
    let v = score(me);
    // enchantment de o runda: conteaza doar daca ajuta atacul imediat
    if (m.type === 'play' && C[m.id].type === 'enchantment' && !T.G.players[me].field[m.t.lane].s && T.canAttack(m.t.lane)) {
      T.simulate(() => T.attack(m.t.lane));
      const boosted = score(me);
      T.restore(T.save(start));
      T.simulate(() => T.attack(m.t.lane));
      if (boosted > score(me) + 1) v = base + (boosted - score(me)) - 0.5;
    }
    if (m.type === 'play' && C[m.id].op === 'loan') v = loanHelps() ? base + 0.5 : -Infinity;
    if (v > bestScore) { best = m; bestScore = v; }
  }
  T.restore(start);
  if (best) apply(best);
  return best;
}

const API = { step, score, moves };
if (typeof module !== 'undefined') module.exports = API; else root.TektonAI = API;
})(this);
