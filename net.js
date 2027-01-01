/* Tekton - joc online. Mesajele trec prin serverul Supabase (Realtime), deci merge din orice retea.
   Fara config.js (sau fara Supabase) se foloseste legatura directa PeerJS / WebRTC. */
(function (root) {
const PREFIX = 'tekton-v1-', LOBBY = PREFIX + 'lobby';
let peer = null, conn = null, gen = 0, matched = false, search = null;
// textul primit de la celalalt nu are voie sa contina HTML
const clean = (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '') : v;
const relayed = () => !!root.TEKTON_SUPABASE && !!root.WebSocket;
const mk = id => relayed() ? new RelayPeer(id) : new root.Peer(id, Object.assign({}, root.TEKTON_PEER));

/* ---------- releu prin Supabase Realtime: un singur websocket, mai multe canale ---------- */
const rnd = () => Math.random().toString(36).slice(2, 10);
const WAIT = 2500, CLAIM = 900, ALIVE = 30000; // cat asteptam un raspuns / verificarea numelui / un adversar mut
const topics = new Map(); // canal -> { subs, joined, ref, queue }
let ws = null, ref = 0, beat = null, heard = 0;
function raw(topic, event, payload, joinRef) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: joinRef }));
}
function open() {
  if (ws) return;
  const { url, key } = root.TEKTON_SUPABASE;
  const s = ws = new root.WebSocket(url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(key) + '&vsn=1.0.0');
  s.onopen = () => topics.forEach((t, name) => join(name));
  s.onmessage = e => {
    heard = Date.now();
    const m = JSON.parse(e.data), name = m.topic.replace(/^realtime:/, ''), t = topics.get(name);
    if (!t) return;
    if (m.event === 'phx_reply' && m.ref === t.ref) {
      if (m.payload.status !== 'ok') return [...t.subs].forEach(x => x.error());
      t.joined = true;
      t.queue.splice(0).forEach(f => f());
    } else if (m.event === 'broadcast') [...t.subs].forEach(x => x.message(m.payload.payload));
  };
  s.onclose = () => {
    if (ws !== s) return;
    ws = null; clearInterval(beat);
    topics.forEach(t => { t.joined = false; [...t.subs].forEach(x => x.error()); });
    if (topics.size) setTimeout(open, 2000); // revine singur dupa o pana de net
  };
  clearInterval(beat);
  beat = setInterval(() => raw('phoenix', 'heartbeat', {}), 25000);
}
// serverul nu raspunde desi websocketul pare deschis (ex. s-a schimbat reteaua): deschidem altul
function renew() {
  const s = ws;
  if (!s) return;
  ws = null; clearInterval(beat);
  topics.forEach(t => { t.joined = false; });
  s.close(); open();
}
// telefonul adoarme pagina cand treci in alta aplicatie: la intoarcere verificam ca serverul mai raspunde
if (root.document) root.document.addEventListener('visibilitychange', () => {
  if (root.document.visibilityState !== 'visible' || !ws) return;
  const asked = Date.now();
  raw('phoenix', 'heartbeat', {});
  setTimeout(() => { if (heard < asked) renew(); }, 4000);
});
function join(name) {
  const t = topics.get(name);
  t.joined = false; t.ref = String(ref + 1);
  raw('realtime:' + name, 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }, t.ref);
}
// sub = { message(data), error() }; ready ruleaza dupa ce canalul e deschis
function subscribe(name, sub, ready) {
  let t = topics.get(name);
  const fresh = !t;
  if (fresh) topics.set(name, t = { subs: new Set(), joined: false, queue: [] });
  t.subs.add(sub);
  if (ready) t.joined ? setTimeout(ready, 0) : t.queue.push(ready);
  if (!ws) open(); else if (fresh) join(name);
}
function unsubscribe(name, sub) {
  const t = topics.get(name);
  if (!t || !t.subs.delete(sub) || t.subs.size) return;
  raw('realtime:' + name, 'phx_leave', {});
  topics.delete(name);
}
function publish(name, data) {
  const t = topics.get(name);
  if (!t) return;
  if (t.joined) raw('realtime:' + name, 'broadcast', { type: 'broadcast', event: 'm', payload: data });
  // mutarile nu se pierd cat se reface legatura cu serverul: pleaca dupa
  else if (data.k === 'data') t.queue.push(() => publish(name, data));
}

class Emitter {
  constructor() { this.on_ = {}; }
  on(type, f) { (this.on_[type] = this.on_[type] || []).push(f); }
  emit(type, x) { (this.on_[type] || []).forEach(f => f(x)); }
}
// o legatura intre doi jucatori: canal propriu, cu "sunt aici" la cateva secunde
class RelayConn extends Emitter {
  constructor(peer, cid, ready) {
    super();
    this.peer_ = peer; this.name = 'tk:c:' + cid; this.open = false; this.done = false; this.seen = 0; this.me = rnd();
    this.sub = {
      message: d => {
        if (d.from === this.me || this.done) return;
        this.seen = Date.now();
        if (d.k === 'data') this.emit('data', d.d);
        else if (d.k === 'bye') this.close(true);
      },
      error: () => {}
    };
    peer.conns.add(this);
    subscribe(this.name, this.sub, ready);
  }
  start() {
    if (this.done || this.open) return;
    this.open = true; this.seen = Date.now();
    this.timer = setInterval(() => {
      publish(this.name, { k: 'ping', from: this.me });
      if (Date.now() - this.seen > ALIVE) this.close(true);
    }, 3000);
    this.emit('open');
  }
  send(d) { publish(this.name, { k: 'data', from: this.me, d }); }
  close(remote) {
    if (this.done) return;
    this.done = true;
    if (!remote) publish(this.name, { k: 'bye', from: this.me });
    this.open = false; clearInterval(this.timer);
    unsubscribe(this.name, this.sub);
    this.peer_.conns.delete(this);
    this.emit('close');
  }
}
// acelasi set de metode ca Peer din PeerJS, ca restul codului sa nu se schimbe
class RelayPeer extends Emitter {
  constructor(id) {
    super();
    this.id = id || 'anon-' + rnd(); this.token = rnd(); this.conns = new Set(); this.destroyed = false; this.listening = false;
    if (!id) { setTimeout(() => this.destroyed || this.emit('open'), 0); return; }
    // numele e liber? intrebam pe canal; cine il are raspunde
    let claiming = true, echoed = false, hold = null;
    const wait = () => {
      clearTimeout(hold);
      hold = setTimeout(() => { if (claiming && !this.destroyed) { claiming = false; this.listening = true; this.emit('open'); } }, CLAIM);
    };
    const lose = () => { claiming = false; this.drop_(); this.emit('error', { type: 'unavailable-id' }); };
    this.sub = {
      message: d => {
        if (d.k === 'who' && d.token !== this.token) {
          if (this.listening || (claiming && d.token < this.token)) publish(this.name, { k: 'taken', to: d.token });
          // amandoi cerem numele in acelasi timp: poate celalalt nu ne-a auzit, asa ca intrebam iar
          else if (claiming && !echoed) { echoed = true; publish(this.name, { k: 'who', token: this.token }); wait(); }
        } else if (d.k === 'taken' && d.to === this.token && claiming) lose();
        else if (d.k === 'syn' && this.listening) this.accept_(d.cid);
      },
      error: () => { if (claiming) { claiming = false; this.emit('error', { type: 'network' }); } }
    };
    this.name = 'tk:' + id;
    subscribe(this.name, this.sub, () => {
      publish(this.name, { k: 'who', token: this.token });
      wait();
    });
    setTimeout(() => { if (claiming && !this.destroyed) { claiming = false; this.drop_(); renew(); this.emit('error', { type: 'network' }); } }, 8000);
  }
  accept_(cid) {
    if ([...this.conns].some(c => c.name === 'tk:c:' + cid)) return;
    const c = new RelayConn(this, cid, () => {
      publish(this.name, { k: 'ack', cid });
      this.emit('connection', c);
      c.start();
    });
  }
  connect(target) {
    const cid = rnd() + rnd(), name = 'tk:' + target;
    let timer, retry;
    const stop = () => { clearTimeout(timer); clearInterval(retry); unsubscribe(name, sub); };
    const fail = type => { stop(); c.done = true; unsubscribe(c.name, c.sub); this.conns.delete(c); if (!this.destroyed) this.emit('error', { type }); };
    const sub = {
      message: d => { if (d.k === 'ack' && d.cid === cid) { stop(); c.start(); } },
      error: () => { if (!c.open && !c.done) fail('network'); }
    };
    const c = new RelayConn(this, cid, () => subscribe(name, sub, () => {
      if (c.done || this.destroyed) return stop();
      const syn = () => publish(name, { k: 'syn', cid });
      syn(); retry = setInterval(syn, 800);
      timer = setTimeout(() => fail('peer-unavailable'), WAIT);
    }));
    setTimeout(() => { if (!c.open && !c.done) { fail('network'); renew(); } }, 8000);
    return c;
  }
  drop_() { this.listening = false; if (this.sub) unsubscribe(this.name, this.sub); }
  disconnect() { this.drop_(); } // nu mai primeste legaturi noi; cele existente raman
  reconnect() {}
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    [...this.conns].forEach(c => c.close());
    this.drop_();
  }
}

function close() {
  gen++; matched = false;
  clearInterval(search); search = null;
  const c = conn, p = peer; conn = peer = null;
  if (c) c.close();
  if (p) p.destroy();
}
function wire(c, h, mine) {
  conn = c;
  let lost = false;
  const drop = () => { if (mine === gen && !lost) { lost = true; h.closed(); } };
  c.on('open', () => {
    if (mine !== gen) return;
    // daca celalalt dispare fara sa anunte (inchide fereastra, cade netul), asteptam 10 s si renuntam
    const pc = c.peerConnection;
    if (pc) pc.addEventListener('iceconnectionstatechange', () => {
      if (/disconnected|failed|closed/.test(pc.iceConnectionState))
        setTimeout(() => { if (/disconnected|failed|closed/.test(pc.iceConnectionState)) drop(); }, 10000);
    });
    h.open();
  });
  c.on('data', d => { if (mine === gen) h.message(JSON.parse(d, clean)); });
  c.on('close', drop);
}
// asteapta un adversar sub un anumit nume
function listen(id, h, taken) {
  close(); const mine = gen; peer = mk(id);
  peer.on('open', () => mine === gen && h.waiting());
  peer.on('connection', c => {
    if (mine !== gen) return;
    if (conn) return c.on('open', () => c.close());
    wire(c, h, mine);
  });
  peer.on('error', e => {
    if (mine !== gen || matched) return;
    if (e.type === 'unavailable-id' && taken) taken(); else h.fail(e.type);
  });
}
// se conecteaza la cineva care asteapta
function connect(id, h, missing) {
  close(); const mine = gen; peer = mk();
  peer.on('open', () => mine === gen && wire(peer.connect(id, { reliable: true }), h, mine));
  peer.on('error', e => {
    if (mine !== gen || matched) return;
    if (e.type === 'peer-unavailable') missing(); else h.fail(e.type);
  });
}
/* matchmaking dupa scor: cate o camera la fiecare 200 de puncte. Intri in camera ta sau astepti in ea;
   cat astepti cauti si in camerele de mai jos, tot mai departe (cine e mai jos e gasit de cel de sus) */
const lobby = b => LOBBY + '-' + b;
function random(score, guest, host) {
  const b = Math.max(0, Math.min(15, Math.floor(score / 200)));
  let radius = 0;
  const waiting = () => {
    host.waiting();
    const mine = gen;
    search = setInterval(() => {
      if (mine !== gen || conn || matched) return;
      radius = Math.min(b, radius + 1);
      if (radius) look(Array.from({ length: radius }, (_, i) => b - 1 - i), guest, mine);
    }, root.TEKTON_SEARCH || 6000);
  };
  const enter = () => connect(lobby(b), guest, () => listen(lobby(b), Object.assign({}, host, { waiting }), () => setTimeout(enter, 700)));
  enter();
}
// intreaba pe rand camerele date daca asteapta cineva; daca da, renunta la asteptat si intra la el
function look(list, guest, mine) {
  const p = mk();
  const next = () => {
    if (mine !== gen || conn || !list.length) return p.destroy();
    const c = p.connect(lobby(list.shift()), { reliable: true });
    c.on('open', () => {
      if (mine !== gen || conn) return p.destroy();
      clearInterval(search);
      const old = peer; peer = p;
      wire(c, guest, mine);
      old.destroy();
      guest.open();
    });
  };
  p.on('open', next);
  p.on('error', e => e.type === 'peer-unavailable' ? next() : p !== peer && p.destroy());
}
const code = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

/* prezenta: cat esti logat, prietenii te pot gasi dupa nume ca sa te invite la joc */
let me = null, myKey = null;
const friendId = name => PREFIX + 'u-' + name.toLowerCase().replace(/ /g, '-') + '-x';
function presence(name, onMessage) {
  if (myKey === (name && friendId(name))) return;
  if (me) me.destroy();
  me = null; myKey = null;
  if (!name || !(relayed() || root.Peer)) return;
  myKey = friendId(name);
  const p = me = mk(myKey);
  p.on('connection', c => c.on('data', d => { try { onMessage(JSON.parse(d, clean)); } catch (e) {} c.close(); }));
  p.on('disconnected', () => setTimeout(() => { if (me === p && !p.destroyed) p.reconnect(); }, 3000));
  p.on('error', () => {});
}
// trimite un mesaj scurt unui prieten; done(false) daca nu e de gasit
function tell(name, message, done) {
  if (!(relayed() || root.Peer)) return done && done(false);
  const p = mk();
  let over = false;
  const end = ok => { if (over) return; over = true; setTimeout(() => p.destroy(), ok ? 2000 : 0); if (done) done(ok); };
  p.on('open', () => {
    const c = p.connect(friendId(name), { reliable: true });
    c.on('open', () => { c.send(JSON.stringify(message)); end(true); });
  });
  p.on('error', () => end(false));
  setTimeout(() => end(false), 8000);
}
root.addEventListener('beforeunload', () => me && me.destroy());

root.TektonNet = {
  presence, tell,
  close, random, code,
  host: (c, h) => listen(PREFIX + c, h),
  join: (c, h) => connect(PREFIX + c.trim().toUpperCase(), h, () => h.fail('peer-unavailable')),
  // dupa ce jocul a inceput, numele din lobby se elibereaza pentru altii
  matched: () => { matched = true; if (peer) peer.disconnect(); },
  send: m => { if (conn && conn.open) conn.send(JSON.stringify(m)); }
};
root.addEventListener('beforeunload', close);
// pe iPhone nu exista beforeunload: anuntam plecarea si de aici
root.addEventListener('pagehide', () => { close(); if (me) me.destroy(); });
root.addEventListener('pageshow', e => { if (e.persisted) root.location.reload(); });
})(this);
