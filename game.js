/* Tekton - logica jocului (fara DOM) */
(function (root) {
const CARDS = {};
const add = (id, name, type, o) => CARDS[id] = Object.assign({ id, name, type }, o);
const EL = { E: 'Earth', W: 'Water', A: 'Wind', F: 'Fire' };

// creaturi: [nume, element, cost, atac, viata, putere, slabiciune]
[['Deer','E',1,1,1],['Dog','E',1,1,1],['Snake','E',1,1,2],['Mouse','E',1,1,2],['Earth Soldier','E',1,2,1],['Earth Golem','E',1,2,1],
['Snail','W',1,1,1],['Pearl','W',1,1,1],['Fish','W',1,1,2],['Jellyfish','W',1,1,2],['Water Soldier','W',1,2,1],['Water Golem','W',1,2,1],
['Mosquito','A',1,1,1],['Spider','A',1,1,1],['Butterfly','A',1,1,2],['Fly','A',1,1,2],['Wind Soldier','A',1,2,1],['Wind Golem','A',1,2,1],
['Slime','F',1,1,1],['Pig','F',1,1,1],['Rooster','F',1,1,2],['Goblin','F',1,1,2],['Fire Soldier','F',1,2,1],['Fire Golem','F',1,2,1],
['Wolf','E',2,2,2],['Treefolk','E',2,2,3],['Ape','E',2,3,2],['Fisherman','W',2,2,2],['Pirate','W',2,2,3],['Wizard','W',2,3,2],
['Paladin','A',2,2,2],['Djinn','A',2,2,3],['Fairy','A',2,3,2],['Troll','F',2,2,2],['Ogre','F',2,2,3],['Cyclops','F',2,3,2],
['The Lost Knight','E',3,3,3,'Awake','Tired'],['Mammoth','E',3,4,3,'Awake','Tired'],['Shark','W',3,3,3,'Slip','Erratic'],['Serpent','W',3,4,3,'Slip','Erratic'],
['Eagle','A',3,3,3,'Fast','Sleepy'],['Vulture','A',3,4,3,'Fast','Sleepy'],['Lizard','F',3,3,3,'Untired','Slow'],['Hound','F',3,4,3,'Untired','Slow'],
['Giant','E',4,4,4,'Blockade','Sick'],['Mermaid','W',4,4,4,'Blockade','Sick'],['Ghost','A',4,4,4,'Flying','Fear'],['Minotaur','F',4,4,4,'Flying','Fear'],
['Whale','W',5,7,4,'Sacrificed','Unyielding'],['Dragon','F',5,7,4,'Sacrificed','Unyielding']
].forEach((c, i) => add(i + 1, c[0], 'creature', { el: EL[c[1]], cost: c[2], atk: c[3], hp: c[4], s: c[5], w: c[6] }));

[['Sword',2,{atk:1}],['Shield',2,{hp:2}],['Hammer',2,{atk:1}],['Chestplate',2,{hp:2}],['Knife',3,{atk:2,w:'Erratic'}],['Dagger',3,{atk:2,w:'Erratic'}],
['Speed Potion',4,{s:'Fast'}],['Coffee Bean',4,{s:'Fast'}],['Bow',5,{s:'Bulk'}],['Crossbow',5,{s:'Bulk'}]
].forEach((c, i) => add(51 + i, c[0], 'artifact', { cost: c[1], fx: c[2] }));

[['Loan',1,'loan'],['Borrow',1,'loan'],['Librarian',2,'draw'],['Learner',2,'draw'],['Antidote',3,'heal'],['Healer',3,'heal'],
['Enriching',4,'coins'],['Thief',4,'coins'],['Deus Ex Machina',5,'life'],['Resurrection',5,'life']
].forEach((c, i) => add(61 + i, c[0], 'spell', { cost: c[1], op: c[2] }));

[['Immobility',2,'freeze'],['Freeze',2,'freeze'],['Strike',2,'strike'],['Flash',2,'strike'],['Lost',3,'discard'],['Burrow',3,'burrow'],
['Stagger',4,'stagger'],['Trader',4,'trade'],['Time Travel',5,'rewind'],['Retrieve',5,'rewind']
].forEach((c, i) => add(71 + i, c[0], 'curse', { cost: c[1], op: c[2] }));

[['Fountain Of Youth',2,{regen:1}],['Lifeblood',2,{regen:1}],['Iron Forging',2,{s:'Fast',w:'Tired'}],['Hellish Weight',2,{s:'Untired',w:'Slow'}],
['Moon Age',3,{atk:1}],['Sun Age',3,{hp:1}],['Folk Remedy',4,{revoke:1}],['Honey Milk',4,{revoke:1}],['Apocalypse',5,{grow:1}],['Civil War',5,{grow:1}]
].forEach((c, i) => add(81 + i, c[0], 'enchantment', { cost: c[1], fx: c[2] }));

[['Desert','E'],['Savannah','E'],['Island','W'],['Iceberg','W'],['Cloud','A'],['Sky','A'],['Vulcano','F'],['Magma','F'],['Ocean','W'],['Underworld','F']
].forEach((c, i) => add(91 + i, c[0], 'structure', { el: EL[c[1]], cost: 0, hp: 5 }));

const SUB = ('Mammalia,Mammalia,Lizard,Mammalia,Human Soldier,Golem,Shell,Shell,Fish,Fish,Human Soldier,Golem,Insect,Insect,Insect,Insect,Human Soldier,Golem,Slime,Mammalia,' +
  'Bird,Goblin Barbarian,Human Soldier,Golem,Mammalia,Plant,Mammalia,Human,Human Pirate,Human Wizard,Human Paladin,Spectre,Insect,Goblin,Goblin,Goblin,Human Soldier,Mammalia,Fish,Lizard,' +
  'Bird,Bird,Lizard,Mammalia,Goblin,Mermaid,Spectre,Beast,Fish,Dragon').split(',');
SUB.forEach((t, i) => CARDS[i + 1].sub = t.split(' '));
CARDS[49].legendary = CARDS[50].legendary = true;

// artistul scris jos pe fiecare carte; toate cartile de pana acum sunt din Alpha
const ARTISTS = (
  'Lucas Graciano|Manuel Castañón|Alan Pollack|Stacie Pitt|Karl Kopinski|Rob Alexander|Anson Maddocks|Tony Szczudlo|Melissa A. Benson|Jon J Muth|' +
  'Wayne Reynolds|Tomasz Jedruszek|Nicola Leonard|Karl Kopinski|Darrell Riche|Luis Lasahido|David A. Cherry|Greg Staples|Olivier Bernard|Dan Frazier|' +
  'Kev Walker|Christopher Rush|Tomas Duchek|Christopher Rush|Wayne England|DiTerlizzi|Ron Spears|Chris Cold|Sidharth Chaturvedi|Darrell Riche|' +
  'Carl Critchlow|Dan Frazier|Susan Van Camp|Dan Frazier|Dan Frazier|Wayne Reynolds|Jeff A. Menges|Melissa A. Benson|Tom Wänerstrand|Darrell Riche|' +
  'Anthony S. Waters|Una Fricker|Amy Weber|David Palumbo|Melissa A. Benson|Pete Venters|Rebecca Guay|Anson Maddocks|Stephen Daniele|Gerry Grace|' +
  'Christopher Rush|Donato Giancola|Vincent Proce|Justin Sweet|Margaret Organ-Kean|Tommy Arnold|Christopher Moeller|Don Hazeltinev|Xu Tan|Greg & Tim Hildebrandt|' +
  'Deruchenko Alexander|Matt Stewart|Iris Compiet|Scott M. Fischer|Harold McNeill|Alan Rabinowitz|Brian Valeza|Dmitry Burmak|Thomas Gianni|Nils Hamm|' +
  'Leanna Crossan|Tim Hildebrandt|Steve Argyle|Randy Gallegos|John Avon|Edgar Sánchez Hidalgo|Mark Zug|Scott Murphy|Slawomir Maniak|Alix Branwyn|' +
  'David Bîrlădeanu|Miranda Meeks|Mark Poole|Richard Thomas|Drew Tucker|Howard Lyon|Izzy|Dana Knutson|Dave Dorman|Amy Weber|' +
  'Rob Alexander|Rob Alexander|Alayna Danner|Mike Bierek|Matt Gaser|Sam Burley|Noah Bradley|Dan Scott|Matt Stawicki|Trevor Claxton').split('|');
ARTISTS.forEach((a, i) => Object.assign(CARDS[i + 1], { artist: a, set: 'Alpha' }));
// raritatea de langa cod: C, U, R, L
const RARITY = 'CCCCUUCCCC' +
  'UUCCCCUUCC' +
  'CCUUCCUCCU' +
  'CCUCCUCUCU' +
  'CUCURRRRLL' +
  'CCCCCCUURR' +
  'CCCCCCUURR' +
  'CCCCCCUURR' +
  'CCCCCCUURR' +
  'CCCCCCCCCC';
[...RARITY].forEach((r, i) => CARDS[i + 1].rarity = r);

// Deck-uri in oglinda, fiecare cu toate cele 4 elemente
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const DECK_A = [...range(1, 24).filter(n => n % 2), 25,29,31,35,27,36, 37,40,41,44, 45,48, 50,
  51,52, ...range(55, 90).filter(n => n % 2), 91,93,95,97,99];
const DECK_B = range(1, 100).filter(n => !DECK_A.includes(n));

let G = null, rnd = Math.random, uid = 1 + Math.floor(Math.random() * 1e9);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const log = (t, ph) => { G.log.unshift(t); G.logPh.unshift(ph || G.phase); };
const me = () => G.players[G.cur];
const opp = () => G.players[1 - G.cur];
const clone = o => JSON.parse(JSON.stringify(o));
// in jurnal: ⟪pi⟫ = jucator, ⟦id,pi,atac,viata,max,puteri,slabiciuni⟧ = carte cu starea de atunci
const who = pi => '⟪' + pi + '⟫';
const ref = (id, pi) => '⟦' + id + ',' + pi + '⟧';
function cref(pi, li) {
  const st = stats(pi, li), id = G.players[pi].field[li].c.id;
  return '⟦' + [id, pi, st.atk, st.hp, st.max, st.str.join('|'), st.weak.join('|')].join(',') + '⟧';
}
function sref(pi, li) {
  const s = G.players[pi].field[li].s, hp = CARDS[s.id].hp;
  return '⟦' + [s.id, pi, '', Math.max(0, hp - s.wounds), hp].join(',') + '⟧';
}
const plain = t => t.replace(/⟪(\d)⟫/g, (m, i) => G.players[i].name).replace(/⟦(\d+)[^⟧]*⟧/g, (m, id) => CARDS[id].name);

// copie a starii (istoricul nu se modifica, deci ramane comun)
const save = s => { s = s || G; return Object.assign(clone(Object.assign({}, s, { history: [] })), { history: s.history }); };
const restore = s => { G = s; };
// ruleaza o mutare de proba, fara zaruri (Erratic nimereste)
function simulate(fn) { const r = rnd; rnd = () => 0.75; try { fn(); } finally { rnd = r; } }

// manual[i] = jucatorul i isi face singur untap si trage cartea
// own = [deck | null, deck | null]; cine nu are deck facut primeste cartile ramase de la celalalt
function newGame(random, names, manual, own) {
  rnd = random || Math.random;
  const rest = d => range(1, 100).filter(n => !d.includes(n)).slice(0, 50);
  // daca deckul facut are sub 50 de carti, celalalt primeste un deck standard
  const spare = d => d.length < 50 ? shuffle([DECK_A, DECK_B])[0] : rest(d);
  const decks = own && (own[0] || own[1]) ? [own[0] || spare(own[1]), own[1] || spare(own[0])] : shuffle([DECK_A, DECK_B]);
  G = { manual: manual || [false, false], phase: 'start', logPh: [], cur: 0, turnNo: 0, frozenUntil: 0, winner: null, log: [], history: [],
    players: decks.map((d, i) => ({ name: names ? names[i] : 'Player ' + (i + 1), life: 20, coins: 0, mana: 0, loan: 0, turns: 0,
      deck: shuffle(d.slice()), hand: [], dead: [], field: [0,1,2,3].map(() => ({ c: null, s: null, es: [] })) })) };
  G.players.forEach(p => draw(p, 5));
  G.cur = rnd() < 0.5 ? 0 : 1;
  startTurn();
  return G;
}
function draw(p, n) { while (n-- > 0 && p.deck.length) p.hand.push(p.deck.pop()); }

// Enchantment pe structura: doar pentru creatura de acelasi element. Pe zona goala: orice creatura, o runda.
const enchantApplies = slot => !!slot.c && (!slot.s || CARDS[slot.c.id].el === CARDS[slot.s.id].el);
const OPPOSITES = [['Fast', 'Slow'], ['Untired', 'Tired'], ['Awake', 'Sleepy']];
function stats(pi, li) {
  const slot = G.players[pi].field[li], c = slot.c;
  if (!c) return null;
  const card = CARDS[c.id], str = new Set(), weak = new Set();
  if (card.s) str.add(card.s);
  if (card.w) weak.add(card.w);
  let atk = card.atk, max = card.hp, revoke = false;
  const apply = fx => { atk += fx.atk || 0; max += fx.hp || 0; if (fx.s) str.add(fx.s); if (fx.w) weak.add(fx.w); if (fx.revoke) revoke = true; };
  c.arts.forEach(id => apply(CARDS[id].fx));
  if (enchantApplies(slot)) slot.es.forEach(e => { apply(CARDS[e.id].fx); atk += e.stacks; });
  if (revoke) weak.clear();
  // abilitatile opuse se anuleaza intre ele: cartea ramane fara niciuna
  OPPOSITES.forEach(([s, w]) => { if (str.has(s) && weak.has(w)) { str.delete(s); weak.delete(w); } });
  const has = k => str.has(k) || weak.has(k);
  return { atk, max, hp: max - c.wounds, str: [...str], weak: [...weak], has };
}

function cleanup() {
  G.players.forEach((p, pi) => p.field.forEach((slot, li) => {
    if (slot.c && stats(pi, li).hp <= 0) kill(pi, li);
    if (slot.s && slot.s.wounds >= CARDS[slot.s.id].hp) {
      log(sref(pi, li) + ' was destroyed.');
      p.dead.push(slot.s.id); slot.s = null;
      p.dead.push(...slot.es.map(e => e.id)); slot.es = [];
    }
  }));
  const dead = G.players.filter(p => p.life <= 0);
  if (dead.length) G.winner = G.players.indexOf(G.players.find(p => p.life > 0));
}
// ce face un artefact sau un enchantment unei creaturi, pe intelesul tuturor
function effect(id, pi, li) {
  const fx = CARDS[id].fx, src = ref(id, pi), to = cref(pi, li);
  if (fx.revoke) return log(src + ' removes the weaknesses of ' + to + '.');
  if (fx.grow) return log(src + ' gives ' + to + ' +1 Damage every round.');
  if (fx.regen) return log(src + ' heals ' + to + ' 1 Health every round.');
  const gets = [fx.atk && '+' + fx.atk + ' Damage', fx.hp && '+' + fx.hp + ' Health', fx.s, fx.w].filter(Boolean);
  log(src + ' gives ' + to + ' ' + gets.join(' and ') + '.');
}
function enchantEffect(pi, li, id) {
  const slot = G.players[pi].field[li];
  if (!slot.c) return;
  if (enchantApplies(slot)) effect(id, pi, li);
  else log(ref(id, pi) + ' has no effect on ' + cref(pi, li) + ' (different element).');
}
function kill(pi, li, how) {
  const p = G.players[pi], c = p.field[li].c;
  // cartea ajunsa in Dead e din nou cea tiparita, fara modificari
  log(ref(c.id, pi) + (how || ' died') + '.');
  p.dead.push(c.id, ...c.arts);
  p.field[li].c = null;
}

function startTurn() {
  G.turnNo++;
  G.phase = 'start';
  const p = me(); p.turns++;
  log('— Turn ' + G.turnNo + ': ' + who(G.cur), 'turn');
  p.field.forEach((slot, li) => {
    if (enchantApplies(slot)) slot.es.forEach(e => {
      const fx = CARDS[e.id].fx;
      if (fx.grow && slot.s) { e.stacks++; log(ref(e.id, G.cur) + ' gives ' + cref(G.cur, li) + ' +1 Damage.'); }
      if (fx.regen && slot.c.wounds > 0) { slot.c.wounds = Math.max(0, slot.c.wounds - fx.regen); log(ref(e.id, G.cur) + ' heals ' + cref(G.cur, li) + ' 1 Health.'); }
    });
    // untap; Tired ramane in tap inca o tura
    const c = slot.c;
    if (c && c.tapped) {
      const st = stats(G.cur, li);
      c.hold = st.has('Tired') && !st.has('Untired') && c.lastAtk > 0 && p.turns - c.lastAtk < 2;
      if (!G.manual[G.cur]) {
        c.tapped = c.hold;
        if (!c.hold) log(who(G.cur) + ' untaps ' + cref(G.cur, li) + '.', 'untap');
      }
    }
    if (slot.c && stats(G.cur, li).has('Sick')) { slot.c.wounds++; log(cref(G.cur, li) + ' loses 1 health (Sick).'); }
  });
  // enchantment pe zona fara structura: a tinut o runda, acum dispare
  p.field.forEach(slot => {
    if (slot.s || !slot.es.length) return;
    slot.es.forEach(e => { log(ref(e.id, G.cur) + ' wears off.'); p.dead.push(e.id); });
    slot.es = [];
  });
  cleanup();
  if (!G.manual[G.cur]) return drawStep();
  G.phase = 'untap';
  if (!toUntap().length) G.phase = 'draw';
}
const toUntap = () => [0, 1, 2, 3].filter(li => { const c = me().field[li].c; return c && c.tapped && !c.hold; });
function untap(li) {
  if (G.phase !== 'untap' || !toUntap().includes(li)) return false;
  me().field[li].c.tapped = false;
  log(who(G.cur) + ' untaps ' + cref(G.cur, li) + '.');
  if (!toUntap().length) G.phase = 'draw';
  return true;
}
// trage cartea si primeste Soul Coin + Mana; de aici incepe faza de pus carti
function drawStep() {
  const p = me();
  G.phase = 'draw';
  const drew = p.deck.length > 0, coins = p.coins, mana = p.mana;
  draw(p, 1);
  p.coins = Math.min(5, p.coins + 1);
  if (p.loan > 0) p.loan--; else p.mana = Math.min(10, p.mana + 1);
  // scrie doar ce a primit cu adevarat (la maxim sau cu Loan nu primeste)
  const got = [p.coins > coins && '1 Soul Coin', p.mana > mana && '1 Mana'].filter(Boolean).join(' and ');
  const did = [drew && 'draws a card', got && 'collects ' + got].filter(Boolean).join(' and ');
  if (did) log(who(G.cur) + ' ' + did + '.');
  G.phase = 'play';
  const snap = clone(Object.assign({}, G, { history: [] }));
  G.history.push(snap); if (G.history.length > 4) G.history.shift();
}
function toAttack() { if (G.phase === 'play') G.phase = 'attack'; }
function endTurn() { if (G.winner !== null) return; G.cur = 1 - G.cur; startTurn(); }

// Fire nu poate rani Water, Water pe Wind, Wind pe Earth, Earth pe Fire (nici atacand, nici ripostand),
// decat daca are pe linia lui o structura de elementul lui
const WEAK_TO = { Fire: 'Water', Water: 'Wind', Wind: 'Earth', Earth: 'Fire' };
function helpless(slot, targetId) {
  const el = CARDS[slot.c.id].el;
  return CARDS[targetId].el === WEAK_TO[el] && !(slot.s && CARDS[slot.s.id].el === el);
}
// tinta atacului: creatura daca poate apara, altfel structura
// Blockade: odata atacata, e de neatins tot restul turei si in urmatoarea tura a adversarului,
// iar linia ei (structura si jucatorul) e aparata
function shielded(to) {
  const c = opp().field[to].c;
  return !!c && stats(1 - G.cur, to).has('Blockade') && (c.hitTurn === G.turnNo || G.turnNo - c.hitTurn === 2);
}
function blocked(li, to) {
  const slot = me().field[li], foe = opp().field[to];
  if (slot.c && shielded(to)) return true;
  const target = foe.c && !foe.c.tapped ? foe.c : foe.s;
  return !!slot.c && !!target && helpless(slot, target.id);
}
function canAttack(li) {
  if (G.winner !== null || (G.phase !== 'play' && G.phase !== 'attack')) return false;
  const p = me(), c = p.field[li].c;
  if (!c || c.tapped || c.lastAtk === p.turns) return false;
  const st = stats(G.cur, li), age = p.turns - c.born;
  if (G.turnNo <= G.frozenUntil) return false;
  if (age < (st.has('Awake') ? 0 : st.has('Sleepy') ? 2 : 1)) return false;
  if (st.has('Fear') && !c.provoked) return false;
  if ((st.has('Flying') ? [0, 1, 2, 3] : [li]).every(to => blocked(li, to))) return false;
  return true;
}
function hit(sp, sl, tp, tl, double, back) {
  const a = stats(sp, sl), d = stats(tp, tl), t = G.players[tp].field[tl].c, s = G.players[sp].field[sl].c;
  const an = cref(sp, sl), tn = cref(tp, tl);
  let dmg = a.atk * (double ? 2 : 1);
  if (a.has('Erratic') && rnd() < 0.5) { log(an + ' misses (Erratic).'); return; }
  if (d.has('Slip') && rnd() < 0.5) { log(tn + ' deflects the attack (Slip).'); return; }
  if (a.has('Unyielding') && dmg <= d.hp) { log(an + " can't get past " + tn + "'s health (Unyielding)."); return; }
  if (d.has('Bulk') && dmg <= d.hp) { log(tn + ' resists (Bulk).'); return; }
  t.wounds += dmg; log(an + (back ? ' strikes back at ' : ' hits ') + cref(tp, tl) + ' for ' + dmg + '.');
}
// Doar o creatura cu Flying poate alege alt line decat al ei
function attack(li, to) {
  to = to === undefined ? li : to;
  if (!canAttack(li) || (to !== li && !stats(G.cur, li).has('Flying')) || blocked(li, to)) return false;
  const p = me(), o = opp(), oi = 1 - G.cur, c = p.field[li].c;
  c.lastAtk = p.turns;
  G.phase = 'attack';
  const atk = stats(G.cur, li);
  c.tapped = !atk.has('Untired');
  // o creatura in tap nu poate apara
  const blocker = o.field[to].c;
  const dl = blocker && !blocker.tapped ? to : -1;
  if (blocker && blocker.tapped) log(cref(oi, to) + " is tapped and can't defend.");
  if (dl >= 0) {
    const def = o.field[dl].c, d = stats(oi, dl);
    def.provoked = true;
    def.hitTurn = G.turnNo;
    const speed = s => s.has('Fast') ? 1 : s.has('Slow') ? -1 : 0;
    const alive = (pi, l) => stats(pi, l).hp > 0;
    const strike = () => hit(G.cur, li, oi, dl, false);
    const counter = dbl => {
      if (helpless(o.field[dl], c.id)) log(cref(oi, dl) + " can't damage " + cref(G.cur, li) + ' without a ' + CARDS[def.id].el + ' structure.');
      else hit(oi, dl, G.cur, li, dbl, true);
    };
    // Atacatorul loveste primul; cine moare nu mai raspunde
    if (speed(d) > speed(atk)) { log(cref(oi, dl) + ' strikes first (' + (d.has('Fast') ? 'Fast' : CARDS[c.id].name + ' is Slow') + ').'); counter(false); if (alive(G.cur, li)) strike(); }
    else {
      strike();
      if (alive(oi, dl)) counter(false);
      else if (d.has('Sacrificed')) counter(true);
    }
  } else if (o.field[to].s) {
    o.field[to].s.wounds += atk.atk;
    log(cref(G.cur, li) + ' hits ' + sref(oi, to) + ' for ' + atk.atk + '.');
  } else {
    if (atk.has('Erratic') && rnd() < 0.5) log(cref(G.cur, li) + ' misses (Erratic).');
    else { o.life -= atk.atk; log(cref(G.cur, li) + ' hits ' + who(oi) + ' for ' + atk.atk + '.'); }
  }
  cleanup();
  return true;
}

// Ce tinta cere cartea
function need(id) {
  const c = CARDS[id];
  if (c.type === 'creature') return 'emptyLane';
  if (c.type === 'artifact') return 'ownCreature';
  if (c.type === 'structure') return 'structureLane';
  if (c.type === 'enchantment') return 'enchantLane';
  return { heal: 'anyCreature', strike: 'line', burrow: 'enemyCard', stagger: 'twoOwn', trade: 'tradeLine' }[c.op] || 'none';
}
// o creatura de pe masa sacrificata valoreaza 1 Soul Coin, oricat ar fi costat
// o creatura pusa chiar in tura asta nu poate fi sacrificata
const fresh = li => { const c = me().field[li].c; return !!c && c.born === me().turns; };
const sacValue = lanes => lanes.filter(l => me().field[l].c && !fresh(l)).length;
const TOO_NEW = "You can't sacrifice a creature you placed this turn.";
// iei o creatura de pe masa si o arunci: primesti 1 Soul Coin, pe care il poti folosi la alta carte
function sacrifice(li) {
  const p = me();
  if (G.winner !== null || G.phase !== 'play') return 'You can only sacrifice before attacking.';
  if (!p.field[li].c) return 'There is no creature there.';
  if (fresh(li)) return TOO_NEW;
  if (p.coins >= 5) return 'You already have 5 Soul Coins.';
  kill(G.cur, li, ' was sacrificed');
  p.coins++;
  log(who(G.cur) + ' collects 1 Soul Coin.');
  cleanup();
  return null;
}

/* t: {side, lane, lane2, zone}; sac: liniile cu creaturi sacrificate */
function check(hi, t, sac) {
  const p = me(), id = p.hand[hi], c = CARDS[id];
  t = t || {}; sac = sac || [];
  if (!c || G.winner !== null) return "You can't do that.";
  if (G.phase === 'attack') return "You can't play cards after attacking.";
  if (G.phase !== 'play') return 'Untap and draw a card first.';
  if (c.type === 'creature') {
    if (sac.some(l => !p.field[l].c)) return 'Invalid sacrifice.';
    if (sac.some(fresh)) return TOO_NEW;
    if (p.coins + sacValue(sac) < c.cost) return 'Not enough Soul Coins (you can sacrifice creatures).';
    if (p.field[t.lane].c && !sac.includes(t.lane)) return 'That line is taken.';
    return null;
  }
  if (p.mana < c.cost) return 'Not enough Mana.';
  const own = p.field[t.lane], side = t.side === undefined ? G.cur : t.side;
  const tgt = t.lane === undefined ? null : G.players[side].field[t.lane];
  switch (need(id)) {
    case 'ownCreature': return side === G.cur && own && own.c ? null : 'Choose one of your creatures.';
    case 'structureLane': return side === G.cur && own && !own.s ? null : 'Choose a zone without a structure.';
    case 'enchantLane': return side === G.cur && own ? null : 'Choose one of your zones.';
    case 'anyCreature': return side === G.cur && tgt && tgt.c ? null : 'Spells only work on your own creatures.';
    case 'line': return tgt ? null : 'Choose a line.';
    case 'enemyCard': return tgt && side !== G.cur && (t.zone === 'e' ? tgt.es.length : tgt[t.zone]) ? null : "Choose an opponent's card on the field.";
    case 'twoOwn': return own && p.field[t.lane2] && t.lane !== t.lane2 && [p, opp()].some(x => x.field[t.lane].c || x.field[t.lane2].c) ? null : 'Choose two creature slots.';
    case 'tradeLine': return tgt && (p.field[t.lane].c || opp().field[t.lane].c) ? null : 'Choose a line with creatures.';
  }
  if (c.op === 'rewind' && G.history.length < 3) return 'There is no round to reverse yet.';
  if (c.op === 'discard' && !opp().hand.length && p.hand.length < 2) return 'Nobody has a card to discard.';
  return null;
}
const moved = (c, p) => { if (c) { c.born = p.turns; c.lastAtk = 0; } return c; };

function play(hi, t, sac) {
  const err = check(hi, t, sac);
  if (err) return err;
  t = t || {}; sac = sac || [];
  const p = me(), o = opp(), id = p.hand.splice(hi, 1)[0], c = CARDS[id];
  const said = (tail) => log(who(G.cur) + ' plays ' + tail + '.');
  if (c.type === 'creature') {
    p.coins -= Math.max(0, c.cost - sacValue(sac));
    sac.forEach(l => kill(G.cur, l, ' was sacrificed'));
    p.field[t.lane].c = { uid: uid++, id, wounds: 0, born: p.turns, arts: [], lastAtk: 0, tapped: false };
    said(cref(G.cur, t.lane));
    p.field[t.lane].es.forEach(e => enchantEffect(G.cur, t.lane, e.id));
  } else {
    p.mana -= c.cost;
    const slot = t.lane === undefined ? null : p.field[t.lane];
    if (c.type === 'artifact') { slot.c.arts.push(id); said(ref(id, G.cur) + ' on ' + cref(G.cur, t.lane)); effect(id, G.cur, t.lane); }
    else if (c.type === 'structure') {
      // enchantment-urile puse pe linie in tura asta raman definitiv sub structura
      slot.s = { id, wounds: 0 }; said(sref(G.cur, t.lane));
      if (slot.c && !enchantApplies(slot)) slot.es.forEach(e => enchantEffect(G.cur, t.lane, e.id));
    }
    else if (c.type === 'enchantment') { slot.es.push({ id, placed: G.turnNo, stacks: c.fx.grow ? 1 : 0 }); said(ref(id, G.cur) + (slot.s ? ' on ' + sref(G.cur, t.lane) : '')); enchantEffect(G.cur, t.lane, id); }
    else {
      said(ref(id, G.cur));
      p.dead.push(id);
      const tp = G.players[t.side === undefined ? G.cur : t.side];
      const src = ref(id, G.cur), me_ = who(G.cur);
      switch (c.op) {
        case 'loan': { const had = p.mana; p.mana = Math.min(10, p.mana + 3); p.loan += 3; log(src + ' gives ' + me_ + ' +' + (p.mana - had) + ' Mana; no new Mana for 3 turns.'); break; }
        case 'draw': { const had = p.hand.length; draw(p, 2); log(me_ + ' draws ' + (p.hand.length - had) + ' cards.'); break; }
        case 'heal': { const side = G.players.indexOf(tp); tp.field[t.lane].c.wounds = 0; log(src + ' restores ' + cref(side, t.lane) + ' to full Health.'); break; }
        case 'coins': { const had = p.coins; p.coins = Math.min(5, p.coins + 2); log(src + ' gives ' + me_ + ' +' + (p.coins - had) + ' Soul Coins.'); break; }
        case 'life': { const had = p.life; p.life = Math.min(20, p.life + 2); log(src + ' gives ' + me_ + ' +' + (p.life - had) + ' Life.'); break; }
        case 'freeze': G.frozenUntil = G.turnNo + 1; log(src + ": creatures can't attack this round."); break;
        case 'strike': [p, o].forEach(x => { const v = x.field[t.lane].c; if (v) { v.wounds++; log(ref(id, G.cur) + ': 1 damage to ' + cref(G.players.indexOf(x), t.lane) + '.'); } }); break;
        case 'discard': [1 - G.cur, G.cur].forEach(i => {
          const x = G.players[i];
          if (!x.hand.length) return;
          const out = x.hand.splice(Math.floor(rnd() * x.hand.length), 1)[0];
          x.dead.push(out); log(who(i) + ' discards ' + ref(out, i) + '.');
        }); break;
        case 'burrow': {
          const s = tp.field[t.lane], side = G.players.indexOf(tp);
          const gone = t.zone === 'e' ? ref(s.es[s.es.length - 1].id, side) : t.zone === 's' ? sref(side, t.lane) : cref(side, t.lane);
          log(src + ' removes ' + gone + '.');
          if (t.zone === 'e') tp.dead.push(s.es.pop().id);
          else if (t.zone === 's') { tp.dead.push(s.s.id, ...s.es.map(e => e.id)); s.s = null; s.es = []; }
          else { tp.dead.push(s.c.id, ...s.c.arts); s.c = null; }
          // si cel care joaca blestemul pierde o carte de pe aceeasi linie: creatura, altfel enchantment, altfel structura
          const m = p.field[t.lane];
          if (m.c) { log(src + ' removes ' + cref(G.cur, t.lane) + '.'); p.dead.push(m.c.id, ...m.c.arts); m.c = null; }
          else if (m.es.length) { const e = m.es.pop(); log(src + ' removes ' + ref(e.id, G.cur) + '.'); p.dead.push(e.id); }
          else if (m.s) { log(src + ' removes ' + sref(G.cur, t.lane) + '.'); p.dead.push(m.s.id); m.s = null; }
          break;
        }
        case 'stagger': [p, o].forEach(x => {
          const a = x.field[t.lane], b = x.field[t.lane2], i = G.players.indexOf(x);
          if (!a.c && !b.c) return;
          [a.c, b.c] = [b.c, a.c];
          log(src + ' moves ' + [t.lane, t.lane2].filter(l => x.field[l].c).map(l => cref(i, l)).join(' and ') + '.');
        }); break;
        case 'trade': { const a = p.field[t.lane], b = o.field[t.lane]; [a.c, b.c] = [moved(b.c, p), moved(a.c, o)]; if (a.c) log(me_ + ' takes ' + cref(G.cur, t.lane) + '.'); if (b.c) log(who(1 - G.cur) + ' takes ' + cref(1 - G.cur, t.lane) + '.'); break; }
        case 'rewind': {
          const hist = G.history, back = clone(hist[hist.length - 3]), used = back.players[back.cur];
          const i = used.hand.indexOf(id), j = used.deck.indexOf(id);
          if (i >= 0) used.hand.splice(i, 1); else if (j >= 0) used.deck.splice(j, 1);
          used.dead.push(id);
          back.history = hist.slice(0, -2);
          back.log = ['Time went back one round.', ...G.log];
          back.logPh = ['play', ...G.logPh];
          G = back;
          break;
        }
      }
    }
  }
  cleanup();
  return null;
}
const API = { plain, blocked, shielded, untap, toUntap, drawStep, toAttack, save, restore, simulate, CARDS, DECK_A, DECK_B, newGame, endTurn, attack, canAttack, play, check, need, stats, enchantApplies, sacValue, sacrifice, fresh, get G() { return G; } };
if (typeof module !== 'undefined') module.exports = API; else root.Tekton = API;
})(this);
