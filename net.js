/* Tekton - joc online. Conexiune directa intre doi jucatori (PeerJS / WebRTC).
   Serverul public PeerJS doar ii pune in legatura; jocul nu are server propriu. */
(function (root) {
const PREFIX = 'tekton-v1-', LOBBY = PREFIX + 'lobby';
let peer = null, conn = null, gen = 0, matched = false, search = null;
// textul primit de la celalalt nu are voie sa contina HTML
const clean = (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '') : v;
const mk = id => new root.Peer(id, Object.assign({}, root.TEKTON_PEER));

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
  if (!name || !root.Peer) return;
  myKey = friendId(name);
  const p = me = mk(myKey);
  p.on('connection', c => c.on('data', d => { try { onMessage(JSON.parse(d, clean)); } catch (e) {} c.close(); }));
  p.on('disconnected', () => setTimeout(() => { if (me === p && !p.destroyed) p.reconnect(); }, 3000));
  p.on('error', () => {});
}
// trimite un mesaj scurt unui prieten; done(false) daca nu e de gasit
function tell(name, message, done) {
  if (!root.Peer) return done && done(false);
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
})(this);
