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

[['Desert','E'],['Savannah','E'],['Island','W'],['Iceberg','W'],['Cloud','A'],['Sky','A'],['Volcano','F'],['Magma','F'],['Ocean','W'],['Underworld','F']
].forEach((c, i) => add(91 + i, c[0], 'structure', { el: EL[c[1]], cost: 0, hp: 5 }));

const SUB = ('Mammal,Mammal,Reptile,Mammal,Human Soldier,Golem,Invertebrate,Invertebrate,Fish,Invertebrate,Human Soldier,Golem,Arthropod,Arthropod,Arthropod,Arthropod,Human Soldier,Golem,Slime,Mammal,' +
  'Bird,Goblin Barbarian,Human Soldier,Golem,Mammal,Plant,Mammal,Human,Human Pirate,Human Wizard,Human Paladin,Spirit,Spirit,Giant,Giant,Giant,Human Soldier,Mammal,Fish,Reptile,' +
  'Bird,Bird,Reptile,Mammal,Giant,Merfolk,Spirit,Beast,Mammal,Dragon').split(',');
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
/* regulile meciului: se pot schimba la Host si Computer; 0 runde = fara limita */
const DEFAULT = { minutes: 20, rounds: 0, life: 20, manaGain: 1, manaMax: 10, coinGain: 1, coinMax: 5, draw: 1, sacFull: false, freeMana: false, freeCoins: false, noTap: false, multi: true, perLine: 0 };
const LIMITS = { minutes: [0, 180], rounds: [0, 500], life: [1, 999], manaGain: [0, 100], manaMax: [0, 100], coinGain: [0, 100], coinMax: [0, 100], draw: [1, 20], perLine: [0, 100] };
function tidy(r) {
  const out = Object.assign({}, DEFAULT);
  Object.keys(DEFAULT).forEach(k => {
    const v = r ? r[k] : undefined;
    if (!LIMITS[k]) out[k] = v === undefined ? DEFAULT[k] : v === true;
    else if (Number.isFinite(v)) out[k] = Math.max(LIMITS[k][0], Math.min(LIMITS[k][1], Math.round(v)));
  });
  return out;
}
const R = () => (G && G.rules) || DEFAULT;
// 0 la maxim = fara limita; 0 pe tura = se umple pana la limita. INF tine loc de infinit (incape si in JSON)
const INF = 999;
const cap = max => max || INF;
const refill = (now, gain, max) => gain ? Math.min(cap(max), now + gain) : cap(max);
const amount = n => n >= 900 ? '∞' : n;
const custom = r => Object.keys(DEFAULT).some(k => (r || R())[k] !== DEFAULT[k]);
const cost = id => { const c = CARDS[id]; return (c.type === 'creature' ? R().freeCoins : R().freeMana) ? 0 : c.cost; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const log = (t, ph) => { G.log.unshift(t); G.logPh.unshift(ph || G.phase); };
const me = () => G.players[G.cur];
const opp = () => G.players[1 - G.cur];
const clone = o => JSON.parse(JSON.stringify(o));
// in jurnal: ⟪pi⟫ = jucator, ⟦id,pi,atac,viata,max,puteri,slabiciuni⟧ = carte cu starea de atunci
const who = pi => '⟪' + pi + '⟫';
const ref = (id, pi) => '⟦' + id + ',' + pi + '⟧';
function cref(pi, li, c) {
  const st = stats(pi, li, c), id = c.id;
  return '⟦' + [id, pi, st.atk, st.hp, st.max, st.str.join('|'), st.weak.join('|')].join(',') + '⟧';
}
function sref(pi, li) {
  const s = G.players[pi].field[li].s, hp = CARDS[s.id].hp;
  return '⟦' + [s.id, pi, '', Math.max(0, hp - s.wounds), hp].join(',') + '⟧';
}
const plain = t => t.replace(/⟪(\d)⟫/g, (m, i) => G.players[i].name).replace(/⟦(\d+)[^⟧]*⟧/g, (m, id) => CARDS[id].name);

// copie a starii (istoricul nu se modifica, deci ramane comun)
const save = s => { s = s || G; return Object.assign(clone(Object.assign({}, s, { history: [] })), { history: s.history }); };
// partidele salvate inainte de creaturile multiple (o singura creatura pe slot)
const upgrade = s => (s.players.forEach(p => {
  p.field.forEach(f => { if (!f.cs) { f.cs = f.c ? [f.c] : []; delete f.c; } });
  if (Array.isArray(p.deck)) Object.assign(p, pack(p.deck));
  if (p.seed === undefined) p.seed = newSeed();
}), s);
const restore = s => { G = upgrade(s); };
// ruleaza o mutare de proba, fara zaruri (Erratic nimereste)
function simulate(fn) { const r = rnd; rnd = () => 0.75; try { fn(); } finally { rnd = r; } }

// manual[i] = jucatorul i isi face singur untap si trage cartea
// own = [deck | null, deck | null]; cine nu are deck facut primeste cartile ramase de la celalalt
function newGame(random, names, manual, own, rules) {
  rnd = random || Math.random;
  // cine nu are deck primeste un deck standard; daca al celuilalt are 50 de carti diferite, restul de 50
  const spare = d => {
    const ids = d.map(e => Array.isArray(e) ? e[0] : e);
    return d.length === 50 && d.every(e => !Array.isArray(e)) ? range(1, 100).filter(n => !ids.includes(n)).slice(0, 50) : shuffle([DECK_A, DECK_B])[0];
  };
  const decks = own && (own[0] || own[1]) ? [own[0] || spare(own[1]), own[1] || spare(own[0])] : shuffle([DECK_A, DECK_B]);
  const R_ = tidy(rules);
  G = { pending: null, manual: manual || [false, false], phase: 'start', logPh: [], cur: 0, turnNo: 0, frozenUntil: 0, winner: null, log: [], history: [], rules: tidy(rules),
    players: decks.map((d, i) => ({ name: names ? names[i] : 'Player ' + (i + 1), life: R_.life, coins: 0, mana: 0, loan: 0, turns: 0,
      ...pack(d), seed: newSeed(), hand: [], dead: [], field: [0,1,2,3].map(() => ({ cs: [], s: null, es: [] })) })) };
  G.players.forEach(p => draw(p, 5));
  G.cur = rnd() < 0.5 ? 0 : 1;
  startTurn();
  if (custom()) log('Custom rules: this match does not change your score.', 'start');
  return G;
}
// deckul tine cate bucati are din fiecare carte ({id: bucati}, left = total), ca sa poata avea oricat de multe
function pack(cards) {
  const deck = {};
  let left = 0;
  cards.forEach(e => { const [id, n] = Array.isArray(e) ? e : [e, 1]; deck[id] = (deck[id] || 0) + n; left += n; });
  return { deck, left };
}
function takeOut(p, id) { if (!p.deck[id]) return false; if (!--p.deck[id]) delete p.deck[id]; p.left--; return true; }
// ordinea deckului e hotarata de la inceputul meciului (seed): daca dai inapoi, tragi aceeasi carte.
// Numarul depinde doar de seed si de cate carti au ramas, deci merge si cu un deck de un milion.
function pick(seed, left) {
  let h = (seed ^ Math.imul(left, 0x9E3779B1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return Math.floor(((h ^ (h >>> 16)) >>> 0) / 4294967296 * left);
}
const newSeed = () => Math.floor(rnd() * 4294967296) >>> 0;
// sansa fiecarei carti = cate bucati mai ai din ea
function draw(p, n) {
  while (n-- > 0 && p.left > 0) {
    let r = pick(p.seed, p.left);
    for (const id in p.deck) if ((r -= p.deck[id]) < 0) { takeOut(p, id); p.hand.push(+id); break; }
  }
}

// Enchantment pe structura: doar pentru creatura de acelasi element. Pe zona goala: orice creatura, o runda.
const enchantApplies = (slot, c) => !!c && (!slot.s || CARDS[c.id].el === CARDS[slot.s.id].el);
// o creatura se cauta dupa uid (pe o linie pot sta oricate)
const find = (pi, li, u) => G.players[pi].field[li].cs.find(c => c.uid === u) || null;
function where(u) {
  for (let pi = 0; pi < 2; pi++) for (let li = 0; li < 4; li++) { const c = find(pi, li, u); if (c) return { pi, li, c }; }
  return null;
}
const OPPOSITES = [['Fast', 'Slow'], ['Untired', 'Tired'], ['Awake', 'Sleepy']];
function stats(pi, li, u) {
  const slot = G.players[pi].field[li], c = typeof u === 'object' ? u : find(pi, li, u);
  if (!c) return null;
  const card = CARDS[c.id], str = new Set(), weak = new Set();
  if (card.s) str.add(card.s);
  if (card.w) weak.add(card.w);
  let atk = card.atk, max = card.hp, revoke = false;
  const apply = fx => { atk += fx.atk || 0; max += fx.hp || 0; if (fx.s) str.add(fx.s); if (fx.w) weak.add(fx.w); if (fx.revoke) revoke = true; };
  c.arts.forEach(id => apply(CARDS[id].fx));
  if (enchantApplies(slot, c)) slot.es.forEach(e => { apply(CARDS[e.id].fx); atk += e.stacks; });
  if (revoke) weak.clear();
  // abilitatile opuse se anuleaza intre ele: cartea ramane fara niciuna
  OPPOSITES.forEach(([s, w]) => { if (str.has(s) && weak.has(w)) { str.delete(s); weak.delete(w); } });
  const has = k => str.has(k) || weak.has(k);
  return { atk, max, hp: max - c.wounds, str: [...str], weak: [...weak], has };
}

function cleanup() {
  G.players.forEach((p, pi) => p.field.forEach((slot, li) => {
    slot.cs.slice().forEach(c => { if (stats(pi, li, c).hp <= 0) kill(pi, li, c); });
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
function effect(id, pi, li, c) {
  const fx = CARDS[id].fx, src = ref(id, pi), to = cref(pi, li, c);
  if (fx.revoke) return log(src + ' removes the weaknesses of ' + to + '.');
  if (fx.grow) return log(src + ' gives ' + to + ' +1 Damage every round.');
  if (fx.regen) return log(src + ' heals ' + to + ' 1 Health every round.');
  const gets = [fx.atk && '+' + fx.atk + ' Damage', fx.hp && '+' + fx.hp + ' Health', fx.s, fx.w].filter(Boolean);
  log(src + ' gives ' + to + ' ' + gets.join(' and ') + '.');
}
function enchantEffect(pi, li, id, only) {
  const slot = G.players[pi].field[li];
  (only ? [only] : slot.cs).forEach(c => {
    if (enchantApplies(slot, c)) effect(id, pi, li, c);
    else log(ref(id, pi) + ' has no effect on ' + cref(pi, li, c) + ' (different element).');
  });
}
function kill(pi, li, c, how) {
  const p = G.players[pi];
  // cartea ajunsa in Dead e din nou cea tiparita, fara modificari
  log(ref(c.id, pi) + (how || ' died') + '.');
  p.dead.push(c.id, ...c.arts);
  p.field[li].cs.splice(p.field[li].cs.indexOf(c), 1);
}

function startTurn() {
  G.turnNo++;
  G.phase = 'start';
  const p = me(); p.turns++;
  log('— Turn ' + G.turnNo + ': ' + who(G.cur), 'turn');
  p.field.forEach((slot, li) => {
    slot.es.forEach(e => {
      const fx = CARDS[e.id].fx, on = slot.cs.filter(c => enchantApplies(slot, c));
      if (!on.length) return;
      if (fx.grow && slot.s) { e.stacks++; on.forEach(c => log(ref(e.id, G.cur) + ' gives ' + cref(G.cur, li, c) + ' +1 Damage.')); }
      if (fx.regen) on.forEach(c => { if (c.wounds > 0) { c.wounds = Math.max(0, c.wounds - fx.regen); log(ref(e.id, G.cur) + ' heals ' + cref(G.cur, li, c) + ' 1 Health.'); } });
    });
    // untap; Tired ramane in tap inca o tura
    slot.cs.forEach(c => {
      if (c.tapped) {
        const st = stats(G.cur, li, c);
        c.hold = st.has('Tired') && !st.has('Untired') && c.lastAtk > 0 && p.turns - c.lastAtk < 2;
        if (!G.manual[G.cur]) {
          c.tapped = c.hold;
          if (!c.hold) log(who(G.cur) + ' untaps ' + cref(G.cur, li, c) + '.', 'untap');
        }
      }
      if (stats(G.cur, li, c).has('Sick')) { c.wounds++; log(cref(G.cur, li, c) + ' loses 1 health (Sick).'); }
    });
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
const toUntap = () => me().field.flatMap(slot => slot.cs.filter(c => c.tapped && !c.hold).map(c => c.uid));
function untap(u) {
  if (G.phase !== 'untap' || !toUntap().includes(u)) return false;
  const { li, c } = where(u);
  c.tapped = false;
  log(who(G.cur) + ' untaps ' + cref(G.cur, li, c) + '.');
  if (!toUntap().length) G.phase = 'draw';
  return true;
}
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
// trage cartea si primeste Soul Coin + Mana; de aici incepe faza de pus carti
function drawStep() {
  const p = me();
  G.phase = 'draw';
  const drew = p.left > 0, coins = p.coins, mana = p.mana;
  const held = p.hand.length;
  draw(p, R().draw);
  p.coins = refill(p.coins, R().coinGain, R().coinMax);
  if (p.loan > 0) p.loan--; else p.mana = refill(p.mana, R().manaGain, R().manaMax);
  // scrie doar ce a primit cu adevarat (la maxim sau cu Loan nu primeste)
  const got = [p.coins > coins && (p.coins >= 900 ? '∞ Soul Coins' : plural(p.coins - coins, 'Soul Coin')), p.mana > mana && (p.mana >= 900 ? '∞' : p.mana - mana) + ' Mana'].filter(Boolean).join(' and ');
  const n = p.hand.length - held;
  const did = [drew && n > 0 && (n === 1 ? 'draws a card' : 'draws ' + n + ' cards'), got && 'collects ' + got].filter(Boolean).join(' and ');
  if (did) log(who(G.cur) + ' ' + did + '.');
  G.phase = 'play';
  const snap = clone(Object.assign({}, G, { history: [] }));
  G.history.push(snap); if (G.history.length > 4) G.history.shift();
}
function toAttack() { if (G.phase === 'play') G.phase = 'attack'; }
function endTurn() {
  if (G.winner !== null || G.pending || G.discard) return;
  // limita de runde: castiga cine are mai multa viata; la egalitate e remiza (winner = -1)
  if (R().rounds && G.turnNo >= R().rounds * 2) {
    const [a, b] = G.players.map(p => p.life);
    G.winner = a === b ? -1 : a > b ? 0 : 1;
    return log('Round limit reached: ' + (G.winner < 0 ? "it's a draw." : who(G.winner) + ' wins with more Life.'));
  }
  G.cur = 1 - G.cur; startTurn();
}

// Fire nu poate rani Water, Water pe Wind, Wind pe Earth, Earth pe Fire (nici atacand, nici ripostand),
// decat daca are pe linia lui o structura de elementul lui
const WEAK_TO = { Fire: 'Water', Water: 'Wind', Wind: 'Earth', Earth: 'Fire' };
function helpless(slot, c, targetId) {
  const el = CARDS[c.id].el;
  return CARDS[targetId].el === WEAK_TO[el] && !(slot.s && CARDS[slot.s.id].el === el);
}
// Blockade: odata ce a aparat, e de neatins tot restul turei si in urmatoarea tura a adversarului,
// iar linia ei (structura si jucatorul) e aparata
function shielded(to) {
  return opp().field[to].cs.some(c => stats(1 - G.cur, to, c).has('Blockade') && (c.hitTurn === G.turnNo || G.turnNo - c.hitTurn === 2));
}
// creatura c de pe linia li nu poate ataca linia `to`
function blocked(li, to, c) {
  if (shielded(to)) return true;
  const foe = opp().field[to], up = foe.cs.filter(x => !x.tapped), targets = up.length ? up : foe.s ? [foe.s] : [];
  return targets.some(t => helpless(me().field[li], c, t.id));
}
// mai multe pe linie = un singur atac pe tura, cu toti odata; dupa el tura s-a terminat
const spent = () => !!R().multi && G.attacked === G.turnNo;
// gata de atac, fara sa ne uitam la elemente si la Blockade
function ready(u) {
  if (G.winner !== null || G.pending || G.discard || (G.phase !== 'play' && G.phase !== 'attack')) return false;
  const at = where(u);
  if (!at || at.pi !== G.cur) return false;
  const { li, c } = at, p = me();
  if (c.tapped || c.lastAtk === p.turns || spent()) return false;
  const st = stats(G.cur, li, c), age = p.turns - c.born;
  if (G.turnNo <= G.frozenUntil) return false;
  if (age < (st.has('Awake') ? 0 : st.has('Sleepy') ? 2 : 1)) return false;
  return !(st.has('Fear') && !c.provoked);
}
const reaches = (li, to, c) => to === li || stats(G.cur, li, c).has('Flying');
// o creatura pe care elementul o opreste poate merge alaturi de una care poate ataca linia
function canAttack(u) {
  if (!ready(u)) return false;
  const { li, c } = where(u);
  return [0, 1, 2, 3].some(to => reaches(li, to, c) && !shielded(to)
    && (!blocked(li, to, c) || me().field[li].cs.some(x => ready(x.uid) && reaches(li, to, x) && !blocked(li, to, x))));
}
// o lovitura de marimea dmg; intoarce cat din ea s-a consumat pe tinta
function hit(atk, def, dmg, back, last = true) {
  const a = stats(atk.pi, atk.li, atk.c), d = stats(def.pi, def.li, def.c);
  const an = cref(atk.pi, atk.li, atk.c), tn = cref(def.pi, def.li, def.c);
  if (d.has('Slip') && rnd() < 0.5) { log(tn + ' deflects the attack (Slip).'); return 0; }
  if (a.has('Unyielding') && dmg <= d.hp) { log(an + " can't get past " + tn + "'s health (Unyielding)."); return dmg; }
  if (d.has('Bulk') && dmg <= d.hp) { log(tn + ' resists (Bulk).'); return dmg; }
  // cu mai multi aparatori, fiecare primeste cat sa moara, restul trece la urmatorul
  const deal = last ? dmg : Math.min(dmg, d.hp);
  def.c.wounds += deal; log(an + (back ? ' strikes back at ' : ' hits ') + cref(def.pi, def.li, def.c) + ' for ' + deal + '.');
  return deal;
}
// un atacator contra celor care il apara. Cine e mai rapid loveste primul; la egalitate atacatorul. Cine moare nu mai loveste
function duel(a, ds) {
  const speed = s => s.has('Fast') ? 1 : s.has('Slow') ? -1 : 0;
  const st = x => stats(x.pi, x.li, x.c), alive = x => st(x).hp > 0;
  const cant = (from, to) => {
    if (!helpless(G.players[from.pi].field[from.li], from.c, to.c.id)) return false;
    log(cref(from.pi, from.li, from.c) + " can't damage " + cref(to.pi, to.li, to.c) + ' without a ' + CARDS[from.c.id].el + ' structure.');
    return true;
  };
  const misses = (x, s) => { if (!s.has('Erratic') || rnd() >= 0.5) return false; log(cref(x.pi, x.li, x.c) + ' misses (Erratic).'); return true; };
  const back = (d, double) => { if (!cant(d, a) && !misses(d, st(d))) hit(d, a, st(d).atk * (double ? 2 : 1), true); };
  const atk = st(a);
  const first = ds.filter(d => speed(st(d)) > speed(atk)), rest = ds.filter(d => !first.includes(d));
  for (const d of first) {
    if (!alive(a)) return;
    log(cref(d.pi, d.li, d.c) + ' strikes first (' + (st(d).has('Fast') ? 'Fast' : CARDS[a.c.id].name + ' is Slow') + ').');
    back(d, false);
  }
  if (!alive(a)) return;
  // atacatorul isi imparte damage-ul intre aparatori, in ordinea in care au fost alesi
  const targets = ds.filter(d => !cant(a, d));
  let left = targets.length && !misses(a, atk) ? atk.atk : 0;
  targets.forEach((d, i) => { if (left > 0) left -= hit(a, d, left, false, i === targets.length - 1); });
  for (const d of rest) {
    if (!alive(a)) return;
    if (alive(d)) back(d, false);
    else if (st(d).has('Sacrificed')) back(d, true);
  }
}
// ataca cu oricate creaturi, de pe oricate linii. Fiecare merge drept; cele cu Flying merg pe linia `to`, daca e data.
// Daca adversarul are cu ce apara, atacul asteapta (G.pending) sa aleaga el cine pe cine apara
function attack(uids, to) {
  uids = [].concat(uids);
  if (!uids.length || new Set(uids).size !== uids.length || !uids.every(canAttack)) return false;
  const atk = uids.map(where), lanes = {};
  // `to` = o linie pentru toti cei cu Flying, sau { uid: linie } cand fiecare are linia lui
  const each = typeof to === 'object';
  atk.forEach(a => {
    const want = each ? to[a.c.uid] : to;
    lanes[a.c.uid] = want !== undefined && reaches(a.li, want, a.c) ? want : a.li;
  });
  if (!each && to !== undefined && !atk.some(a => lanes[a.c.uid] === to)) return false;
  // pe fiecare linie atacata, macar unul trebuie sa poata ataca singur
  if (atk.some(x => atk.filter(a => lanes[a.c.uid] === lanes[x.c.uid]).every(a => blocked(a.li, lanes[a.c.uid], a.c)))) return false;
  atk.forEach(a => {
    a.c.lastAtk = me().turns;
    const st = stats(a.pi, a.li, a.c);
    a.c.tapped = !st.has('Untired') && !R().noTap;
  });
  G.phase = 'attack';
  G.attacked = G.turnNo;
  G.pending = { to: lanes, uids };
  log(who(G.cur) + ' attacks with ' + atk.map(a => cref(a.pi, a.li, a.c)).join(' and ') + '.');
  const guards = u => opp().field[lanes[u]].cs.filter(c => !c.tapped);
  // clasic (o creatura pe linie): cine sta in fata apara singur; altfel alege adversarul
  if (!R().multi) block(guards(uids[0]).length ? { [uids[0]]: guards(uids[0]).map(c => c.uid) } : {});
  else if (!uids.some(u => guards(u).length)) block({});
  return true;
}
// blocks: { uid atacator: [uid aparatori] }. Mai multi pot apara acelasi atacator, dar fiecare doar unul.
// Cine nu e aparat loveste structura, apoi jucatorul
const guardsOf = (blocks, a) => [].concat(blocks[a] || []);
function canBlock(blocks) {
  if (!G.pending) return false;
  const used = Object.keys(blocks).flatMap(a => guardsOf(blocks, a));
  // fiecare aparator sta pe linia in care vine atacatorul lui
  return new Set(used).size === used.length && Object.keys(blocks).every(a => G.pending.uids.includes(+a)
    && guardsOf(blocks, a).every(d => opp().field[G.pending.to[a]].cs.some(c => c.uid === d && !c.tapped)));
}
// order = atacatorii in ordinea in care i-a ales aparatorul; asa se calculeaza luptele
function block(blocks, order) {
  blocks = blocks || {};
  if (!canBlock(blocks)) return false;
  const { to, uids } = G.pending, oi = 1 - G.cur, o = opp();
  const first = [...new Set(order || [])].filter(u => uids.includes(u) && guardsOf(blocks, u).length);
  G.pending = null;
  // aleg toti inainte de lovituri: cine apara e "provocat" si, cu Blockade, pune linia la adapost
  const pairs = first.concat(uids.filter(u => !first.includes(u))).map(u => [where(u), guardsOf(blocks, u).map(where)]);
  const used = pairs.flatMap(p => p[1].map(d => d.c.uid));
  pairs.forEach(([, ds]) => ds.forEach(d => { d.c.provoked = true; d.c.hitTurn = G.turnNo; }));
  pairs.forEach(([a, ds]) => {
    if (!where(a.c.uid) || G.winner !== null) return;
    const lane = to[a.c.uid], slot = o.field[lane], st = stats(a.pi, a.li, a.c);
    if (ds.length) duel(a, ds);
    // neaparat, dar pe linie sta liber un element pe care nu-l poate rani (foc / apa): tot nu trece
    else if (slot.cs.some(x => !x.tapped && !used.includes(x.uid) && helpless(me().field[a.li], a.c, x.id)))
      log(cref(a.pi, a.li, a.c) + " can't get past without a " + CARDS[a.c.id].el + ' structure.');
    else if (slot.s) {
      if (helpless(me().field[a.li], a.c, slot.s.id)) log(cref(a.pi, a.li, a.c) + " can't damage " + sref(oi, lane) + ' without a ' + CARDS[a.c.id].el + ' structure.');
      else { slot.s.wounds += st.atk; log(cref(a.pi, a.li, a.c) + ' hits ' + sref(oi, lane) + ' for ' + st.atk + '.'); }
    } else if (st.has('Erratic') && rnd() < 0.5) log(cref(a.pi, a.li, a.c) + ' misses (Erratic).');
    else { o.life -= st.atk; log(cref(a.pi, a.li, a.c) + ' hits ' + who(oi) + ' for ' + st.atk + '.'); }
    cleanup();
  });
  cleanup();
  return true;
}
// cine are de facut ceva acum: la aparare, adversarul celui care e la rand
const actor = () => G.discard ? G.discard[0] : G.pending ? 1 - G.cur : G.cur;
// cartea aleasa de cel care trebuie sa arunce
function discard(hi) {
  if (!G.discard || G.winner !== null) return false;
  const pi = G.discard[0], p = G.players[pi];
  if (!(hi >= 0 && hi < p.hand.length)) return false;
  const out = p.hand.splice(hi, 1)[0];
  p.dead.push(out); log(who(pi) + ' discards ' + ref(out, pi) + '.');
  G.discard.shift();
  if (!G.discard.length) delete G.discard;
  return true;
}

// Ce tinta cere cartea
function need(id) {
  const c = CARDS[id];
  if (c.type === 'creature') return 'lane';
  if (c.type === 'artifact') return 'ownCreature';
  if (c.type === 'structure') return 'structureLane';
  if (c.type === 'enchantment') return 'enchantLane';
  return { heal: 'anyCreature', strike: 'line', burrow: 'enemyCard', stagger: 'twoOwn', trade: 'tradePair' }[c.op] || 'none';
}
// o creatura de pe masa sacrificata valoreaza 1 Soul Coin, oricat ar fi costat
// o creatura pusa chiar in tura asta nu poate fi sacrificata
const fresh = u => { const at = where(u); return !!at && at.c.born === G.players[at.pi].turns; };
// cu regula sacFull creatura valoreaza cati Soul Coins costa
const mine = u => { const at = where(u); return at && at.pi === G.cur ? at : null; };
const sacValue = uids => uids.reduce((n, u) => n + (mine(u) && !fresh(u) ? (R().sacFull ? CARDS[mine(u).c.id].cost : 1) : 0), 0);
const TOO_NEW = "You can't sacrifice a creature you placed this turn.";
// iei o creatura de pe masa si o arunci: primesti 1 Soul Coin, pe care il poti folosi la alta carte
function sacrifice(u) {
  const p = me(), at = mine(u);
  if (G.winner !== null || G.phase !== 'play') return 'You can only sacrifice before attacking.';
  if (!at) return 'There is no creature there.';
  if (fresh(u)) return TOO_NEW;
  if (p.coins >= cap(R().coinMax)) return 'You already have ' + (p.coins >= 900 ? '∞ Soul Coins' : plural(p.coins, 'Soul Coin')) + '.';
  const had = p.coins, worth = sacValue([u]);
  kill(G.cur, at.li, at.c, ' was sacrificed');
  p.coins = Math.min(cap(R().coinMax), p.coins + worth);
  log(who(G.cur) + ' collects ' + plural(p.coins - had, 'Soul Coin') + '.');
  cleanup();
  return null;
}

/* t: {side, lane, lane2, zone}; sac: liniile cu creaturi sacrificate */
function check(hi, t, sac) {
  const p = me(), id = p.hand[hi], c = CARDS[id];
  t = t || {}; sac = sac || [];
  if (!c || G.winner !== null) return "You can't do that.";
  if (G.pending) return 'Wait until the attack is resolved.';
  if (G.discard) return 'A card has to be discarded first.';
  if (G.phase === 'attack') return "You can't play cards after attacking.";
  if (G.phase !== 'play') return 'Untap and draw a card first.';
  if (c.type === 'creature') {
    if (sac.some(u => !mine(u)) || new Set(sac).size !== sac.length) return 'Invalid sacrifice.';
    if (sac.some(fresh)) return TOO_NEW;
    if (p.coins + sacValue(sac) < cost(id)) return 'Not enough Soul Coins (you can sacrifice creatures).';
    if (!p.field[t.lane]) return 'Choose one of your lines.';
    // standard o singura creatura pe linie (cea sacrificata acum elibereaza locul)
    // cate creaturi incap pe o linie (0 = oricate); cele sacrificate acum isi elibereaza locul
    const here = p.field[t.lane].cs.filter(x => !sac.includes(x.uid)).length, room = R().multi ? R().perLine || Infinity : 1;
    return here < room ? null : R().multi ? 'That line is full.' : 'That line already has a creature.';
  }
  if (p.mana < cost(id)) return 'Not enough Mana.';
  const own = p.field[t.lane], side = t.side === undefined ? G.cur : t.side;
  const tgt = t.lane === undefined ? null : G.players[side].field[t.lane];
  switch (need(id)) {
    case 'ownCreature': return side === G.cur && own && find(side, t.lane, t.u) ? null : 'Choose one of your creatures.';
    case 'structureLane': return side === G.cur && own && !own.s ? null : 'Choose a zone without a structure.';
    case 'enchantLane': return side === G.cur && own ? null : 'Choose one of your zones.';
    case 'anyCreature': return side === G.cur && tgt && find(side, t.lane, t.u) ? null : 'Spells only work on your own creatures.';
    case 'line': return tgt ? null : 'Choose a line.';
    case 'enemyCard': return tgt && side !== G.cur && (t.zone === 'e' ? tgt.es.length : t.zone === 's' ? tgt.s : find(side, t.lane, t.u)) ? null : "Choose an opponent's card on the field.";
    // Stagger: doua creaturi de-ale tale de pe linii diferite
    case 'twoOwn': return mine(t.u) && mine(t.u2) && mine(t.u).li !== mine(t.u2).li ? null : 'Choose two of your creatures on different lines.';
    // Trader: o creatura de-a ta si una a adversarului de pe aceeasi linie
    case 'tradePair': { const a = mine(t.u), b = where(t.u2); return a && b && b.pi !== G.cur && a.li === b.li ? null : 'Choose your creature and an opposing creature on the same line.'; }
  }
  if (c.op === 'rewind' && G.history.length < 3) return 'There is no round to reverse yet.';
  if (c.op === 'discard' && !opp().hand.length && p.hand.length < 2) return 'Nobody has a card to discard.';
  return null;
}
const moved = (c, p) => { c.born = p.turns; c.lastAtk = 0; return c; };

function play(hi, t, sac) {
  const err = check(hi, t, sac);
  if (err) return err;
  t = t || {}; sac = sac || [];
  const p = me(), o = opp(), id = p.hand.splice(hi, 1)[0], c = CARDS[id];
  const said = (tail) => log(who(G.cur) + ' plays ' + tail + '.');
  if (c.type === 'creature') {
    // ce trece peste pret ramane la tine doar cand creatura valoreaza cat costa
    const left = p.coins + sacValue(sac) - cost(id);
    p.coins = R().sacFull ? Math.min(cap(R().coinMax), left) : p.coins - Math.max(0, cost(id) - sacValue(sac));
    sac.forEach(u => { const at = where(u); kill(G.cur, at.li, at.c, ' was sacrificed'); });
    // x = unde ai pus-o in patratul liniei (0 stanga, 1 dreapta)
    const made = { uid: uid++, id, wounds: 0, born: p.turns, arts: [], lastAtk: 0, tapped: false };
    if (Number.isFinite(t.x)) made.x = Math.max(0, Math.min(1, t.x));
    p.field[t.lane].cs.push(made);
    said(cref(G.cur, t.lane, made));
    p.field[t.lane].es.forEach(e => enchantEffect(G.cur, t.lane, e.id, made));
  } else {
    p.mana -= cost(id);
    const slot = t.lane === undefined ? null : p.field[t.lane];
    if (c.type === 'artifact') { const on = find(G.cur, t.lane, t.u); on.arts.push(id); said(ref(id, G.cur) + ' on ' + cref(G.cur, t.lane, on)); effect(id, G.cur, t.lane, on); }
    else if (c.type === 'structure') {
      // enchantment-urile puse pe linie in tura asta raman definitiv sub structura
      slot.s = { id, wounds: 0 }; said(sref(G.cur, t.lane));
      slot.cs.filter(x => !enchantApplies(slot, x)).forEach(x => slot.es.forEach(e => enchantEffect(G.cur, t.lane, e.id, x)));
    }
    else if (c.type === 'enchantment') { slot.es.push({ id, placed: G.turnNo, stacks: c.fx.grow ? 1 : 0 }); said(ref(id, G.cur) + (slot.s ? ' on ' + sref(G.cur, t.lane) : '')); enchantEffect(G.cur, t.lane, id); }
    else {
      said(ref(id, G.cur));
      p.dead.push(id);
      const side = t.side === undefined ? G.cur : t.side, tp = G.players[side];
      const src = ref(id, G.cur), me_ = who(G.cur);
      switch (c.op) {
        case 'loan': { const had = p.mana; p.mana = Math.min(cap(R().manaMax), p.mana + 3); p.loan += 3; log(src + ' gives ' + me_ + ' +' + (p.mana - had) + ' Mana; no new Mana for 3 turns.'); break; }
        case 'draw': { const had = p.hand.length; draw(p, 2); log(me_ + ' draws ' + (p.hand.length - had) + ' cards.'); break; }
        case 'heal': { const x = find(side, t.lane, t.u); x.wounds = 0; log(src + ' restores ' + cref(side, t.lane, x) + ' to full Health.'); break; }
        case 'coins': { const had = p.coins; p.coins = Math.min(cap(R().coinMax), p.coins + 2); log(src + ' gives ' + me_ + ' +' + (p.coins - had) + ' Soul Coins.'); break; }
        case 'life': { const had = p.life; p.life = Math.min(R().life, p.life + 2); log(src + ' gives ' + me_ + ' +' + (p.life - had) + ' Life.'); break; }
        case 'freeze': G.frozenUntil = G.turnNo + 1; log(src + ": creatures can't attack this round."); break;
        case 'strike': [p, o].forEach(x => x.field[t.lane].cs.forEach(v => { v.wounds++; log(ref(id, G.cur) + ': 1 damage to ' + cref(G.players.indexOf(x), t.lane, v) + '.'); })); break;
        // fiecare isi alege singur cartea: intai cel care a jucat-o, apoi adversarul
        case 'discard': {
          const who_ = [G.cur, 1 - G.cur].filter(i => G.players[i].hand.length);
          if (who_.length) G.discard = who_;
          break;
        }
        case 'burrow': {
          const z = tp.field[t.lane], m = p.field[t.lane];
          const take = (slot_, owner, x) => { slot_.cs.splice(slot_.cs.indexOf(x), 1); owner.dead.push(x.id, ...x.arts); };
          if (t.zone === 'e') { const e = z.es.pop(); log(src + ' removes ' + ref(e.id, side) + '.'); tp.dead.push(e.id); }
          else if (t.zone === 's') { log(src + ' removes ' + sref(side, t.lane) + '.'); tp.dead.push(z.s.id, ...z.es.map(e => e.id)); z.s = null; z.es = []; }
          else { const x = find(side, t.lane, t.u); log(src + ' removes ' + cref(side, t.lane, x) + '.'); take(z, tp, x); }
          // si cel care joaca blestemul pierde o carte de pe aceeasi linie: ultima creatura, altfel enchantment, altfel structura
          const x = m.cs[m.cs.length - 1];
          if (x) { log(src + ' removes ' + cref(G.cur, t.lane, x) + '.'); take(m, p, x); }
          else if (m.es.length) { const e = m.es.pop(); log(src + ' removes ' + ref(e.id, G.cur) + '.'); p.dead.push(e.id); }
          else if (m.s) { log(src + ' removes ' + sref(G.cur, t.lane) + '.'); p.dead.push(m.s.id); m.s = null; }
          break;
        }
        // schimba intre ele doar cele doua creaturi alese (fiecare ia locul celeilalte)
        case 'stagger': {
          const a = where(t.u), b = where(t.u2), from = p.field[a.li].cs, to = p.field[b.li].cs;
          from[from.indexOf(a.c)] = b.c; to[to.indexOf(b.c)] = a.c;
          [a.c.x, b.c.x] = [b.c.x, a.c.x];
          log(src + ' switches ' + cref(G.cur, b.li, a.c) + ' and ' + cref(G.cur, a.li, b.c) + '.');
          break;
        }
        case 'trade': {
          const a = where(t.u), b = where(t.u2), from = p.field[a.li].cs, to = o.field[a.li].cs;
          from[from.indexOf(a.c)] = moved(b.c, p); to[to.indexOf(b.c)] = moved(a.c, o);
          [a.c.x, b.c.x] = [b.c.x, a.c.x];
          log(me_ + ' takes ' + cref(G.cur, a.li, b.c) + '.');
          log(who(1 - G.cur) + ' takes ' + cref(1 - G.cur, a.li, a.c) + '.');
          break;
        }
        case 'rewind': {
          const hist = G.history, back = clone(hist[hist.length - 3]), used = back.players[back.cur];
          const i = used.hand.indexOf(id);
          if (i >= 0) used.hand.splice(i, 1); else takeOut(used, id);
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
const API = { discard, spent, block, canBlock, actor, where, find, DEFAULT, tidy, custom, cost, plain, blocked, shielded, untap, toUntap, drawStep, toAttack, save, restore, simulate, CARDS, DECK_A, DECK_B, newGame, endTurn, attack, canAttack, play, check, need, stats, enchantApplies, sacValue, sacrifice, fresh, get G() { return G; } };
if (typeof module !== 'undefined') module.exports = API; else root.Tekton = API;
})(this);
