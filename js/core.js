'use strict';
// ===================== CŒUR : OUTILS, ÉTAT, ARGENT, SAUVEGARDES =====================
let S = null;          // la partie en cours
let SLOT = 1;          // emplacement de sauvegarde actif (1 à 3, 4 = défi)
let Q = [];            // file des fenêtres (événements, menus)
let NOTES = [];        // messages courts à afficher
let VIEW = 'start';    // écran affiché : start ou game

const RN = Math.random;
const rnd = (a, b) => a + RN() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => RN() < p;
const pick = a => a[Math.floor(RN() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const sum = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
const uid = () => RN().toString(36).slice(2, 9);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RN() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function gauss() { let u = 0, v = 0; while (!u) u = RN(); while (!v) v = RN(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function hsh(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
// hasard rejouable : la même graine donne toujours le même son, le même visage, la même pochette
function rng(seed) { let a = hsh(seed) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const NF0 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 0});
const NF1 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
const NF2 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
const CUR = o => (ARM[(o || S || {}).arm] || ARM.fr).cur;
function fmt(n, o) {
  n = +n || 0; const a = Math.abs(n), s = n <= -0.5 ? '−' : '', c = CUR(o);
  if (a >= 1e6) return s + NF2.format(a / 1e6) + ' M' + c;
  return s + NF0.format(Math.round(a)) + ' ' + c;
}
const sfmt = n => (n >= 0.5 ? '+' : '') + fmt(n);
const nb = n => NF0.format(Math.round(n || 0));
// grands nombres : 12 400, 340 k, 2,4 M
function big(n) { n = +n || 0; const a = Math.abs(n); if (a >= 1e9) return NF2.format(n / 1e9) + ' Md'; if (a >= 1e6) return NF1.format(n / 1e6) + ' M'; if (a >= 1e5) return NF0.format(n / 1e3) + ' k'; return NF0.format(Math.round(n)); }
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
const de = s => /^Les /.test(s) ? 'des ' + s.slice(4) : /^Le /.test(s) ? 'du ' + s.slice(3) : /^[aeiouhéèêâîïôûAEIOUHÉÈÊÂÎÏÔÛ]/.test(s) ? 'd’' + s : 'de ' + s;
const plur = (n, a, b) => (n >= 1000 ? nb(n) : n) + ' ' + (n > 1 ? b || a + 's' : a);
const gx = (p, s) => String(s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => p && p.g === 'f' ? b : a);
const me = s => gx({g: S ? S.g : 'h'}, s);
// ---------- Le calendrier : un tour = un mois ----------
const dateOf = t => cap1(MOIS[t % 12]) + ' ' + (START_YEAR + Math.floor(t / 12)), dateStr = () => dateOf(S.t);
const ago = t => { const m = S.t - t; return m <= 0 ? 'ce mois-ci' : m === 1 ? 'le mois dernier' : m < 12 ? 'il y a ' + m + ' mois' : 'il y a ' + plur(Math.floor(m / 12), 'an'); };
function note(t) { if (t) NOTES.push(t); }
function logm(t) { S.log.unshift({d: dateStr(), t}); if (S.log.length > 220) S.log.pop(); }
function ach(k) { if (!S || S.ach[k]) return; const a = ACH.find(x => x[0] === k); if (!a) return; S.ach[k] = S.t + 1; note('Succès : ' + a[1]); logm('Succès : ' + a[1]); }
function pushModal(m) { if (m) Q.push(m); }
const stat = (k, n) => { S.stat[k] = (S.stat[k] || 0) + (n == null ? 1 : n); return S.stat[k]; };
const since = k => S.t - (S.seen[k] == null ? -99 : S.seen[k]);

// ---------- L'armée du joueur ----------
const armO = o => ARM[(o || S).arm], unitO = o => { o = o || S; return armO(o).u[o.unit]; };
const isO = () => S.tr === 'o';
function rankL(o, tr, g) { const A = armO(o), U = unitO(o); return tr === 'o' ? (U.ro || A.o)[clamp(g, 0, 9)] : (U.r && U.r[g]) || A.e[clamp(g, 0, A.e.length - 1)][0]; }
const gradeN = o => { o = o || S; return rankL(o, o.tr, o.gr); };
const role = () => isO() ? S.gr < 2 ? 4 : 6 : armO().e[S.gr][1];
// l'échelle commune : 0 (recrue) à 19 (tout en haut), pour comparer deux carrières
const lvlC = () => isO() ? 5 + S.gr * 1.5 : role() * 1.1 + S.gr * 0.2;
const senior = () => isO() && S.gr >= 3;
const roleT = () => isO() ? 'tu commandes ' + CMDN[S.gr] : ROLN[role()];
const jobL = () => isO() && S.gr === 9 ? cap1(armO().top) : gradeN();

// ---------- L'argent ----------
const poor = a => S.cash >= a ? false : 'Il te manque ' + fmt(a - S.cash);
function spend(a, k) { a = Math.round(a); S.cash -= a; k = k || 'vie'; S.mon[k] = (S.mon[k] || 0) - a; return a; }
function earn(a, k) { a = Math.round(a); S.cash += a; k = k || 'div'; S.mon[k] = (S.mon[k] || 0) + a; return a; }
const solde = () => Math.round((isO() ? [2300, 2700, 3300, 4000, 4700, 5500, 6300, 7200, 8200, 9400][S.gr] : [1650, 1750, 1850, 1950, 2150, 2350, 2600, 2850, 3100][Math.min(8, S.gr)]) * (unitO().el ? 1.18 : 1) * bon('so', 1) / 10) * 10;

// ---------- Effets : applique et renvoie un petit résumé lisible ----------
const FXN = {note: 'notation', moral: 'moral', fat: 'fatigue', sante: 'santé', coh: 'cohésion', louche: 'soupçons', pol: 'ministère', nui: 'nuits agitées', phy: 'physique', tir: 'tir', tac: 'tactique', cmd: 'commandement', san: 'sang-froid'};
const softG = (k, b, v) => SKK.includes(k) && v > 0 ? v * Math.max(0.05, 1 - b / 101) : k === 'nui' && v > 0 ? v * bon('nui', 1) : k === 'note' && v > 0 ? v * bon('note', 1) * Math.max(0.1, 1 - Math.max(0, b - 30) / 72) : k === 'coh' && v > 0 ? v * Math.max(0.08, 1 - Math.max(0, b - 40) / 62) : k === 'moral' && v > 0 ? v * Math.max(0.25, 1 - Math.max(0, b - 45) / 75) : k === 'pol' && v > 0 ? v * Math.max(0.3, 1 - b / 130) : k === 'louche' && v > 0 ? v * df().lo : v;
function fx(o) {
  const c = []; if (!o) return '';
  if (o.cash) { const v = Math.round(o.cash); S.cash += v; S.mon.div = (S.mon.div || 0) + v; c.push(sfmt(v)); }
  for (const k in FXN) if (o[k]) { const T = SKK.includes(k) ? S.sk : S, b = T[k]; T[k] = clamp(b + softG(k, b, o[k])); const d = Math.round(T[k]) - Math.round(b); if (d) c.push(FXN[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.crew) { for (const p of S.crew) p.rel = clamp(p.rel + o.crew); c.push('toute la bande ' + (o.crew > 0 ? '+' : '−') + Math.abs(o.crew)); }
  if (o.fam) { S.fam.mum.rel = clamp(S.fam.mum.rel + o.fam); c.push('famille ' + (o.fam > 0 ? '+' : '−') + Math.abs(o.fam)); }
  if (o.love && S.love) { S.love.rel = clamp(S.love.rel + o.love); c.push(S.love.n + ' ' + (o.love > 0 ? '+' : '−') + Math.abs(o.love)); }
  if (o.riv && S.riv) { S.riv.f = clamp(S.riv.f + o.riv); c.push('rival ' + (o.riv > 0 ? '+' : '−') + Math.abs(o.riv)); }
  return c.length ? ' (' + c.map(x => x.replace(/ /g, '\u00a0')).join(', ') + ')' : '';
}
const ok = (t, o) => me(t) + fx(o);
const chipT = x => String(x || '').replace(/^\s*\(|\)\s*$/g, '').replace(/\)\s*\(/g, ' · ');
function touch(p, d) { if (!p) return ''; const b = p.rel; p.rel = clamp(p.rel + (d > 0 ? d * Math.max(0.3, 1 - b / 140) : d)); const r = Math.round(p.rel) - Math.round(b); return r ? ' (' + nm(p) + '\u00a0:\u00a0lien\u00a0' + (r > 0 ? '+' : '−') + Math.abs(r) + ')' : ''; }

// ---------- Trois niveaux ----------
// ai visée ennemie, hp vie ennemie, nb ennemis en plus, dc chance d'y rester quand on tombe, pr patience pour les grades, lo soupçons
const DIF = [
  {n: 'Tranquille', d: 'Des ennemis qui visent les nuages, des chefs de bonne humeur', ai: -12, hp: -1, nb: 0, dc: 0.05, pr: 0.8, lo: 0.7, sit: 10},
  {n: 'Normal', d: 'Tu peux perdre des gens, mais rarement pour rien', ai: 0, hp: 0, nb: 0, dc: 0.11, pr: 1, lo: 1, sit: 0},
  {n: 'Sans pitié', d: 'Ils visent bien, ils sont plus nombreux, et tes blessures peuvent finir ta carrière', ai: 9, hp: 1, nb: 1, dc: 0.21, pr: 1.2, lo: 1.4, sit: -8}
];
const df = () => DIF[S && S.diff != null ? S.diff : 1];

// ---------- Nouvelle partie ----------
function newGame(o) {
  const off = o.start === 'o';
  S = {v: VERSION, gid: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), name: o.name, sur: o.sur, g: o.g, look: o.look || 0, start: o.start, arm: o.arm, unit: o.unit, diff: +o.diff,
    tr: off ? 'o' : 'e', gr: 0, tg: 0, t: 8, age: off ? 22 : 18, am: 0, cash: off ? 1900 : 600, note: off ? 32 : 26, moral: 66, fat: 14, sante: 92, coh: off ? 22 : 34, louche: 0, pol: off ? 14 : 4, nui: 0,
    sk: off ? {phy: 26, tir: 22, tac: 34, cmd: 28, san: 24} : {phy: 30, tir: 24, tac: 14, cmd: 12, san: 24}, wk: 3, used: {}, stg: null, stgs: {}, ox: null, oxl: -9, war: Object.assign({}, WAR0), pays: null, big: 0,
    crew: [], morts: [], anc: [], riv: null, fam: {mum: {rel: 70, mood: 60}, sib: null}, love: null, kids: [], house: 0, car: 0, med: [0, 0, 0, 0], sms: [], log: [], ach: {}, flags: {}, seen: {}, stat: {}, mon: {}, last: null, hist: {cash: [], note: []},
    miss: [], didM: 0, hop: 0, arr: 0, conc: 0, over: null, savedAt: 0, tab: 'home'};
  paysOk(S); for (const k in bon('sk', {})) S.sk[k] += bon('sk', {})[k]; S.coh += bon('coh', 0); S.pol += bon('pol', 0);
  const sg = chance(0.5) ? 'h' : 'f'; S.fam.sib = {n: nmFree(sg), g: sg, age: S.age + (chance(0.5) ? 3 : -3)};
  for (const c of ['fus', 'mit', 'inf', 'pre']) S.crew.push(mkCrew({cls: c}));
  S.riv = mkRiv(); makeMiss(); firstMod(); logm(off ? ('Sortie de ' + armO().ecol.split(',')[0]).replace('de le ', 'du ') + '. Gants blancs, chaussures neuves, trente paires d’yeux qui attendent.' : 'Un sac, une tondeuse, un lit trop court. Bienvenue ' + aV(unitO().v) + '.');
  S.hist.cash.push(S.cash); S.hist.note.push(S.note); return S;
}
const aV = v => /^dans /.test(v) ? v : 'à ' + v;

// ---------- Compatibilité des sauvegardes ----------
function ensure(o) {
  if (!o || typeof o !== 'object' || !o.name || !ARM[o.arm] || !ARM[o.arm].u[o.unit] || !Array.isArray(o.crew) || !o.sk || o.sk.san == null || !o.war || !o.fam) return null;
  const d = {used: {}, stgs: {}, morts: [], anc: [], kids: [], med: [0, 0, 0, 0], sms: [], log: [], ach: {}, flags: {}, seen: {}, stat: {}, mon: {}, miss: [], hist: {cash: [], note: []}};
  for (const k in d) if (o[k] == null) o[k] = d[k]; if (o.diff == null) o.diff = 1; if (!o.gid) o.gid = 'p' + hsh(o.name + o.sur); return paysOk(o);
}

// ---------- Sauvegardes (navigateur + compte) ----------
const SKEY = n => 'empire-militaire-slot-' + n, SLOTKEY = 'empire-militaire-slot';
// En ligne : une copie par emplacement, jamais écrite tant qu'on n'a pas réussi à lire ce qui s'y trouve déjà.
const CLOUD = {db: null, id: null, state: 'off', timer: null, tslot: 0, saves: {}, ok: {}, busy: {}, next: {}, last: {}, wiped: {}, s0: 0};
try { SLOT = Math.min(NSLOT, Math.max(1, +localStorage.getItem(SLOTKEY) || 1)); } catch (e) {}
function statusOf(o) { return gradeN(o) + ', ' + unitO(o).s; }
function summary(o) { if (!o) return null; return {name: o.name + ' ' + o.sur, age: o.age, date: dateOf(o.t), cash: o.cash, st: statusOf(o), cur: o.arm, savedAt: o.savedAt || 0, over: !!o.over}; }
function localRead(n) { try { const t = localStorage.getItem(SKEY(n)); return t ? ensure(JSON.parse(t)) : null; } catch (e) { return null; } }
function readSlot(n) { const a = localRead(n), b = CLOUD.saves[n] || null; if (a && b) return (b.savedAt || 0) > (a.savedAt || 0) ? b : a; return a || b; }
let SAVKO = 0;   // sauvegardes refusées d'affilée : on prévient, puis on le redit de temps en temps
function save() {
  if (!S) return; S.savedAt = Date.now(); const json = JSON.stringify(S);
  try { localStorage.setItem(SKEY(SLOT), json); if (SLOT < 4) localStorage.setItem(SLOTKEY, String(SLOT)); SAVKO = 0; } catch (e) { if (!CLOUD.ok[SLOT] && SAVKO++ % 8 === 0) toast('Mémoire du navigateur pleine ou bloquée : va dans « Moi » et copie un code de sauvegarde'); }
  CLOUD.saves[SLOT] = null;
  if (CLOUD.ok[SLOT]) { CLOUD.wiped[SLOT] = null; clearTimeout(CLOUD.timer); const slot = CLOUD.tslot = SLOT; CLOUD.timer = setTimeout(() => { CLOUD.tslot = 0; cloudWrite(slot, json); }, 1200); }
}
const cdoc = n => CLOUD.db.doc('data/users/' + CLOUD.id + '/slot' + n);
const cdel = n => { CLOUD.last[n] = null; try { cdoc(n).delete().catch(() => {}); } catch (e) {} };
// une seule écriture à la fois par emplacement ; la dernière version demandée passe ensuite
function cloudWrite(n, json, again) {
  if (!CLOUD.db || !CLOUD.ok[n] || CLOUD.last[n] === json) return;
  if (CLOUD.busy[n]) { CLOUD.next[n] = json; return; }
  CLOUD.busy[n] = 1;
  pack(json).then(b => cdoc(n).set(b)).then(() => { CLOUD.last[n] = json; CLOUD.state = 'on'; }, e => {
    CLOUD.state = 'err'; if (!again && !CLOUD.next[n] && !(e && /invalid|quota/.test(e.code))) setTimeout(() => { if (!CLOUD.busy[n] && !CLOUD.next[n] && !CLOUD.wiped[n]) cloudWrite(n, json, 1); }, 2500 + Math.random() * 2500);
  }).then(() => { CLOUD.busy[n] = 0; const x = CLOUD.next[n]; CLOUD.next[n] = null; if (x === 'DEL') cdel(n); else if (x) cloudWrite(n, x); });
}
function wipeSlot(n) {
  const o = readSlot(n); try { localStorage.removeItem(SKEY(n)); } catch (e) {}
  CLOUD.saves[n] = null; CLOUD.next[n] = null; if (o) CLOUD.wiped[n] = o.gid; if (CLOUD.tslot === n) clearTimeout(CLOUD.timer);
  if (CLOUD.ok[n]) { if (CLOUD.busy[n]) CLOUD.next[n] = 'DEL'; else cdel(n); }
}
// compressé quand le navigateur sait faire : une longue partie prend trois fois moins de place
async function pack(json) {
  const t = Date.now(); if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return {json, t};
  try {
    const b = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let x = '';
    for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    return {z: btoa(x), t};
  } catch (e) { return {json, t}; }
}
async function unpack(d) {
  if (d.json) return ensure(JSON.parse(d.json));
  const x = atob(d.z), b = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i);
  return ensure(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()));
}
const enc64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
// un code collé vient de quelqu'un d'autre : on n'y laisse passer aucune balise
const clean = o => typeof o === 'string' ? o.replace(/[<>"`]/g, '') : Array.isArray(o) ? o.map(clean) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [clean(k), clean(v)])) : o;
function dec64(c) { try { return clean(JSON.parse(decodeURIComponent(escape(atob(String(c).replace(/\s+/g, '')))))); } catch (e) { return null; } }
const exportCode = () => enc64(S), importCode = c => ensure(dec64(c));