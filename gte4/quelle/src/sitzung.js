// Allein oder gemeinsam: Der Gastgeber rechnet, alle anderen schicken Befehle und zeigen seinen Stand.
// Fällt der Gastgeber aus, übernimmt automatisch ein Mitspieler mit seinem eigenen Stand.
import { joinRoom } from 'trystero';
import * as K from './kern.js';
export const FARBEN = ['#e0a63f', '#6fb2d2', '#d97b9a', '#8fbf6a', '#b79ae0', '#e08a5a'];
const WORT = 'EICHE BUCHE AMSEL BIRKE HAFER REIHER MOOR FUCHS LINDE BIBER ROGGEN KRANICH DACHS ERLE SCHILF GERSTE HASE WEIDE ULME OTTER'.split(' ');
export const neuerCode = () => WORT[Math.random() * WORT.length | 0] + '-' + (100 + Math.random() * 900 | 0);
const TYPEN = ['hallo', 'voll', 'kurz', 'pos', 'feld', 'tu', 'sagt', 'zeig', 'chat'];

function funk(code, lokal) { // gleiche Schnittstelle für WebRTC und (zum Testen) zwei Tabs im selben Browser
  const auf = {}, F = { auf: (t, f) => auf[t] = f, kommt: () => { }, geht: () => { }, fehler: () => { } };
  if (lokal) {
    const id = Math.random().toString(36).slice(2), c = new BroadcastChannel('gte4-' + code), da = new Map(); F.id = id;
    const post = o => c.postMessage({ von: id, ...o });
    c.onmessage = ({ data: m }) => { if (m.an && m.an !== id) return; if (m.t === '!weg') { if (da.delete(m.von)) F.geht(m.von); return; } const neu = !da.has(m.von); da.set(m.von, Date.now()); if (neu) { post({ t: '!da', an: m.von }); F.kommt(m.von); } if (m.t[0] !== '!') auf[m.t]?.(m.d, m.von); };
    F.sende = (t, d, an) => post({ t, d, an }); const iv = setInterval(() => { post({ t: '!da' }); for (const [k, z] of da) if (Date.now() - z > 6000) { da.delete(k); F.geht(k); } }, 1000); post({ t: '!da' });
    F.zu = () => { post({ t: '!weg' }); clearInterval(iv); c.close(); }; addEventListener('pagehide', F.zu); return Promise.resolve(F);
  }
  const v = new URLSearchParams(location.search).get('vermittlung'), nurLokal = /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(v || ''); // eigene Vermittlung nur zum Testen auf dem eigenen Rechner
  const room = joinRoom({ appId: 'bunwichtig.dev.gte4', identity: 'none', relayConfig: nurLokal ? { urls: [v] } : { redundancy: 9 } }, code), A = {};
  for (const t of TYPEN) { A[t] = room.makeAction(t); A[t].onMessage((d, c) => auf[t]?.(d, c.peerId)); }
  F.sende = (t, d, an) => { A[t].send(d, an ? { target: an } : undefined)?.catch?.(() => { }); };
  F.zu = () => room.leave(); room.onError(e => F.fehler(e));
  return room.getSelf().then(s => { F.id = s.peerId; room.onPeerJoin(c => F.kommt(c.peerId)); room.onPeerLeave(c => F.geht(c.peerId)); return F; });
}

export function sitzung({ G = null, name, farbe, code = '', gast = false, lokal = false, auf }) {
  const speicher = lokal ? null : sessionStorage; let ich = speicher?.getItem('gte4.ich') || Math.random().toString(36).slice(2, 10); speicher?.setItem('gte4.ich', ich);
  const T = { G, ich, code, chef: !gast, leute: new Map(), zeiger: new Map(), letzt: performance.now(), ruf: [] };
  let F = null, chefId = '', uhr = 0, takt = 0;
  const ichDa = () => K.spielerDa(T.G, ich, name, farbe), alle = (t, d) => F && T.leute.size && F.sende(t, d);
  const voll = an => F?.sende('voll', { s: K.packe(T.G), chef: F.id }, an);
  if (T.G) { for (const p of Object.values(T.G.S.spieler)) p.da = false; ichDa(); }

  T.tu = b => { if (T.chef) { const e = K.befehl(T.G, ich, b); if (e) auf.fehler(e); else auf.neu(); alle('kurz', K.kurz(T.G)); } else F?.sende('tu', b, chefId); };
  T.chat = t => { t = String(t).trim().slice(0, 200); if (t) { alle('chat', { t, name, farbe }); auf.chat({ t, name, farbe, ich: true }); } };
  T.zeig = (x, z, ruf) => { if (ruf) T.ruf.push({ x, z, farbe, t: performance.now() }); alle('zeig', [Math.round(x * 10) / 10, Math.round(z * 10) / 10, ruf ? 1 : 0, farbe, name]); };
  T.oeffne = async c => { T.code = c; await verbinde(); };

  async function verbinde() {
    F = await funk(T.code, lokal); T.F = F;
    F.fehler = e => auf.status('Verbindung: ' + (e.message || e.code || 'Fehler'));
    F.kommt = id => { T.leute.set(id, { name: '…' }); F.sende('hallo', { ich, name, farbe, chef: T.chef }, id); auf.neu(); };
    F.geht = id => {
      const p = T.leute.get(id); T.leute.delete(id); T.zeiger.delete(id); if (T.chef && p?.ich && T.G) K.spielerWeg(T.G, p.ich); if (p?.name && p.name !== '…') auf.chat({ t: p.name + ' ist gegangen.', system: true });
      if (!T.chef && id === chefId && T.G) { const n = [F.id, ...[...T.leute].filter(([, p]) => p.ich).map(([k]) => k)].sort()[0]; if (n === F.id) { T.chef = true; for (const p of Object.values(T.G.S.spieler)) p.da = false; ichDa(); for (const p of T.leute.values()) if (p.ich) K.spielerDa(T.G, p.ich, p.name, p.farbe); voll(); auf.chat({ t: 'Der Gastgeber ist weg. Das Dorf läuft jetzt bei dir weiter.', system: true }); } }
      auf.neu();
    };
    F.auf('hallo', (d, id) => {
      if (!d || typeof d.ich !== 'string') return; let neu = !T.leute.get(id)?.ich, f = d.farbe; if (!FARBEN.includes(f)) f = FARBEN[1];
      if (T.chef) { const da = [farbe, ...[...T.leute].filter(([k]) => k !== id).map(([, p]) => p.farbe)]; if (da.includes(f)) f = FARBEN.find(c => !da.includes(c)) || f; }
      T.leute.set(id, { ich: d.ich.slice(0, 20), name: String(d.name).slice(0, 18), farbe: f });
      if (d.chef) chefId = id;
      if (T.chef && !d.chef) { K.spielerDa(T.G, d.ich.slice(0, 20), d.name, f); voll(id); } if (neu) auf.chat({ t: String(d.name).slice(0, 18) + ' ist da.', system: true }); auf.neu();
    });
    F.auf('voll', (d, id) => { if (T.chef && T.G) return; try { chefId = id; T.G = K.entpacke(d.s); const p = T.G.S.spieler[ich]; if (p) farbe = p.farbe; auf.bereit(); } catch (e) { auf.status(e.message); } });
    F.auf('kurz', (d, id) => { if (T.chef || id !== chefId || !T.G) return; const alt = new Map(T.G.S.leute.map(a => [a.id, a])); K.ausKurz(T.G, d); for (const a of T.G.S.leute) { const v = alt.get(a.id); if (v) { a.zx = a.x; a.zz = a.z; a.x = v.x; a.z = v.z; } } T.letzt = performance.now(); auf.neu(); });
    F.auf('pos', (d, id) => { if (T.chef || id !== chefId || !T.G) return; const u = d.buffer ? d : new Uint8Array(d), v = new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + (u.byteLength & ~1))), m = new Map(T.G.S.leute.map(a => [a.id & 32767, a])); for (let i = 0; i + 3 < v.length; i += 4) { const a = m.get(v[i]); if (a) { a.zx = v[i + 1] / 50; a.zz = v[i + 2] / 50; a.r = v[i + 3] / 1000; } } });
    F.auf('feld', (d, id) => { if (T.chef || id !== chefId || !T.G) return; const u = d.buffer ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d), S = T.G.S; let o = 0; for (const k of ['bz', 'bb', 'pfad', 'boden']) { S[k].set(u.subarray(o, o + S[k].length)); o += S[k].length; } T.G.neuBaum++; });
    F.auf('tu', (b, id) => { const p = T.leute.get(id); if (!T.chef || !p?.ich || !b || typeof b !== 'object') return; let e; try { e = K.befehl(T.G, p.ich, b); } catch { e = 'Ungültig'; } if (e) F.sende('sagt', e, id); else { auf.neu(); alle('kurz', K.kurz(T.G)); } });
    F.auf('sagt', d => auf.fehler(String(d).slice(0, 200)));
    F.auf('chat', d => auf.chat({ t: String(d.t).slice(0, 200), name: String(d.name).slice(0, 18), farbe: FARBEN.includes(d.farbe) ? d.farbe : FARBEN[0] }));
    F.auf('zeig', (d, id) => { const [x, z, ruf, f, n] = d; if (!Number.isFinite(x) || !Number.isFinite(z)) return; const c = T.leute.get(id)?.farbe || (FARBEN.includes(f) ? f : FARBEN[0]); T.zeiger.set(id, Object.assign(T.zeiger.get(id) || {}, { x, z, name: String(n).slice(0, 18), farbe: c, t: performance.now() })); if (ruf) T.ruf.push({ x, z, farbe: c, t: performance.now() }); });
  }

  T.schritt = () => { // läuft über einen Zeitgeber, damit das Dorf auch im verdeckten Tab weitergeht
    const n = performance.now(), dt = Math.min(2, (n - T.letzt) / 1000); T.letzt = n; if (!T.G) return; const S = T.G.S; uhr += dt; takt += dt;
    if (T.chef) {
      if (S.rat && T.leute.size) { S.rat.bis -= dt; if (S.rat.bis <= 0) K.ratZaehlen(T.G, true); }
      if (S.tempo && !T.halt) K.tick(T.G, dt * S.tempo);
      if (T.leute.size) { const v = new Int16Array(S.leute.length * 4); S.leute.forEach((a, i) => { v[i * 4] = a.id & 32767; v[i * 4 + 1] = a.x * 50; v[i * 4 + 2] = a.z * 50; v[i * 4 + 3] = (a.r || 0) * 1000; }); if (uhr > .25) { alle('pos', new Uint8Array(v.buffer)); uhr = 0; } T.k = (T.k || 0) + dt; if (T.k > 1) { T.k = 0; alle('kurz', K.kurz(T.G)); } if (takt > 6) { takt = 0; const l = [S.bz, S.bb, S.pfad, S.boden], u = new Uint8Array(l.reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of l) { u.set(a, o); o += a.length; } alle('feld', u); } }
    } else { if (S.tempo && !S.rat) S.t += dt * S.tempo; const f = 1 - Math.exp(-dt * 7); for (const a of S.leute) if (a.zx !== undefined) { const w = Math.hypot(a.zx - a.x, a.zz - a.z); if (w > 25) { a.x = a.zx; a.z = a.zz; } else { a.x += (a.zx - a.x) * f; a.z += (a.zz - a.z) * f; } } }
  };
  T.iv = setInterval(T.schritt, 50);
  T.ende = () => { clearInterval(T.iv); F?.zu(); };
  T.bereit = code ? verbinde() : Promise.resolve();
  return T;
}
