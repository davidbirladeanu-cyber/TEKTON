/* Tekton - conturi, rank, istoric, prieteni si deck (fara DOM).
   Cu config.js contul sta pe server, iar in browser ramane o copie ca sa mearga si fara net. */
(function (root) {
const store = root.localStorage || (() => { const m = {}; return { getItem: k => k in m ? m[k] : null, setItem: (k, v) => m[k] = String(v), removeItem: k => delete m[k] }; })();
const read = (k, d) => { try { return JSON.parse(store.getItem(k)) ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} };
const all = () => read('tektonAccounts', {});
const NAME = /^[A-Za-z0-9_ ]{3,16}$/;
const okName = n => typeof n === 'string' && NAME.test(n) && n === n.trim();

// parola nu se pastreaza, doar amprenta ei
async function hash(salt, pass) {
  const text = salt + ':' + pass, c = root.crypto;
  if (c && c.subtle) {
    const d = await c.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return 'f' + (h >>> 0).toString(16);
}
// conturile vechi primesc campurile noi; prietenii adaugati fara acceptare devin cereri trimise
function upgrade(a) {
  if (a.elo === undefined) a.elo = START;
  if (!a.sent) { a.sent = a.friends || []; a.friends = []; a.requests = []; a.declined = []; }
  return a;
}
const current = () => { const k = read('tektonUser', null), a = k && all()[k]; return a ? upgrade(a) : null; };
function update(fn) {
  const k = read('tektonUser', null), list = all();
  if (!k || !list[k]) return null;
  fn(upgrade(list[k]));
  if (server()) list[k].dirty = true;
  write('tektonAccounts', list);
  if (server()) push();
  return list[k];
}

/* ---------- server ---------- */
const server = () => root.TEKTON_SUPABASE;
// intoarce raspunsul serverului sau null daca nu se poate ajunge la el
async function rpc(fn, args) {
  const s = server(), body = JSON.stringify(args);
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl && setTimeout(() => ctl.abort(), 8000);
  try {
    // keepalive: salvarea pleaca si daca inchizi fereastra (merge doar sub 64 KB)
    const r = await root.fetch(s.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: s.key, 'Content-Type': 'application/json' },
      body, keepalive: body.length < 60000, signal: ctl?.signal });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; } finally { clearTimeout(timer); }
}
const SYNCED = ['history', 'friends', 'sent', 'requests', 'declined', 'decks', 'active', 'deck'];
const pack = a => Object.fromEntries(SYNCED.filter(f => a[f] !== undefined).map(f => [f, a[f]]));
// contul de pe server peste copia locala; ce nu s-a trimis inca nu se pierde
function merge(remote, local) {
  const a = { history: [], ...remote.data, name: remote.name, elo: remote.elo, ver: remote.ver, dirty: false };
  if (local) Object.assign(a, { token: local.token, salt: local.salt, hash: local.hash });
  if (local?.dirty && local.ver) {
    const known = new Set(a.history.map(h => h.date)), extra = local.history.filter(h => !known.has(h.date));
    const elo = Math.max(0, Math.min(3000, a.elo + extra.reduce((s, h) => s + (h.delta || 0), 0)));
    Object.assign(a, pack(local), { history: a.history.concat(extra).sort((x, y) => y.date - x.date).slice(0, 200), elo, dirty: true });
  }
  return upgrade(a);
}
function save(k, a) { const list = all(); list[k] = a; write('tektonAccounts', list); }
let queue = Promise.resolve();
const push = (k = read('tektonUser', null)) => queue = queue.then(() => send(k)).catch(() => {});
async function send(k) {
  for (let tries = 0; tries < 3; tries++) {
    const a = k && all()[k];
    if (!a || !a.dirty || !a.token) return;
    const sent = JSON.stringify([pack(a), a.elo]);
    const r = await rpc('tk_save', { p_token: a.token, p_data: pack(a), p_elo: a.elo, p_ver: a.ver });
    const now = all()[k];
    if (!r || !now) return;
    if (r.ok) {
      now.ver = r.ver;
      now.dirty = JSON.stringify([pack(now), now.elo]) !== sent;
      save(k, now);
    } else if (r.conflict) save(k, merge(r.account, now));
    else return;
  }
}
// la pornire: ia contul de pe server (sau trimite ce a ramas netrimis). true daca s-a schimbat ceva
async function sync() {
  if (!server()) return false;
  const k = read('tektonUser', null), a = k && all()[k];
  if (!a) return false;
  const before = JSON.stringify(a);
  if (a.dirty && a.token) await push();
  const r = await rpc('tk_load', { p_token: a.token || '' });
  if (!r || read('tektonUser', null) !== k) return false;
  if (r.account) save(k, merge(r.account, all()[k]));
  else if (r.error === 'session') logout();   // conturile vechi (doar locale) se muta pe server la urmatorul log in
  return JSON.stringify(all()[k]) !== before || read('tektonUser', null) !== k;
}
// dupa register / log in reusit
async function enter(r, pass) {
  const k = r.account.name.toLowerCase(), a = merge(r.account, all()[k]);
  a.token = r.token;
  a.salt = Math.random().toString(36).slice(2, 12); a.hash = await hash(a.salt, pass);
  save(k, a); write('tektonUser', k);
  if (a.dirty) push();
  return null;
}
const OFFLINE = "Can't reach the server. Try again.";
const matches = async (a, pass) => !!a && !!a.hash && a.hash === await hash(a.salt, pass);
// cont facut inainte de server: urca cu tot cu istoric, scor, prieteni si deckuri
const upload = (a, pass) => rpc('tk_register', { p_name: a.name, p_pass: String(pass), p_data: pack(upgrade(a)), p_elo: a.elo });
async function register(name, pass) {
  name = String(name).trim();
  if (!okName(name)) return 'Username: 3-16 letters, numbers, spaces or _.';
  if (String(pass).length < 4) return 'Password: at least 4 characters.';
  if (server()) {
    const old = all()[name.toLowerCase()], legacy = old && !old.ver;
    if (legacy && !await matches(old, pass)) return 'That username already exists on this computer. Use its password.';
    const r = legacy ? await upload(old, pass) : await rpc('tk_register', { p_name: name, p_pass: String(pass) });
    return !r ? OFFLINE : r.token ? enter(r, pass) : r.message;
  }
  const salt = Math.random().toString(36).slice(2, 12), h = await hash(salt, pass), list = all(), k = name.toLowerCase();
  if (list[k]) return 'That username already exists.';
  list[k] = { name, salt, hash: h, color: null, elo: START, history: [], friends: [], sent: [], requests: [], declined: [], deck: null };
  write('tektonAccounts', list); write('tektonUser', k);
  return null;
}
async function login(name, pass) {
  const k = String(name).trim().toLowerCase(), a = all()[k];
  if (server()) {
    let r = await rpc('tk_login', { p_name: k, p_pass: String(pass) });
    if (!r) { if (!await matches(a, pass)) return OFFLINE; write('tektonUser', k); return null; }
    if (r.error === 'wrong' && a && !a.ver && await matches(a, pass)) r = await upload(a, pass) || r;
    return r.token ? enter(r, pass) : r.message;
  }
  if (!await matches(a, pass)) return 'Wrong username or password.';
  write('tektonUser', k);
  return null;
}
function logout() {
  const k = read('tektonUser', null), a = k && all()[k];
  // intai se trimite ce a ramas, apoi se inchide sesiunea
  if (server() && a?.token) {
    const token = a.token;
    push(k);
    queue = queue.then(() => rpc('tk_logout', { p_token: token }));
  }
  try { store.removeItem('tektonUser'); } catch (e) {}
}

/* ---------- scor, ca la sah (Elo): pornesti de la 1000, intre 0 si 3000 ---------- */
const START = 1000, K = 32;
function elo(mine, foe, score) {
  const expected = 1 / (1 + Math.pow(10, (foe - mine) / 400));
  return Math.max(0, Math.min(3000, Math.round(mine + K * (score - expected))));
}
/* m: { mode: 'Online'|'Host'|'Computer', opponent, score: 1|0|0.5, turns, cards: [id], foe: {r} } */
const RANKED = ['Online', 'Host'];
function record(m) {
  return update(a => {
    const h = { date: Date.now(), mode: m.mode, opponent: m.opponent, score: m.score, turns: m.turns, cards: m.cards || [] };
    if (RANKED.includes(m.mode) && m.foe) {
      const before = a.elo;
      a.elo = elo(before, m.foe.r, m.score);
      h.delta = a.elo - before;
    }
    a.history.unshift(h); a.history.length = Math.min(a.history.length, 200);
  });
}
const played = a => a.history.filter(x => x.mode !== 'Computer');
function stats(a) {
  // meciurile cu calculatorul nu intra in statistici
  const h = played(a), n = s => h.filter(x => x.score === s).length, used = {};
  let streak = 0, best = 0, run = 0;
  for (const x of h) { if (x.score !== 1) break; streak++; }
  for (const x of h) { run = x.score === 1 ? run + 1 : 0; best = Math.max(best, run); }
  h.forEach(x => x.cards.forEach(id => used[id] = (used[id] || 0) + 1));
  return { games: h.length, wins: n(1), losses: n(0), draws: n(0.5), winrate: h.length ? Math.round(100 * n(1) / h.length) : 0, streak, best,
    turns: h.length ? Math.round(h.reduce((s, x) => s + x.turns, 0) / h.length) : 0,
    top: Object.entries(used).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([id, c]) => [+id, c]) };
}

/* ---------- prieteni si deck ---------- */
const same = n => x => x.toLowerCase() === String(n).toLowerCase();
const without = (list, n) => list.filter(x => !same(n)(x));
// trimite o cerere; daca el ti-a trimis deja una, o accepti
function addFriend(name) {
  name = String(name).trim();
  const a = current();
  if (!a) return 'Log in first.';
  if (!okName(name)) return 'Write a valid username.';
  if (same(a.name)(name)) return "That's you.";
  if (a.friends.some(same(name))) return 'Already your friend.';
  if (a.requests.some(same(name))) { acceptFriend(name); return null; }
  if (a.sent.some(same(name))) return 'Request already sent.';
  update(x => { x.sent.push(name); x.declined = without(x.declined, name); });
  return null;
}
const acceptFriend = name => update(a => {
  a.requests = without(a.requests, name); a.sent = without(a.sent, name); a.declined = without(a.declined, name);
  if (!a.friends.some(same(name))) a.friends.push(name);
});
const declineFriend = name => update(a => { a.requests = without(a.requests, name); a.declined = without(a.declined, name).concat(name).slice(-50); });
const removeFriend = name => update(a => { a.friends = without(a.friends, name); a.sent = without(a.sent, name); a.requests = without(a.requests, name); });
// cerere primita; intoarce ce trebuie raspuns: 'ok', 'no', 'new' (arata-o) sau null
function friendRequest(name) {
  const a = current();
  if (!a || !okName(name) || same(a.name)(name)) return null;
  if (a.friends.some(same(name)) || a.sent.some(same(name))) { acceptFriend(name); return 'ok'; }
  if (a.declined.some(same(name))) return 'no';
  if (a.requests.some(same(name)) || a.requests.length >= 50) return null;
  update(x => x.requests.push(name));
  return 'new';
}
/* mai multe deckuri: a.decks = [{ name, cards }], a.active = cel cu care joci; a.deck = copia lui */
const MAX_DECKS = 20;
const decks = a => a.decks || (a.deck ? [{ name: 'Deck 1', cards: a.deck }] : []);
const activeDeck = a => Math.max(0, Math.min(decks(a).length - 1, a.active || 0));
function changeDecks(fn) {
  return update(a => {
    const list = decks(a).map(d => ({ name: d.name, cards: d.cards.slice() }));
    const active = fn(list, activeDeck(a));
    a.decks = list; a.active = Math.max(0, Math.min(list.length - 1, active));
    a.deck = list.length && list[a.active].cards.length ? list[a.active].cards.slice() : null;
  });
}
const useDeck = i => changeDecks(() => i);
// i = -1 pentru un deck nou; intoarce indexul unde s-a salvat
function saveDeck(i, name, cards) {
  let at = i;
  changeDecks((list, active) => {
    if (at < 0 || at >= list.length) { if (list.length >= MAX_DECKS) return active; at = list.length; }
    list[at] = { name: String(name).trim().slice(0, 24) || 'Deck ' + (at + 1), cards: cards.slice() };
    return active;
  });
  return at;
}
const deleteDeck = i => changeDecks((list, active) => { list.splice(i, 1); return active > i ? active - 1 : active; });
/* un deck = lista de carti: id (o bucata) sau [id, bucati]. Fara limita de marime, de la o carte in sus */
const MAX_COPIES = 1e9;
const entries = cards => cards.map(e => Array.isArray(e) ? e : [e, 1]);
const deckSize = cards => entries(cards).reduce((n, e) => n + e[1], 0);
function deckError(ids, cards) {
  if (!Array.isArray(ids)) return 'Invalid deck.';
  const list = entries(ids);
  if (list.some(([id, n]) => !cards[id] || !Number.isInteger(n) || n < 1 || n > MAX_COPIES) || new Set(list.map(e => e[0])).size !== list.length) return 'Invalid deck.';
  return list.length ? null : 'A deck needs at least 1 card.';
}
// toti jucatorii, de la cel mai mare scor; null daca serverul nu raspunde
async function top() {
  if (!server()) {
    const list = Object.values(all()).map(a => ({ name: a.name, elo: a.elo ?? START })).sort((x, y) => y.elo - x.elo || x.name.localeCompare(y.name));
    return list.map(p => ({ ...p, rank: 1 + list.filter(q => q.elo > p.elo).length }));
  }
  await queue;
  const r = await rpc('tk_top', {});
  return Array.isArray(r) ? r : null;
}
// "sunt online" + mesajele primite cat ai lipsit
const token = () => server() ? current()?.token : null;
async function ping() {
  const t = token(), r = t && await rpc('tk_ping', { p_token: t });
  return r && Array.isArray(r.mail) && token() === t ? r.mail : [];
}
const mail = (to, kind) => token() ? rpc('tk_send', { p_token: token(), p_to: to, p_kind: kind }) : Promise.resolve(null);
// ce se vede in profilul altui jucator
async function profileOf(name) {
  if (!server()) { const a = all()[String(name).toLowerCase()]; return a ? { friends: (a.friends || []).length, friendList: a.friends || [], history: a.history || [], decks: decks(a), active: a.active || 0 } : null; }
  const r = await rpc('tk_profile', { p_name: name });
  return r && Array.isArray(r.history) ? r : null;
}
const api = { profileOf, played, ping, mail, entries, deckSize, MAX_COPIES, top, sync, idle: () => queue, current, update, register, login, logout, okName, elo, record, stats, addFriend, acceptFriend, declineFriend, removeFriend, friendRequest, decks, activeDeck, useDeck, saveDeck, deleteDeck, MAX_DECKS, deckError, RANKED };
if (typeof module !== 'undefined') module.exports = api; else root.TektonAccount = api;
})(typeof window !== 'undefined' ? window : globalThis);
