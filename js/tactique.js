'use strict';
// ===================== LE COMBAT AU TOUR PAR TOUR : les règles, sans aucun affichage =====================
// Tout ce qui se passe est posé dans T.ev ; l'écran rejoue ensuite ces événements un par un.
const TW = 7, TH = 9;
let T0 = null;   // le combat en cours
const OBJ = {
  exo: {n: 'Exercice à blanc', d: 'Marque tous les adversaires en orange. Personne ne risque rien.', e: '🎯'},
  ass: {n: 'Prendre la position', d: 'Neutralise tous les ennemis.', e: '⚔️'},
  ten: {n: 'Tenir', d: 'Tiens six tours. Ils arrivent par vagues.', e: '🛡️'},
  sau: {n: 'Sauvetage', d: 'Rejoins l’otage, puis ramène-le sur la ligne verte, en bas.', e: '🚁'},
  sab: {n: 'Sabotage', d: 'Va poser la charge sur l’antenne, puis tiens deux tours.', e: '🧨'}
};
const cel = (T, x, y) => x < 0 || y < 0 || x >= TW || y >= TH ? null : T.g[y][x], at = (T, x, y) => T.U.find(u => !u.dn && !u.out && u.x === x && u.y === y);
const freeC = (T, x, y) => { const c = cel(T, x, y); return c && !c.t && !at(T, x, y); }, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), live = (T, s) => T.U.filter(u => u.s === s && !u.dn && !u.out && !u.civ);
const D4 = [[0, -1], [0, 1], [-1, 0], [1, 0]];

// les cases où l'on peut aller, avec le chemin pour y arriver
function reach(T, u, n) {
  const M = {}, k0 = u.x + ',' + u.y; M[k0] = {x: u.x, y: u.y, d: 0, pr: null}; let F = [M[k0]];
  while (F.length) { const N = []; for (const c of F) { if (c.d >= n) continue; for (const [a, b] of D4) { const x = c.x + a, y = c.y + b, k = x + ',' + y; const z = cel(T, x, y), w = M[k] || !z || z.t ? null : at(T, x, y); if (M[k] || !z || z.t || (w && w.s !== u.s)) continue; M[k] = {x, y, d: c.d + 1, pr: c, no: !!w}; N.push(M[k]); } } F = N; }
  for (const k in M) if (M[k].no) delete M[k]; return M;   // on passe entre les copains, on ne s'arrête pas dessus
}
const pathTo = c => { const P = []; while (c.pr) { P.unshift([c.x, c.y]); c = c.pr; } return P; };
// distances jusqu'à un point, en contournant les murs mais pas les gens
function field(T, gx0, gy0) { const D = {}; D[gx0 + ',' + gy0] = 0; let F = [[gx0, gy0]]; while (F.length) { const N = []; for (const [x, y] of F) for (const [a, b] of D4) { const c = cel(T, x + a, y + b), k = (x + a) + ',' + (y + b); if (!c || c.t || D[k] != null) continue; D[k] = D[x + ',' + y] + 1; N.push([x + a, y + b]); } F = N; } return D; }
function sees(T, a, b) { const d = dist(a, b), n = Math.ceil(d * 8); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, cx = Math.round(x), cy = Math.round(y); if ((cx === a.x && cy === a.y) || (cx === b.x && cy === b.y)) continue; const c = cel(T, cx, cy); if (c && c.t === 2 && Math.abs(x - cx) < 0.36 && Math.abs(y - cy) < 0.36) return false; } return true; }
// l'abri entre celui qui tire et celui qui se cache : 0, 1 (bas) ou 2 (haut)
function cover(T, f, t) { const dx = f.x - t.x, dy = f.y - t.y, L = []; if (Math.abs(dx) >= Math.abs(dy) * 0.5 && dx) L.push([Math.sign(dx), 0]); if (Math.abs(dy) >= Math.abs(dx) * 0.5 && dy) L.push([0, Math.sign(dy)]); let m = 0; for (const [a, b] of L) { if (t.x + a === f.x && t.y + b === f.y) continue; const c = cel(T, t.x + a, t.y + b); if (c && c.t > m) m = c.t; } return m; }
function hitP(T, u, t, from, o) {
  const f = from || u, d = dist(f, t), C = CLS[u.cls] || CLS.fus, cv = cover(T, f, t); let p = u.ac + C.ac;
  if (u.cls === 'pre') { if (d < 2.6) p -= 24; } else p -= Math.max(0, d - 3.5) * 5; if (d < 1.6 && u.cls !== 'pre') p += 14; p -= [0, 22, 36][cv]; if (t.hun) p -= cv ? 16 : 6; if (u.sup) p -= 22; if (o && o.ow) p -= 10; return Math.round(clamp(p, 5, 96));
}
const canShoot = (T, u, t, from) => dist(from || u, t) <= (u.cls === 'pre' ? 12 : 8.2) && sees(T, from || u, t);

function hurt(T, t, n, by, cr) {
  t.hp -= n; T.ev.push({k: 'dmg', id: t.id, n, hp: Math.max(0, t.hp), cr}); if (t.hp > 0) return; t.hp = 0; t.dn = 1; T.ev.push({k: 'down', id: t.id}); if (by && t.s === 'e') { by.k = (by.k || 0) + 1; T.kills++; }
}
function doShoot(T, u, t, o) {
  const p = hitP(T, u, t, null, o), w = chance(p / 100), C = CLS[u.cls] || CLS.fus, cr = w && chance(0.1 + (cover(T, u, t) ? 0 : 0.12)); u.f = t.x === u.x ? u.f : t.x < u.x ? -1 : 1; if (!o || !o.ow) { u.ap--; u.sh = 1; } T.shots[u.s === 'a' ? 0 : 1]++;
  T.ev.push({k: 'shot', id: u.id, to: t.id, w, p, ow: o && o.ow, sp: o && o.sup}); if (o && o.sup) { t.sup = 2; T.ev.push({k: 'sup', id: t.id}); } if (w) hurt(T, t, Math.max(1, ri(C.dm[0], C.dm[1]) + (cr ? 2 : 0) - (o && o.sup ? 2 : 0) - (u.s === 'e' && df().hp < 0 ? 1 : 0)), u, cr); return w;
}
function doMove(T, u, P) {
  u.ap--; u.hun = 0; for (const [x, y] of P) { if (x !== u.x) u.f = x < u.x ? -1 : 1; u.x = x; u.y = y; T.ev.push({k: 'move', id: u.id, x, y}); if (u.civ) continue; for (const w of T.U) if (w.ow && !w.dn && !w.out && w.s !== u.s && canShoot(T, w, u) && dist(w, u) < 7) { w.ow = 0; T.ev.push({k: 'say', id: w.id, t: 'Halte !'}); doShoot(T, w, u, {ow: 1}); if (u.dn) return; } }
  after(T);
}
function doGren(T, u, x, y) { u.ap--; u.gr--; T.ev.push({k: 'gren', id: u.id, x, y}); for (const t of T.U.slice()) if (!t.dn && !t.out && !t.cap && Math.abs(t.x - x) <= 1 && Math.abs(t.y - y) <= 1) hurt(T, t, t.x === x && t.y === y ? 5 : 3, u); for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) { const c = cel(T, i, j); if (c && c.t === 1 && !c.obj) { c.t = 0; T.ev.push({k: 'brk', x: i, y: j}); } } after(T); }
const doHeal = (T, u, t) => { u.ap--; u.sp--; const b = t.hp; t.hp = Math.min(t.mx, t.hp + 5); T.ev.push({k: 'heal', id: t.id, n: t.hp - b, hp: t.hp, by: u.id}); };
const doOrder = (T, u, t) => { u.ap--; u.cd = 3; t.ap = 2; t.sh = 0; t.fin = 0; T.ev.push({k: 'say', id: u.id, t: pick(['Bouge ! Bouge !', 'À toi, maintenant !', 'Couvre-moi !'])}); T.ev.push({k: 'ord', id: t.id}); };
const doWatch = (T, u) => { u.ap = 0; u.ow = 1; T.ev.push({k: 'ow', id: u.id}); }, doHun = (T, u) => { u.ap = 0; u.hun = 1; T.ev.push({k: 'hun', id: u.id}); };
const nearObj = (T, u) => T.ob === 'sab' && !T.pl && Math.abs(u.x - T.tg.x) + Math.abs(u.y - T.tg.y) === 1;
function doPlant(T, u) { u.ap--; T.pl = T.n + 2; T.ev.push({k: 'plant', id: u.id, x: T.tg.x, y: T.tg.y}); spawn(T, 2); }

// libérer l'otage, vérifier la fin
function after(T) {
  const c = T.U.find(u => u.civ); if (c && c.cap && !c.out && live(T, 'a').some(u => Math.abs(u.x - c.x) <= 1 && Math.abs(u.y - c.y) <= 1)) { c.cap = 0; c.ap = 2; T.ev.push({k: 'say', id: c.id, t: 'Enfin !'}); T.ev.push({k: 'free', id: c.id}); }
  check(T);
}
function check(T) {
  if (T.over) return; const A = live(T, 'a').length, E = live(T, 'e').length, c = T.U.find(u => u.civ), end = w => { T.over = w ? 1 : -1; T.ev.push({k: 'end', w}); };
  if (!A) return end(0); if (T.ob === 'sau') { if (c.dn) return end(0); if (!c.cap && c.y === TH - 1) return end(1); return; } if ((T.ob === 'ass' || T.ob === 'exo') && !E) return end(1); if (T.ob === 'ten' && !E && T.n >= 5) return end(1);
}
function spawn(T, n) { const X = shuf([...Array(TW)].map((_, i) => i)).filter(x => freeC(T, x, 0)).slice(0, n); for (const x of X) { const u = mkFoe(T, x, 0); T.U.push(u); T.ev.push({k: 'spawn', id: u.id}); } }
function mkFoe(T, x, y, cls) { const l = T.o.lvl, D = df(), c = cls || pick(l > 3 ? ['fus', 'fus', 'mit', 'pre', 'sap'] : l > 1 ? ['fus', 'fus', 'fus', 'mit', 'pre'] : ['fus', 'fus', 'fus', 'mit']); const hp = Math.max(3, Math.round(4.4 + l * 0.55 + D.hp + (c === 'mit' ? 1 : c === 'pre' ? -1 : 0))); return {id: 'e' + (++T.uid), s: 'e', n: 'Ennemi', cls: c, x, y, hp, mx: hp, ac: 55 + l * 2 + D.ai, ap: 0, gr: l > 2 && chance(0.3) ? 1 : 0, f: 1, z: ri(0, 5)}; }

// ---------- Fin du tour, tour des ennemis ----------
function foeTurn(T) {
  for (const u of T.U) if (u.s === 'a') { if (u.sup) u.sup--; } else { u.ap = 2; u.ow = 0; u.hun = 0; u.sh = 0; }
  T.ev.push({k: 'turn', s: 'e'}); for (const u of live(T, 'e')) { if (u.dn || T.over) continue; think(T, u); if (u.sup) u.sup--; } if (!T.over) nextTurn(T);
}
function nextTurn(T) {
  T.n++; if (T.pl && T.n > T.pl) { T.ev.push({k: 'boom', x: T.tg.x, y: T.tg.y}); T.over = 1; T.ev.push({k: 'end', w: 1}); return; } if (T.ob === 'ten' && T.n > 6) { T.over = 1; T.ev.push({k: 'end', w: 1}); return; } if (T.ob === 'ten' && (T.n === 2 || T.n === 4 || (T.n === 5 && T.o.lvl > 3))) spawn(T, T.o.lvl > 4 && T.n !== 4 ? 3 : 2);
  if (T.n > 16) { T.over = -1; T.ev.push({k: 'end', w: 0, late: 1}); return; } for (const u of T.U) if (u.s === 'a' && !u.cap) { u.ap = 2; u.ow = 0; u.hun = 0; u.sh = 0; u.fin = 0; if (u.cd) u.cd--; } T.ev.push({k: 'turn', s: 'a'}); check(T);
}
// une tête pour tout le monde : l'ennemi, et ta section quand tu laisses faire
function think(T, u) {
  const foe = u.s === 'e' ? 'a' : 'e'; let goal = null, w = 0; if (u.s === 'a') {
    const c = T.U.find(x => x.civ), C = live(T, 'a'); if (T.ob === 'sau' && c.cap && C[0] === u) { goal = field(T, c.x, c.y); w = 11; } if (T.ob === 'sab' && !T.pl && C[0] === u) { if (nearObj(T, u)) { doPlant(T, u); } else { const n = D4.map(([a, b]) => [T.tg.x + a, T.tg.y + b]).filter(([x, y]) => freeC(T, x, y)); if (n.length) { goal = field(T, n[0][0], n[0][1]); w = 12; } } }
    if (u.cls === 'inf' && u.sp && u.ap) { const h = C.filter(x => x.mx - x.hp >= 4 && dist(x, u) < 2.3)[0]; if (h) doHeal(T, u, h); }
  }
  const E = live(T, foe); if (!E.length) { if (goal) goTo(T, u, goal); return; }
  while (u.ap > 0 && !u.dn && !T.over) {
    const F = live(T, foe); if (!F.length) break; const best = f => { let b = null; for (const t of F) if (canShoot(T, u, t, f)) { const p = hitP(T, u, t, f) + (t.hp <= 3 ? 14 : 0) + (t.sup ? -4 : 0); if (!b || p > b.p) b = {t, p}; } return b; };
    const threat = f => { let s = 0; const g = Object.assign({}, u, {x: f.x, y: f.y, hun: 0}); for (const t of F) if (canShoot(T, t, g)) s += hitP(T, t, g); return s; }, near = f => Math.min(...F.map(t => dist(f, t)));
    if (u.gr && u.s === 'e' && chance(0.4)) { let g = null; for (const t of F) if (dist(u, t) <= 4.3 && dist(u, t) > 1.9) { const n = F.filter(z => Math.abs(z.x - t.x) <= 1 && Math.abs(z.y - t.y) <= 1).length; if (n > 1) g = t; } if (g) { doGren(T, u, g.x, g.y); continue; } } if (u.gr && u.s === 'a') { const g = F.find(t => dist(u, t) <= 4.3 && dist(u, t) > 1.9 && (cover(T, u, t) || F.filter(z => z !== t && Math.abs(z.x - t.x) <= 1 && Math.abs(z.y - t.y) <= 1).length) && !T.U.some(z => z.s === 'a' && !z.dn && Math.abs(z.x - t.x) <= 1 && Math.abs(z.y - t.y) <= 1)); if (g) { doGren(T, u, g.x, g.y); continue; } }
    const here = best(u), sc = (f, b) => (b && !u.sh ? b.p : 0) - threat(f) * 0.42 - (b ? 0 : near(f) * 7) - (goal ? (goal[f.x + ',' + f.y] == null ? 30 : goal[f.x + ',' + f.y]) * w : 0) + (u.z || 0) * 0.3; const s0 = sc(u, here); let mv = null, ms = s0 + (u.sh ? 4 : 7);
    if (u.ap > 0 && !(u.sup > 1 && u.s === 'e')) { const R = reach(T, u, CLS[u.cls].mv); for (const k in R) { const c = R[k]; if (!c.d) continue; if (u.ap === 1 && !u.sh && here && !goal) continue; const v = sc(c, best(c)); if (v > ms) { ms = v; mv = c; } } }
    if (mv) { doMove(T, u, pathTo(mv)); continue; } if (here && !u.sh) { doShoot(T, u, here.t, u.cls === 'mit' && u.s === 'a' && here.p < 45 ? {sup: 1} : null); continue; } if (!u.sh) doWatch(T, u); else doHun(T, u);
  }
}
function goTo(T, u, g) { while (u.ap > 0 && !T.over) { const R = reach(T, u, CLS[u.cls].mv); let b = null; for (const k in R) if (g[k] != null && (!b || g[k] < g[b.x + ',' + b.y])) b = R[k]; if (!b || !b.d) break; doMove(T, u, pathTo(b)); } }
// l'otage marche vers la sortie quand on laisse faire
function autoTurn(T) { for (const u of live(T, 'a')) { if (T.over || u.dn) continue; think(T, u); } const c = T.U.find(u => u.civ); if (c && !c.cap && !T.over) { c.ap = 2; const r = [...Array(TW)].map((_, x) => x).filter(x => freeC(T, x, TH - 1)); let b = null; for (const x of r) { const f = field(T, x, TH - 1), d = f[c.x + ',' + c.y]; if (d != null && (!b || d < b.d)) b = {d, f}; } if (b) goTo(T, c, b.f); check(T); } if (!T.over) foeTurn(T); }

// ---------- Fabriquer le terrain ----------
function tacNew(o) {
  let T; for (let tr = 0; tr < 60; tr++) {
    T = {o, ob: o.ob, th: o.t, g: [], U: [], n: 1, ev: [], uid: 0, kills: 0, shots: [0, 0], over: 0, pl: 0}; for (let y = 0; y < TH; y++) T.g.push([...Array(TW)].map(() => ({t: 0, v: ri(0, 9)})));
    const put = (x, y, t) => { const c = cel(T, x, y); if (c && !c.t) { c.t = t; c.k = ri(0, 2); } }, X = () => ri(0, TW - 1);
    for (const y of [6, 6, 5, 4, 4, 3, 2, 2, 1]) { const x = X(); put(x, y, 1); if (chance(0.42)) put(x + 1, y, 1); } for (const y of [5, 4, 3, 2]) if (chance(0.82)) put(X(), y, 2); if (o.t === 'vil') put(X(), 3, 2);
    if (o.ob === 'sab') { const x = ri(1, TW - 2); T.tg = {x, y: 1}; const c = cel(T, x, 1); c.t = 2; c.obj = 1; c.k = 9; } const Hx = ri(1, TW - 2); if (o.ob === 'sau') { cel(T, Hx, 1).t = 0; }
    const sx = shuf([1, 2, 3, 4, 5]), row = o.ob === 'ten' ? 6 : 8; for (let x = 0; x < TW; x++) { cel(T, x, 8).t = 0; cel(T, x, 7).t = 0; }
    if (o.ob === 'ten') { for (let x = 0; x < TW; x++) cel(T, x, 6).t = 0; for (const x of [1, 2, 4, 5]) { cel(T, x, 5).t = 1; cel(T, x, 5).k = 0; } }
    o.sq.slice(0, 5).forEach((u, i) => T.U.push(Object.assign(u, {s: 'a', x: [3, 1, 5, 2, 4][i], y: i < 3 ? row : row + (row === 8 ? -1 : 1), ap: 2, f: i % 2 ? -1 : 1})));
    if (o.ob === 'sau') T.U.push({id: 'civ', s: 'a', civ: 1, cap: 1, n: 'L’otage', cls: 'fus', x: Hx, y: 1, hp: 6, mx: 6, ac: 0, ap: 0, gr: 0, f: 1});
    const E = o.nf, spots = shuf([0, 1, 2, 3].flatMap(y => [...Array(TW)].map((_, x) => [x, y]))).filter(([x, y]) => freeC(T, x, y) && !(y === 3 && chance(0.6))).sort((a, b) => (cel(T, b[0], b[1] + 1) && cel(T, b[0], b[1] + 1).t ? 1 : 0) - (cel(T, a[0], a[1] + 1) && cel(T, a[0], a[1] + 1).t ? 1 : 0)); for (let i = 0; i < E && i < spots.length; i++) T.U.push(mkFoe(T, spots[i][0], spots[i][1], i === 0 ? 'fus' : null));
    const f = field(T, 3, 8), okk = T.U.every(u => f[u.x + ',' + u.y] != null) && (o.ob !== 'sab' || D4.some(([a, b]) => f[(T.tg.x + a) + ',' + (T.tg.y + b)] != null)); if (okk) break;
  }
  return T;
}
// ta section, prête à partir
function mkSquad(real, t) {
  const me0 = {id: 'me', n: S.name, cls: 'chef', hp: 10, ac: 52 + bon('ac', 0) + bonT(t) * 0.4 + S.sk.tir * 0.4 + (S.stgs.tireur ? 4 : 0) - (S.fat > 70 ? 6 : 0), gr: 1 + bon('gr', 0) + (S.stgs.commando ? 1 : 0), sp: 9, cd: 0}; me0.hp += Math.floor(S.sk.phy / 30) + bon('hp', 0); me0.mx = me0.hp;
  const L = squad().slice().sort((a, b) => (S.pickd && S.pickd[b.id] ? 1 : 0) - (S.pickd && S.pickd[a.id] ? 1 : 0) || b.rel + b.aim - a.rel - a.aim), seen = {}, A = L.filter(p => seen[p.cls] ? 0 : seen[p.cls] = 1), B = A.concat(L.filter(p => !A.includes(p))).slice(0, 4);
  const R = B.map(p => { const C = CLS[p.cls], h = C.hp + (p.tr === 'costaud' ? 2 : 0) + bon('hp', 0); return {id: p.id, n: p.n, cls: p.cls, hp: h, mx: h, ac: 50 + bon('ac', 0) + bonT(t) * 0.4 + p.aim * 0.42 + (S.coh - 45) * 0.08, gr: C.gr, sp: C.sp === 'soi' ? 2 + bon('soi', 0) : 9}; }); return [me0].concat(R);
}
const foesN = (ob, lvl, n) => Math.max(2, Math.round((ob === 'ten' ? 2.2 : ob === 'sau' || ob === 'sab' ? 2.9 : 3.1) + lvl * 0.52 + df().nb + (n - 5) * 0.7));
function tacRes(T) { const A = T.U.filter(u => u.s === 'a' && !u.civ), up = A.filter(u => !u.dn).length, w = T.over > 0; return {win: w, score: Math.round(w ? 58 + up / A.length * 30 + clamp(12 - T.n, 0, 12) : 8 + Math.min(30, T.kills * 6)), down: A.filter(u => u.dn).map(u => u.id), kills: T.kills, n: T.n, U: A, mk: (A.find(u => u.id === 'me') || {}).k || 0}; }
function tacAuto(o) { const T = tacNew(o); T.auto = 1; let g = 0; while (!T.over && g++ < 24) { T.ev = []; autoTurn(T); } if (!T.over) T.over = -1; return T; }
