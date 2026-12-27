import { N, EP, GUT, BAU, BAUFOLGE, TRUPP, STUFEN, MODI } from './daten.js';
import * as K from './kern.js';
import { Karte, pergament, region, rort, RB, B, BH, H, ort, T, TY } from './karte.js';
import { figur, figurVon } from './figuren.js';
import { klang, stumm } from './ton.js';

const $ = s => document.querySelector(s), bild = $('#bild'), g = bild.getContext('2d'), karte = new Karte();
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, TEST = location.hash === '#test';
// Archiv: eigener Spielstand, beim ersten Mal aus dem Original übernommen
try { if (!localStorage.getItem('zeitschichten.v1.da')) { for (const k of ['survival', 'eroberung', 'einst', 'best', 'erbe', 'stumm']) { const w = localStorage.getItem('zeitschichten.' + k); if (w) localStorage.setItem('zeitschichten.v1.' + k, w); } localStorage.setItem('zeitschichten.v1.da', '1'); } } catch {}
const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('zeitschichten.v1.' + k)) ?? d; } catch { return d; } };
const schreib = (k, v) => { try { v === null ? localStorage.removeItem('zeitschichten.v1.' + k) : localStorage.setItem('zeitschichten.v1.' + k, JSON.stringify(v)); } catch {} };

let S = null, wahl = -1, dorf = -1, blatt = null, formen = false, sicht = 'dorf', halt = true, zeit = 0, tausch = { von: 'holz', nach: 'stein' }, schick = [0, 0, 0, 0, 0], W = 0, HH = 0, dpr = 1;
const einst = { modus: 'survival', stufe: 1, ...lies('einst', {}) }; stumm(!!lies('stumm', false));
const kam = { dorf: { x: B / 2, y: BH / 2, z: .5 }, region: { x: 500, y: 510, z: .4 } };

const I = { // kleine Zeichen
  nahrung: '<path d="M12 21C7 21 4 17 4 12s3-7 8-5c5-2 8 0 8 5s-3 9-8 9zM12 7c0-3 1-4 3-5"/>', holz: '<circle cx="6.500" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><circle cx="12" cy="7" r="4"/>', stein: '<path d="M3 19l3-10 7-4 7 6 1 8zM6 9l6 3 8-1M12 12l-1 7"/>',
  flint: '<path d="M12 2l6 9-4 11-7-8zM12 2l-1 10 3 10M11 12l7-1"/>', glas: '<path d="M10 2h4v6l5 10c0 3-1 4-3 4H8c-2 0-3-1-3-4l5-10zM7 15h10"/>', wissen: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zv14"/>',
  zeit: '<path d="M6 2h12M6 22h12M7 2c0 6 10 7 10 13v7H7v-7C7 9 17 8 17 2"/>', leute: '<circle cx="12" cy="7" r="4"/><path d="M4 22c0-6 3-9 8-9s8 3 8 9"/>', zu: '<path d="M5 5l14 14M19 5L5 19"/>',
  formen: '<path d="M3 19h18M3 14h14M3 9h9M18 9V2M15 5l3-3 3 3"/>', region: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>', dorf: '<path d="M3 21V11l9-8 9 8v10zM9 21v-7h6v7"/>', buch: '<path d="M5 3h12c1 0 2 1 2 2v16H7c-1 0-2-1-2-2zM5 18h14M9 7h6"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const uhr = s => { s = Math.max(0, Math.ceil(s)); return s >= 3600 ? `${s / 3600 | 0}:${String((s % 3600) / 60 | 0).padStart(2, '0')} Std.` : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
const dauerText = s => s < 90 ? s + ' s' : Math.round(s / 60) + ' Min.';
const preis = (k, frei) => `<span class="k">${Object.entries(k).map(([n, m]) => `<span class="${frei || S.r[n] >= m ? '' : 'fehlt'}" title="${GUT[n]}">${ic(n)}${m}</span>`).join('')}</span>`;
const zl = v => (Math.round(v * 10) / 10).toLocaleString('de-DE'), bilder = {}, thumb = n => bilder[n] ||= figur(n).toDataURL();
const knopf = (a, text, klasse = '', extra = '') => `<button class="knopf ${klasse}" data-a="${a}" ${extra}>${text}</button>`;

// ---- Oberfläche
const merk = {}; let drueckt = false;
function setz(id, html) { if (merk[id] === html) return; const el = $(id); if (drueckt && el.contains(drueckt)) return; const s = el.querySelector('.inhalt')?.scrollTop, a = el.contains(document.activeElement) && document.activeElement.dataset; if (el.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return; merk[id] = html; el.innerHTML = html; const n = el.querySelector('.inhalt'); if (s && n) n.scrollTop = s; if (a && a.a) el.querySelector(`[data-a="${a.a}"]${a.v !== undefined ? `[data-v="${a.v}"]` : ''}`)?.focus(); }
function kopf() {
  const c = K.lager(S), q = K.leute(S), p = (n, max) => `<span class="${n === 'zeit' ? 'zeit ' : ''}${S.r[n] >= max ? 'voll' : n === 'nahrung' && S.r[n] < 15 ? 'leer' : ''}" title="${GUT[n]}">${ic(n)}${Math.floor(S.r[n])}</span>`;
  setz('#oben', p('nahrung', c.gut) + p('holz', c.gut) + p('stein', c.gut) + `<span class="${q.quote < 1 ? 'leer' : ''}" title="Arbeitsplätze und Bewohner">${ic('leute')}${q.bedarf}/${q.platz}</span>` + p('flint', c.gut) + p('glas', c.gut) + p('wissen', c.gut) + p('zeit', c.zeit));
  let l = ''; if (S.modus === 'survival') l += `<button data-a="flut" class="${S.flut.ziele ? 'rot' : ''}">Flut ${S.flut.nr + 1} in ${uhr(S.flut.rest)}${S.flut.ziele ? `, ${S.flut.ziele.filter(i => S.f[i].e > 0).length} Felder bedroht` : ''}</button>`;
  for (const z of S.zuege) { const d = S.doerfer[z.d]; l += z.meins ? `<div class="blau">${z.hin ? 'Angriff auf' : 'Rückkehr aus'} ${d.name} ${uhr(z.rest)}</div>` : z.zeit ? `<button data-a="ziel" data-v="${z.ziele[0]}" class="rot">Zeitstoß aus ${d.name} in ${uhr(z.rest)}</button>` : `<button data-a="region" class="rot">${d.name} greift an: ${uhr(z.rest)}. Stärke ${z.kraft} gegen ${K.wehr(S)}</button>`; }
  const n = K.risse(S).length; if (n) l += `<button data-a="riss" class="rot">${n} ${n === 1 ? 'Riss, bricht' : 'Risse, einer bricht'} in ${uhr(S.riss)}</button>`; setz('#lage', l);
  const a = K.aufgabe(S), da = a?.p(S); setz('#aufg', a ? (da ? `<b>Geschafft. Antippen für den Lohn:</b>${preis(a.g, 1)}` : a.t) : ''); $('#aufg').classList.toggle('da', !!da);
  setz('#leiste', `<button data-a="formen" class="${formen ? 'an' : ''}" aria-pressed="${formen}">${ic('formen')}${formen ? 'Fertig' : 'Zeit formen'}</button>${S.modus === 'eroberung' ? `<button data-a="${sicht === 'dorf' ? 'region' : 'dorf'}">${ic(sicht === 'dorf' ? 'region' : 'dorf')}${sicht === 'dorf' ? 'Region' : 'Dorf'}</button>` : ''}<button data-a="buch">${ic('buch')}Buch</button>`);
}
const ZU = `<button id="zu" data-a="zu" aria-label="Schließen">${ic('zu')}</button>`;
const lohnt = (t, e) => { const h = BAU[t].heim; return h === null || h === e ? 1 : Math.abs(h - e) === 1 ? .4 : 0; };
function profil(i) { const f = S.f[i]; return `<div class="profil" role="group" aria-label="Epoche wählen">${[4, 3, 2, 1, 0].map(e => { const p = K.schiebKosten(S, i, e); return `<button class="s${e} ${e === f.e ? 'hier' : p > S.r.zeit ? 'arm' : ''}" style="--f:${EP[e].f}" data-a="schicht" data-v="${e}" ${e === f.e ? 'aria-current="true"' : ''}>${EP[e].name}<small>${e === f.e ? 'liegt hier' : ic('zeit') + p}</small></button>`; }).join('')}</div>`; }
function wirktext(t, l, i) {
  const D = BAU[t], e = S.f[i].e, w = lohnt(t, e); if (D.gibt) { const m = D.gibt[1] * K.menge(l) * w * (1 + .08 * K.kanten(S, i)); return (D.braucht ? `${zl(D.braucht[1] * K.menge(l) * w)} ${GUT[D.braucht[0]]} zu ` : '') + `${zl(m)} ${GUT[D.gibt[0]]} je Minute`; }
  return { kern: `Gebäude bis Stufe ${Math.min(10, l + 2)}, Platz für ${3 * l + 4} Leute`, haus: `Platz für ${l * (2 + e)} Leute`, speicher: `${Math.round(350 * K.menge(l))} mehr Lagerplatz`, markt: `Kurs ${Math.round(100 * K.kurs({ f: S.f.map((f, k) => k === i ? { e, b: { l } } : f) }, i))} für 100`, burg: `Hält ${Math.floor(2 * l * w)} Felder${S.modus === 'eroberung' ? `, Wehr +${Math.round(45 * K.menge(l) * w)}` : ' je Flut'}`, kaserne: `${TRUPP[e].mz}, Platz für ${12 * l}` }[t];
}
function feldBlatt(i) {
  const f = S.f[i], b = f.b, bau = S.bau.find(q => q.i === i); let h = '';
  const risse = K.nachbarn(i).filter(j => Math.abs(S.f[j].e - f.e) > 1).length, kt = K.kanten(S, i);
  if (!b) {
    h = `<h2>${EP[f.e].name}</h2><p>${EP[f.e].kurz}. ${kt ? `Kante zu ${kt} ${kt === 1 ? 'Nachbarfeld' : 'Nachbarfeldern'}: ${kt * 8} % mehr Ertrag.` : 'Keine Epochenkante.'}</p>`;
    if (risse) h += `<p class="warn">Riss: Ein Nachbar liegt zwei oder mehr Epochen entfernt.</p>`;
    const l = BAUFOLGE.filter(t => !BAU[t].nur || BAU[t].nur === S.modus), gr = [['Passt hier', l.filter(t => BAU[t].heim === f.e)], ['Geht überall', l.filter(t => BAU[t].heim === null)], ['Arbeitet hier nur zu 40 %', l.filter(t => lohnt(t, f.e) === .4)]];
    h += gr.filter(x => x[1].length).map(([n, l]) => `<h3>${n}</h3>` + l.map(t => { const k = K.kosten(t, 1); return `<button class="bz ${K.kann(S, k) ? '' : 'arm'}" data-a="baue" data-v="${t}"><img src="${thumb(figurVon(t, f.e))}" alt=""><span><b>${BAU[t].name}</b><small>${wirktext(t, 1, i)}</small>${preis(k)}</span></button>`; }).join('')).join('');
  } else {
    const D = BAU[b.t], w = lohnt(b.t, f.e), l = b.l + 1, k = K.kosten(b.t, l), max = b.t === 'kern' ? 10 : K.maxStufe(S);
    h = `<h2>${D.name}</h2><p>${b.l ? `Stufe ${b.l}. ${wirktext(b.t, b.l, i)}.` : 'Im Bau.'}</p>`;
    if (b.kaputt > 0) h += `<p class="warn">Vom Riss beschädigt, arbeitet in ${uhr(b.kaputt)} wieder.</p>`;
    if (w === .4) h += `<p class="warn">Arbeitet nur zu 40 %. Es gehört in die Epoche ${EP[D.heim].name}.</p>`; if (!w) h += `<p class="warn">Steht still und verfällt. Es gehört in die Epoche ${EP[D.heim].name}.</p>`;
    if (risse) h += `<p class="warn">Riss am Feldrand: Das Gebäude kann beschädigt werden.</p>`; if (kt && D.gibt) h += `<p>Epochenkante: ${kt * 8} % mehr Ertrag.</p>`;
    if (bau) { const p = K.vorspul(bau); h += `<div class="balken"><i style="width:${100 * (1 - bau.rest / bau.ges)}%"></i></div><p>Stufe ${bau.l} in ${uhr(bau.rest)}</p><div class="reihe">${knopf('vorspulen', `Vorspulen ${ic('zeit')}${p}`, 'blau' + (S.r.zeit < p ? ' arm' : ''))}${knopf('abbrechen', 'Abbrechen', 'hell')}</div>`; }
    else if (b.l >= 10) h += '<p>Höchste Stufe erreicht.</p>';
    else h += `<h3>Stufe ${l}: ${wirktext(b.t, l, i)}</h3>${preis(k)}<div class="reihe">${knopf('ausbau', `Ausbauen, ${dauerText(K.dauer(b.t, l))}`, K.kann(S, k) && l <= max ? '' : 'arm')}</div>${l > max ? '<p class="warn">Erst den Dorfkern ausbauen.</p>' : ''}`;
    if (b.t === 'markt' && b.l) { const opt = s => Object.keys(GUT).filter(n => n !== 'zeit').map(n => `<option value="${n}" ${n === s ? 'selected' : ''}>${GUT[n]}</option>`).join(''); h += `<h3>Tauschen</h3><div class="reihe"><select data-s="von" aria-label="Hergeben">${opt(tausch.von)}</select><select data-s="nach" aria-label="Bekommen">${opt(tausch.nach)}</select></div><div class="reihe">${[20, 100].map(m => knopf('tausche', `${m} für ${Math.floor(m * K.kurs(S, i))}`, S.r[tausch.von] < m ? 'arm' : '', `data-v="${m}"`)).join('')}</div>`; }
    if (b.t === 'kaserne' && b.l) { const U = TRUPP[f.e]; h += `<h3>${U.mz} ausbilden</h3><p>Angriff ${U.a}, Abwehr ${U.v}, trägt ${U.trag}. Auf Lager: ${S.truppen.reduce((a, c) => a + c, 0)} von ${K.armeePlatz(S)}.</p>${preis(U.k)}<div class="reihe">${[1, 5].map(n => knopf('truppe', n + '', '', `data-v="${n}"`)).join('')}</div>${S.ausb.length ? `<p>${S.ausb.map(a => `${a.n} ${TRUPP[a.u].mz}`).join(', ')}, nächster in ${uhr(S.ausb[0].rest)}</p>` : ''}<p>Verschiebst du dieses Feld, bildet die Kaserne andere Truppen aus.</p>`; }
    h += `<p style="margin-top:14px">${D.text}</p>`; if (b.t !== 'kern') h += knopf('abriss', 'Abreißen', 'hell');
  }
  return profil(i) + `<div class="inhalt">${h}</div>` + ZU;
}
function dorfBlatt(di) {
  const d = S.doerfer[di], a = Math.round(K.armee(schick, 'a')); if (d.mein) return `<div class="inhalt"><h2>${d.name}</h2><p>Gehört dir. Schickt jede Minute 9 ${GUT[d.gut]} und 1 Zeitkraft.</p></div>${ZU}`;
  return `<div class="inhalt"><h2>${d.name}</h2><p>Epoche ${EP[d.e].name}, Stärke ${Math.round(d.st)}. ${d.e === 1 ? 'Ein Sieg reicht, dann versinkt es.' : `Noch ${d.e} Siege, bis es in der Urzeit versinkt.`} Zu holen: je ${Math.round(d.vorrat)} Nahrung, Holz und Stein.</p>
  ${S.truppen.some(n => n) ? S.truppen.map((n, u) => n ? `<div class="zahl"><span>${TRUPP[u].mz} <small>${n} da</small></span><button data-a="weniger" data-v="${u}" aria-label="Weniger">−</button><b>${schick[u]}</b><button data-a="mehr" data-v="${u}" aria-label="Mehr">+</button></div>` : '').join('') + `<p><b>Angriff ${a}</b> gegen ${Math.round(d.st)}${a ? (a > d.st * 1.12 ? ', das reicht' : a > d.st * .9 ? ', das wird knapp' : ', zu schwach') : ''}</p><div class="reihe">${knopf('alle', 'Alle', 'hell')}${knopf('angriff', a ? `Angreifen, ${uhr(K.reise(S, d, schick))}` : 'Angreifen', a ? '' : 'arm')}</div>` : '<p>Du hast noch keine Truppen im Dorf. Baue eine Kaserne.</p>'}
  <h3>Zeitstoß</h3><p>Schwächt die Verteidigung um ein Viertel.</p>${knopf('stoss', `Zeitstoß ${ic('zeit')}${K.STOSS}`, 'blau' + (S.r.zeit < K.STOSS ? ' arm' : ''))}</div>${ZU}`;
}
function vorratBlatt() { const b = K.bilanz(S), c = K.lager(S), q = K.leute(S); return `<div class="inhalt"><h2>Vorräte</h2><div class="tab">${Object.keys(GUT).map(n => `${ic(n)}<span>${GUT[n]}</span><span class="r">${Math.floor(S.r[n])} / ${n === 'zeit' ? c.zeit : c.gut}</span><b class="r ${b[n] < -.05 ? 'minus' : ''}">${b[n] >= 0 ? '+' : '−'}${zl(Math.abs(b[n]))}</b>`).join('')}</div><p style="margin-top:12px">Rechts: Veränderung je Minute, wenn alles voll läuft.</p><p>${q.platz} Bewohner für ${q.bedarf} Arbeitsplätze.${q.quote < 1 ? ` <span class="warn">Alles arbeitet nur zu ${Math.round(q.quote * 100)} %. Baue Häuser.</span>` : ''}</p></div>${ZU}`; }
const kette = () => `<div class="kette">${[['zeitwerk', 4], ['labor', 3], ['werk', 2], ['grube', 1]].map(([t, e]) => `<div style="--f:${EP[e].f}"><b>${BAU[t].name}, ${EP[e].name}</b>${BAU[t].braucht ? GUT[BAU[t].braucht[0]] + ' wird zu ' + GUT[BAU[t].gibt[0]] : 'Fördert Feuerstein'}</div>`).join('')}</div>`;
function buchBlatt() { return `<div class="inhalt"><h2>Buch</h2><p>${S.modus === 'survival' ? `Überstandene Fluten: ${S.flut.nr}, Bestwert ${lies('best', {})[S.stufe] || 0}.` : `${S.doerfer.filter(d => d.mein).length} von 8 Dörfern gehören dir. Deine Wehr: ${K.wehr(S)}.`} Schwierigkeit ${STUFEN[S.stufe].name}.</p>
  <div class="reihe">${knopf('ton', stumm() ? 'Ton an' : 'Ton aus', 'hell')}${knopf('titel', 'Zum Start', 'hell')}</div>
  <h3>So entsteht Zeitkraft</h3><p>Von unten nach oben, jedes Glied in seiner Epoche:</p>${kette()}
  <h3>Regeln</h3><p>Gebäude arbeiten voll in ihrer Epoche, eine daneben zu 40 %, weiter weg stehen sie still und verfallen.</p><p>Jeder Nachbar, der genau eine Epoche entfernt liegt, bringt 8 % mehr Ertrag.</p><p>Zwei oder mehr Epochen Unterschied reißen auf. Risse brechen und beschädigen Gebäude.</p><p>${S.modus === 'survival' ? 'Rot umrandete Felder sinken bei der nächsten Flut um eine Epoche. Burgen in der Nähe halten sie fest.' : 'Ein verlorener Kampf drückt deinen Dorfkern eine Epoche tiefer. Burgen schützen vor Zeitstößen und stärken die Wehr.'}</p><p>Ist die Seite zu, laufen Bau und Produktion bis zu acht Stunden weiter. Fluten und Angriffe warten auf dich.</p>
  <h3>Chronik</h3><div class="log">${S.log.map(m => `<span>${uhr(m.t)}</span><span>${m.text}</span>`).join('')}</div></div>${ZU}`; }
function zeigeBlatt() {
  const el = $('#blatt'), an = !!blatt && !!S; el.hidden = !an; document.body.classList.toggle('offen', an); if (!an) return; el.className = blatt === 'feld' ? 'feld' : '';
  setz('#blatt', blatt === 'feld' ? feldBlatt(wahl) : blatt === 'dorf' ? dorfBlatt(dorf) : blatt === 'vorrat' ? vorratBlatt() : buchBlatt());
}
function oeffne(b) { if (blatt !== b) merk['#blatt'] = null; blatt = b; if (b !== 'feld') wahl = -1; if (b !== 'dorf') dorf = -1; const n = $('#blatt .inhalt'); if (n) n.scrollTop = 0; zeigeBlatt(); kopf(); }
function waehle(i) { wahl = i; const n = $('#blatt .inhalt'); if (n) n.scrollTop = 0; blatt = 'feld'; merk['#blatt'] = null; zeigeBlatt(); insBild(i); }
function meldung(text, art = '') { const m = document.createElement('div'); m.className = 'm ' + art; m.textContent = text; $('#meld').prepend(m); while ($('#meld').children.length > 3) $('#meld').lastChild.remove(); setTimeout(() => m.classList.add('weg'), 4200); setTimeout(() => m.remove(), 4800); }
const zettel = h => { $('#karte').innerHTML = h ? `<div class="zettel" role="dialog" aria-modal="true">${h}</div>` : ''; $('#karte button')?.focus({ preventScroll: true }); };

// ---- Start
const spar = m => lies(m, null);
function start() {
  S && speichere(); S = null; halt = true; blatt = null; formen = false; sicht = 'dorf'; wahl = -1; document.body.className = 'start'; zeigeBlatt(); zettel(''); schau = K.neu('survival', 1, 77 * 4); lebe(schau); karte.gelaende(schau); karte.leute = []; startForm();
}
function lebe(s) { for (const [t, h, n] of [['holz', 0, 1], ['jagd', 0, 1], ['grube', 1, 1], ['werk', 2, 1], ['bruch', 2, 1], ['hof', 3, 2], ['labor', 3, 1], ['burg', 3, 1], ['zeitwerk', 4, 1], ['haus', 1, 1], ['haus', 2, 1], ['haus', 3, 2], ['haus', 0, 1]]) for (let k = 0; k < n; k++) { const i = [...s.f.keys()].filter(i => !s.f[i].b && s.f[i].e === h).sort((a, b) => K.abstand(a, s.kern) - K.abstand(b, s.kern))[0]; if (i !== undefined) s.f[i].b = { t, l: 2 + (i % 3) }; } }
let schau = null;
function startForm() {
  const alt = spar(einst.modus), best = lies('best', {}), erbe = lies('erbe', 0);
  const inhalt = `<div class="titel"><h1>Zeitschichten</h1></div><div class="form"><p>Hier formst du nicht die Höhe des Landes, sondern seine Zeit. Neben deiner Burg liegt die Urzeit, und sie wächst nach.</p>
  <div class="wahl">${Object.entries(MODI).map(([m, D]) => `<button data-a="modus" data-v="${m}" class="${m === einst.modus ? 'an' : ''}" aria-pressed="${m === einst.modus}"><b>${D.name}</b>${D.text}</button>`).join('')}</div>
  <div class="stufen">${STUFEN.map((s, i) => `<button data-a="stufe" data-v="${i}" class="${i === einst.stufe ? 'an' : ''}" aria-pressed="${i === einst.stufe}">${s.name}</button>`).join('')}</div><p style="margin-top:10px">${STUFEN[einst.stufe].text}</p>
  ${best[einst.stufe] && einst.modus === 'survival' ? `<p>Dein Bestwert an Fluten hier: ${best[einst.stufe]}.</p>` : ''}${erbe ? `<p>Erbe aus alten Dörfern: ${erbe} von 10. Neue Dörfer starten mit ${25 * erbe} Holz, ${20 * erbe} Stein und ${6 * erbe} Zeitkraft mehr.</p>` : ''}</div>
  <div class="fuss">${alt ? knopf('weiter', 'Weiterspielen') + knopf('neu', 'Neu beginnen', 'hell') : knopf('neu', 'Dorf gründen')}<a href="../../">Zur aktuellen Fassung</a></div>`; $('#start').innerHTML = inhalt;
}
function beginne(s) { $('#meld').replaceChildren(); S = s; S.neu = []; S.stoesse = []; halt = false; wahl = -1; sicht = 'dorf'; document.body.className = ''; karte.leute = []; karte.wellen = []; karte.gelaende(S); for (const k in merk) delete merk[k]; schick = [0, 0, 0, 0, 0]; groesse(); const [x, y] = ort(S, S.kern); kam.dorf = { x, y, z: Math.max(kleinst('dorf'), Math.min(1, W / 620)) }; kam.region = { x: 500, y: 510, z: kleinst('region') }; klemme(); $('#blatt').hidden = true; blatt = null; kopf(); }
function speichere() { if (!S || S.ende) return; S.letzt = Date.now(); schreib(S.modus, { ...S, neu: undefined, stoesse: undefined, geaendert: undefined }); }
function zurueck(s) { // Zeit nachholen
  const sek = (Date.now() - (s.letzt || Date.now())) / 1000, r = K.nachholen(s, sek); s.neu = []; s.stoesse = []; karte.gelaende(s); if (!r || r.sek < 60) return;
  halt = true; const p = Object.entries(r.plus).filter(([, v]) => v); zettel(`<h2>Während du weg warst</h2><p>${dauerText(Math.round(r.sek))} sind vergangen${r.sek >= K.GRENZE ? ' und angerechnet, mehr geht nicht' : ''}. ${r.gebaut ? `${r.gebaut} ${r.gebaut === 1 ? 'Bau ist' : 'Bauten sind'} fertig.` : ''}</p><div class="tab">${p.map(([n, v]) => `${ic(n)}<span>${GUT[n]}</span><span></span><b class="r">${v > 0 ? '+' : '−'}${Math.abs(v)}</b>`).join('')}</div><div class="reihe">${knopf('ok', 'Weiter')}</div>`);
}
function vorbei() {
  halt = true; const sv = S.modus === 'survival', n = sv ? Math.floor(S.flut.nr / 5) : Math.floor(S.doerfer.filter(d => d.mein).length / 2), alt = lies('erbe', 0), neuE = Math.min(10, alt + n), best = lies('best', {}), rek = sv && S.flut.nr > (best[S.stufe] || 0); if (rek) { best[S.stufe] = S.flut.nr; schreib('best', best); } schreib('erbe', neuE); schreib(S.modus, null);
  klang.flut(); zettel(`<h2>Versunken</h2><p>${S.ende}</p><p>${sv ? `Du hast ${S.flut.nr} ${S.flut.nr === 1 ? 'Flut' : 'Fluten'} in ${uhr(S.t)} überstanden${rek ? ', ein neuer Bestwert' : ''}.` : `${S.doerfer.filter(d => d.mein).length} von 8 Dörfern gehörten dir.`}</p><p>${neuE > alt ? `Das nächste Dorf erbt mehr: jetzt ${neuE} von 10.` : sv ? 'Fünf Fluten bringen ein Erbe für das nächste Dorf.' : 'Je zwei eroberte Dörfer bringen ein Erbe für das nächste.'}</p><div class="reihe">${knopf('neu', 'Neues Dorf')}${knopf('titel', 'Zum Start', 'hell')}</div>`);
}

// ---- Handlungen
const sag = (r, ton) => { if (r) { meldung(r); klang.nein(); return false; } ton?.(); merk['#blatt'] = null; zeigeBlatt(); kopf(); return true; };
function schicht(i, e) { const r = K.schiebe(S, i, e); if (r === 'Das Feld liegt schon dort.') return; if (sag(r, () => klang.schicht(e))) karte.welle(i); }
const TAT = {
  modus: v => { einst.modus = v; schreib('einst', einst); neuForm(); }, stufe: v => { einst.stufe = +v; schreib('einst', einst); neuForm(); },
  neu: () => { const m = S ? S.modus : einst.modus, st = S ? S.stufe : einst.stufe; if (!S && spar(m)) return zettel(`<h2>Neu beginnen?</h2><p>Dein laufendes Dorf in ${MODI[m].name} geht dabei verloren.</p><div class="reihe">${knopf('neu2', 'Neu beginnen')}${knopf('ok', 'Behalten', 'hell')}</div>`); gruende(m, st); }, neu2: () => gruende(einst.modus, einst.stufe),
  weiter: () => { const s = spar(einst.modus); if (!s) return startForm(); beginne(s); zurueck(s); }, ok: () => { zettel(''); halt = !S; }, titel: start,
  zu: () => oeffne(null), vorrat: () => oeffne(blatt === 'vorrat' ? null : 'vorrat'), buch: () => oeffne('buch'), ton: () => { schreib('stumm', stumm(!stumm())); zeigeBlatt(); },
  aufg: () => { if (K.lohn(S)) { klang.gut(); kopf(); } }, formen: () => { formen = !formen; sicht = 'dorf'; oeffne(null); if (formen) meldung('Zieh von einem Feld über seine Nachbarn. Sie rücken eine Epoche in seine Richtung.'); },
  region: () => { sicht = 'region'; formen = false; oeffne(null); }, dorf: () => { sicht = 'dorf'; oeffne(null); },
  flut: () => { if (S.flut.ziele) springe(S.flut.ziele.reduce((a, b) => K.abstand(a, S.kern) < K.abstand(b, S.kern) ? a : b)); else meldung(`Nächste Flut: ${K.flutGroesse(S, S.flut.nr + 1)} Felder. ${K.WARN} Sekunden vorher siehst du, welche.`); }, ziel: v => springe(+v), riss: () => { const r = K.risse(S)[0]; if (r) springe(r[0]); },
  schicht: v => schicht(wahl, +v), baue: t => sag(K.baue(S, wahl, t), klang.bau), ausbau: () => sag(K.baue(S, wahl, S.f[wahl].b.t), klang.bau), vorspulen: () => sag(K.vorspulen(S, wahl), klang.gut), abbrechen: () => { K.abbrechen(S, wahl); sag(null); },
  abriss: () => zettel(`<h2>Abreißen?</h2><p>${BAU[S.f[wahl].b.t].name} verschwindet, du bekommst nichts zurück.</p><div class="reihe">${knopf('abriss2', 'Abreißen')}${knopf('ok', 'Stehen lassen', 'hell')}</div>`), abriss2: () => { K.abreissen(S, wahl); zettel(''); sag(null); },
  tausche: m => sag(K.tausche(S, wahl, tausch.von, tausch.nach, +m), klang.bau), truppe: n => sag(K.bildeAus(S, wahl, +n), klang.bau),
  mehr: u => { schick[u] = Math.min(S.truppen[u], schick[u] + 1); zeigeBlatt(); }, weniger: u => { schick[u] = Math.max(0, schick[u] - 1); zeigeBlatt(); }, alle: () => { schick = [...S.truppen]; zeigeBlatt(); },
  angriff: () => { if (sag(K.angriff(S, dorf, schick), klang.gut)) { schick = [0, 0, 0, 0, 0]; oeffne(null); } }, stoss: () => sag(K.stoss(S, dorf), () => klang.schicht(0)),
};
function gruende(m, st) { zettel(''); beginne(K.neu(m, st, undefined, lies('erbe', 0))); speichere(); }
function neuForm() { const y = $('#start').scrollTop; startForm(); $('#start').scrollTop = y; }
document.addEventListener('pointerdown', e => { drueckt = e.target; }, true); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => setTimeout(() => { drueckt = false; }, 60), true);
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { drueckt = false; TAT[b.dataset.a]?.(b.dataset.v); } });
document.addEventListener('change', e => { if (e.target.dataset.s) { tausch[e.target.dataset.s] = e.target.value; e.target.blur(); merk['#blatt'] = null; zeigeBlatt(); } });

// ---- Kamera und Eingabe
function groesse() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; HH = innerHeight; bild.width = W * dpr; bild.height = HH * dpr; }
const kleinst = s => s === 'dorf' ? Math.max(.28, Math.min(W / (B + 60), HH / (BH + 260))) : Math.min(W / (RB + 60), (HH - 200) / (RB + 40));
const unten = () => blatt && W < 820 ? Math.min(HH * .52, 470) : 0;
function klemme() { const k = kam[sicht], b = sicht === 'dorf' ? [B, BH] : [RB, RB]; k.z = Math.max(kleinst(sicht), Math.min(2.2, k.z)); k.x = Math.max(0, Math.min(b[0], k.x)); k.y = Math.max(0, Math.min(b[1], k.y)); }
const mitteY = () => (HH - unten() + 40) / 2, welt = (x, y) => { const k = kam[sicht]; return [(x - W / 2) / k.z + k.x, (y - mitteY()) / k.z + k.y]; };
function insBild(i) { const k = kam.dorf, [x, y] = ort(S, i), sx = (x - k.x) * k.z, sy = (y - k.y) * k.z, mx = W / 2 - 60, my = (HH - unten()) / 2 - 90; if (Math.abs(sx) > mx) k.x = x - Math.sign(sx) * mx / k.z; if (Math.abs(sy) > my) k.y = y; klemme(); }
const springe = i => { sicht = 'dorf'; oeffne(null); const [x, y] = ort(S, i); kam.dorf.x = x; kam.dorf.y = y; klemme(); };
const finger = new Map(); let weg = 0, zug = null, kniff = 0;
bild.addEventListener('pointerdown', e => { if (!S) return; bild.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size === 1) { weg = 0; if (formen && sicht === 'dorf') { const i = karte.treffer(S, ...welt(e.clientX, e.clientY)); zug = i >= 0 ? { e: S.f[i].e, von: i, war: new Set([i]) } : null; } } else { zug = null; weg = 99; const [a, b] = [...finger.values()]; kniff = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
bild.addEventListener('pointermove', e => {
  const p = finger.get(e.pointerId); if (!p || !S) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (finger.size === 1 && weg + Math.hypot(dx, dy) < 6) return; const k = kam[sicht];
  finger.set(e.pointerId, [e.clientX, e.clientY]); weg += Math.hypot(dx, dy);
  if (finger.size === 1 && zug) { const i = karte.treffer(S, ...welt(e.clientX, e.clientY)); if (i >= 0 && !zug.war.has(i)) { zug.war.add(i); const f = S.f[i]; if (f.e !== zug.e) schicht(i, f.e + Math.sign(zug.e - f.e)); } return; }
  if (finger.size === 1) { k.x -= dx / k.z; k.y -= dy / k.z; } else { const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); k.x -= dx / k.z / 2; k.y -= dy / k.z / 2; if (kniff) k.z *= d / kniff; kniff = d; } klemme();
});
const los = e => { if (!finger.delete(e.pointerId) || !S) return; if (e.type === 'pointerup' && weg < 6 && !finger.size) tippe(e.clientX, e.clientY); if (!finger.size) zug = null; };
bild.addEventListener('pointerup', los); bild.addEventListener('pointercancel', los);
bild.addEventListener('wheel', e => { if (!S) return; e.preventDefault(); const k = kam[sicht], [x, y] = welt(e.clientX, e.clientY); k.z *= Math.exp(-e.deltaY * .0014); klemme(); const [u, v] = welt(e.clientX, e.clientY); k.x += x - u; k.y += y - v; klemme(); }, { passive: false });
function tippe(x, y) {
  const [a, b] = welt(x, y); if (sicht === 'region') { let best = -1, w = 95; S.doerfer.forEach((d, i) => { const [p, q] = rort(d), r = Math.hypot(p - a, q - b); if (r < w) { w = r; best = i; } }); if (best < 0) return oeffne(null); merk['#blatt'] = null; dorf = best; schick = schick.map((n, i) => Math.min(n, S.truppen[i])); blatt = 'dorf'; zeigeBlatt(); return; }
  const i = karte.treffer(S, a, b); if (i < 0 || (i === wahl && blatt)) return oeffne(null); waehle(i);
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#karte').innerHTML && S && !S.ende) TAT.ok(); else if (S) oeffne(null); return; } if (!S || halt || document.activeElement !== bild) return;
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && sicht === 'dorf') { e.preventDefault(); const i = wahl < 0 ? S.kern : wahl, x = K.X(i) + d[0], y = K.Y(i) + d[1]; if (wahl < 0) waehle(i); else if (x >= 0 && y >= 0 && x < N && y < N) waehle(y * N + x); }
  if (wahl >= 0 && (e.key === '+' || e.key === '-')) { const z = S.f[wahl].e + (e.key === '+' ? 1 : -1); if (z >= 0 && z < 5) schicht(wahl, z); }
});
addEventListener('resize', () => { groesse(); klemme(); });
let versteckt = 0; document.addEventListener('visibilitychange', () => { if (!S || S.ende) return; if (document.hidden) { speichere(); versteckt = 1; } else if (versteckt) { versteckt = 0; if (!halt) zurueck(S); } letzte = 0; }); addEventListener('pagehide', () => { if (!versteckt) speichere(); });

// ---- Schleife
let letzte = 0, ui = 0, spei = 0, papierM;
function tick(dt) {
  if (!S || halt) return; for (let r = dt; r > 0 && !S.ende; r -= .1) K.schritt(S, Math.min(r, .1), true);
  for (const m of S.neu.splice(0)) { meldung(m.text, m.art); m.art === 'bau' ? klang.bau() : klang[m.art]?.(); if (m.i >= 0 && m.art === 'bau') karte.welle(m.i, '#e2b23f'); }
  for (const i of S.stoesse.splice(0)) karte.welle(i, '#a8283a'); if (S.geaendert) { S.geaendert = false; karte.gelaende(S); }
  karte.bewege(S, dt, K.leute(S).platz); ui -= dt; if (ui <= 0) { ui = .3; kopf(); if (blatt) zeigeBlatt(); } spei -= dt; if (spei <= 0) { spei = 5; speichere(); }
  if (S.ende) return vorbei(); if (S.sieg) { S.sieg = false; halt = true; klang.gut(); zettel(`<h2>Alles eine Zeit</h2><p>Alle acht Dörfer gehören dir, nach ${uhr(S.t)}. Du kannst weiterbauen, Angriffe gibt es keine mehr.</p><div class="reihe">${knopf('ok', 'Weiterbauen')}${knopf('titel', 'Zum Start', 'hell')}</div>`); }
}
function male(dt) {
  const s = S || schau; if (!s) return; const k = S ? kam[sicht] : { x: ort(s, s.kern)[0], y: ort(s, s.kern)[1], z: Math.max(W / 1050, .5) }, z = k.z * dpr, my = S ? mitteY() : HH * .11;
  papierM ||= g.createPattern(pergament(), 'repeat'); g.setTransform(z, 0, 0, z, W / 2 * dpr - k.x * z, my * dpr - k.y * z); const x0 = k.x - W / 2 / k.z, y0 = k.y - my / k.z; g.fillStyle = papierM; g.fillRect(x0 - 2, y0 - 2, W / k.z + 4, HH / k.z + 4); g.lineJoin = g.lineCap = 'round';
  if (S && sicht === 'region') region(g, S, dorf, zeit, ruhig); else karte.zeichne(g, s, { wahl: S ? wahl : -1, formen, ruhig }, dt, zeit);
}
function bildchen(t) { requestAnimationFrame(bildchen); if (letzte && t - letzte < 24) return; const dt = letzte ? Math.min(.25, (t - letzte) / 1000) : 0; letzte = t; if (!ruhig) zeit += dt; tick(dt); male(dt); }
groesse(); start(); if (TEST) window.spiel = { K, kam, karte, get S() { return S; }, tick, male, TAT, waehle, lebe, beginne, kopf, ort: i => { const [x, y] = ort(S, i), k = kam[sicht]; return [(x - k.x) * k.z + W / 2, (y - k.y) * k.z + mitteY()]; } };
(document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(bildchen));
