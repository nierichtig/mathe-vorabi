// Prüft js/probeabi-daten.js: Aufbau (BE-Summen, Kurzfassung, Kriterien, IDs), rechnet jede Zahl unabhängig nach
// und setzt mit KaTeX jede Formel.
// Aufruf: node werkzeuge/probeabi-test.js   (KaTeX: KATEX_PFAD=/pfad/node_modules/katex davor)
const path = require("path");
const P = require(path.join(__dirname, "..", "js", "probeabi-daten.js"));
const Formel = require(path.join(__dirname, "..", "js", "formel.js"));
global.window = {};
require(path.join(__dirname, "..", "js", "lernpfad-daten.js"));
const EINHEITEN = new Set(window.LERNPFAD.flatMap((a) => a.einheiten.map((e) => e.id)));

let fehler = 0;
function pruefe(ok, text) { if (!ok) { fehler++; console.log("FEHLER: " + text); } }
const summe = (l, f) => l.reduce((s, x) => s + f(x), 0);

// ---------- Rechenhilfen ----------
const { sqrt, exp, log, PI, sin, cos, acos, asin, abs } = Math;
const grad = (x) => x * 180 / PI;
function integral(f, a, b, n = 4000) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
function null0(f, a, b) { let fa = f(a); if (fa * f(b) > 0) throw new Error("kein Vorzeichenwechsel"); for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if ((f(m) > 0) === (fa > 0)) a = m; else b = m; } return (a + b) / 2; }
const abl = (f, h = 1e-5) => (x) => (f(x + h) - f(x - h)) / (2 * h);
const abl2 = (f, h = 1e-3) => (x) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const dot = (a, b) => summe(a.map((x, i) => x * b[i]), (x) => x);
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const plus = (a, b, t = 1) => a.map((x, i) => x + t * b[i]);
const minus = (a, b) => plus(a, b, -1);
const len = (a) => sqrt(dot(a, a));
function pdf(n, p, k) { let l = 0; for (let i = 1; i <= k; i++) l += log((n - k + i) / i); return exp(l + k * log(p) + (n - k) * log(1 - p)); }
function cdf(n, p, a, b) { let s = 0; for (let k = a; k <= b; k++) s += pdf(n, p, k); return s; }
const norm = (a, b, m, s) => integral((x) => exp(-((x - m) ** 2) / (2 * s * s)) / (s * sqrt(2 * PI)), a, b);
const invNorm = (p, m, s) => null0((x) => norm(m - 12 * s, x, m, s) - p, m - 8 * s, m + 8 * s);
const term = (s) => (x) => Formel.wert(Formel.lesen(s), x);

// ---------- Unabhängig gerechnete Lösungen: Schlüssel "<prüfung>.<teilaufgabe>" ----------
const z = (t) => 20 * t * exp(-0.25 * t);
const sol = (t) => 0.005 * t * t * (12 - t) ** 2;
const hafen = (t) => 3 + 1.5 * sin(PI / 6 * t);
const welle = (x) => 2 * x * x * exp(-x);
const S = [3, 3, 4], B = [6, 0, 0], BS = minus(S, B);
const D1 = (t) => [6 * t, 50 + 2 * t, 20 + 3 * t], D2 = (t) => [80 - 2 * t, 10 + 6 * t, 66 - 3 * t];
const dAbst = (t) => len(minus(D2(t), D1(t)));
const tD = null0(abl(dAbst), 1, 20);
const PQ = [-6, 2, 1], PR = [-4, 0, 2];
const kiGrenze = (vz) => null0((p) => vz * (0.064 - p) - 1.96 * sqrt(p * (1 - p) / 500), ...(vz > 0 ? [0.001, 0.063] : [0.065, 0.3]));
let nStart = 1; while (1 - 0.85 ** nStart < 0.99) nStart++;
let nBike = 10; while (1 - cdf(nBike, 0.35, 0, 9) < 0.9) nBike++;
const sPyr = -dot(minus(B, [0, 0, 0]), BS) / dot(BS, BS);

const SOLL = {
  "p1.a1b": [integral((x) => x ** 3 - 3 * x * x + 4, -1, 2)],
  "p1.a2a": [null0((x) => (4 - 2 * x) * exp(x), 1, 3)],
  "p1.a2b": [abl((x) => (4 - 2 * x) * exp(x))],
  "p1.a2c": [null0(abl2((x) => (4 - 2 * x) * exp(x)), -1, 1.1), 4],
  "p1.a3b": plus([4, 3, 1], [1, -2, 2]),
  "p1.a4a": [4 / 10 * 6 / 9 + 6 / 10 * 4 / 9],
  "p1.a4b": [null0((b) => (3 / (3 + b)) ** 2 - 1 / 16, 1, 50)],
  "p1.w1a": [(a) => a * a - 2 * a * a + a],
  "p1.w1b": [0.5, 0.25],
  "p1.w2b": [null0((k) => integral((x) => 2 * x * exp(x * x), 0, k) - 3, 0.1, 2)],
  "p1.w3a": [6 / len([2, 1, 2])],
  "p1.w3b": [2, 1, 2].map((x) => 2 * 6 / 9 * x),
  "p1.w4a": [null0((a) => dot([a, 1, 2], [2, -4, 1]), -9, 9)],
  "p1.w4b": [null0((a) => dot(minus([3, 5, 3], [1, 0, 2]), kreuz([a, 1, 2], [2, -4, 1])), -9, 9)],
  "p1.w5a": [(p) => pdf(3, p, 2)],
  "p1.w5b": [null0(abl((p) => pdf(3, p, 2)), 0.3, 0.9)],
  "p1.w6a": [1 - 0.25 - 0.5, 1.5 - 4 * 0.25],
  "p1.w6b": [2 * 0.25 * 0.25],
  "p1.b1a": [null0(abl(z), 1, 10), z(null0(abl(z), 1, 10))],
  "p1.b1c": [null0(abl2(z), 5, 12), abl(z)(8)],
  "p1.b1d": [null0((t) => z(t) - 20, 0.1, 4), null0((t) => z(t) - 20, 4, 20)],
  "p1.b1f": [50 + integral(z, 0, 12)],
  "p1.b1g": [null0((t) => 50 + integral(z, 0, t) - 350, 5, 40)],
  "p1.b1h": [null0((k) => abl((t) => 20 * t * exp(-k * t))(5), 0.05, 1)],
  "p1.b1i": [null0((k) => integral((t) => 20 * t * exp(-k * t), 0, 200) - 125, 0.2, 1)],
  "p1.b1j": [(x) => 4 * (1 - 3 * (x / 6) ** 2 + 2 * (x / 6) ** 3)],
  "p1.b1k": [grad(Math.atan(abs(abl((x) => 4 * (1 - 3 * (x / 6) ** 2 + 2 * (x / 6) ** 3))(3))))],
  "p1.b2a": [36 * 4 / 3],
  "p1.b2b": (() => { const n = kreuz([0, 6, 0], BS), f = 4 / n[0]; return [n[1] * f, n[2] * f, dot(n, B) * f]; })(),
  "p1.b2c": [grad(acos(3 / 5))],
  "p1.b2d": [4 * len(kreuz([0, 6, 0], BS)) / 2],
  "p1.b2e": [abs(dot([4, 0, 3], [3, 3, 0]) - 24) / 5],
  "p1.b2f": [null0((r) => abs(dot([4, 0, 3], [3, 3, r]) - 24) / 5 - r, 0.1, 3.9)],
  "p1.b2g": plus(S, [1, 2, -2], 2),
  "p1.b2h": plus(B, BS, sPyr),
  "p1.b3a": [pdf(50, 0.85, 43)],
  "p1.b3b": [cdf(50, 0.85, 40, 50)],
  "p1.b3c": [nStart],
  "p1.b3d": [340, sqrt(400 * 0.85 * 0.15), cdf(400, 0.85, 333, 347)],
  "p1.b3e": [norm(20, 28, 24, 3)],
  "p1.b3f": [invNorm(0.9, 24, 3)],
  "p1.b3g": [null0((p) => 0.6 * 0.9 + 0.4 * p - 0.85, 0, 1)],
  "p1.b3h": [0.06 / 0.15],

  "p2.a1a": [-sqrt(8), 0, sqrt(8)],
  "p2.a1b": [(x) => { const f = (u) => u ** 4 / 4 - 2 * u * u; return f(1) + abl(f)(1) * (x - 1); }],
  "p2.a2a": [integral((x) => 2 / x + 2 * x, 1, Math.E)],
  "p2.a2b": [null0((k) => integral((x) => 2 / x, 1, k) - 6, 2, 50)],
  "p2.a3a": plus([1, 2, 3], [2, -1, 2], 1),
  "p2.a4a": [0.3 * 2 + 0.2 * 5 - 2],
  "p2.a4b": [(2 - 0.6) / 0.2],
  "p2.w1a": [(x) => x * exp(-1)],
  "p2.w1b": [null0((k) => (1 / k) * exp(-1) - 1, 0.1, 3)],
  "p2.w2a": [PI * integral((x) => 4 * x, 0, 3)],
  "p2.w2b": [null0((c) => integral((x) => 4 * x, 0, c) - integral((x) => 4 * x, c, 3), 0.1, 2.9)],
  "p2.w4a": [null0((a) => 3 * a + 2 - a - 4, -9, 9)],
  "p2.w5a": [12 / (1 - 9 / 12), 1 - 9 / 12],
  "p2.w5b": [(() => { let k = 0; while (abs(pdf(48, 0.75, k) - pdf(48, 0.25, 10)) > 1e-12) k++; return k; })()],
  "p2.w6a": [null0((b) => 0.4 + b - 0.4 * b - 0.7, 0, 1)],
  "p2.w6b": [0.4 * 0.5 + 0.6 * 0.5],
  "p2.b1b": [null0(abl(sol), 3, 9), sol(6)],
  "p2.b1c": [null0(abl2(sol), 1, 5), abl(sol)(6 - sqrt(12))],
  "p2.b1d": [integral(sol, 0, 12)],
  "p2.b1e": [null0((t) => sol(t) - 4, 0, 6), null0((t) => sol(t) - 4, 6, 12)],
  "p2.b1f": [integral(sol, 0, 12) / 12],
  "p2.b1g": [integral((t) => sol(t) - 2, null0((t) => sol(t) - 2, 0, 6), null0((t) => sol(t) - 2, 6, 12))],
  "p2.b1h": [null0((k) => 20 + 30 * exp(-10 * k) - 38, 0, 1)],
  "p2.b1i": [null0((t) => 20 + 30 * exp(-0.0511 * t) - 25, 0, 100)],
  "p2.b1j": [abl((t) => 20 + 30 * exp(-0.0511 * t))(0)],
  "p2.b1k": [50 / integral((t) => t * t * (12 - t) ** 2, 0, 12)],
  "p2.b2a": [len([6, 2, 3]), len([6, 2, 3]) * 3.6],
  "p2.b2b": [30, len(minus(D1(30), D1(0)))],
  "p2.b2c": [grad(asin(3 / 7))],
  "p2.b2e": [tD, dAbst(tD)],
  "p2.b2f": D2(null0((t) => dot([1, -2, 6], D2(t)) - 8, 0, 50)),
  "p2.b2g": [grad(asin(abs(dot([-2, 6, -3], [1, -2, 6])) / (7 * len([1, -2, 6]))))],
  "p2.b3a": [cdf(200, 0.04, 0, 8)],
  "p2.b3b": [cdf(200, 0.04, 5, 12)],
  "p2.b3c": [0.96 ** 9 * 0.04],
  "p2.b3d": [0.04 * 0.98 + 0.96 * 0.03],
  "p2.b3e": [0.04 * 0.98 / (0.04 * 0.98 + 0.96 * 0.03)],
  "p2.b3f": [kiGrenze(1), kiGrenze(-1)],
  "p2.b3h": [1.96 ** 2 * 0.25 / 0.02 ** 2],

  "p3.a1a": [null0(abl((x) => x ** 3 - 6 * x * x + 9 * x), 0, 2), 4],
  "p3.a1b": [2, 8 - 24 + 18],
  "p3.a2a": [null0((x) => exp(2 * x) - 4 * exp(x), 0, 3)],
  "p3.a2b": [null0(abl((x) => exp(2 * x) - 4 * exp(x)), 0, 2), -4],
  "p3.a3a": (() => { const n = kreuz([-3, 3, 0], [-3, 0, 1.5]), f = 1 / n[0]; return [n[1] * f, n[2] * f, 3 * n[0] * f]; })(),
  "p3.a3b": plus([2, 2, 4], [1, 1, 2], null0((t) => dot([1, 1, 2], plus([2, 2, 4], [1, 1, 2], t)) - 3, -9, 9)),
  "p3.a4a": [1 - 2 * 0.2],
  "p3.a4b": [1 - 0.8 ** 3],
  "p3.w1a": [(x) => 2 * x * (12 - x * x)],
  "p3.w1b": [(() => { const A = (x) => 2 * x * (12 - x * x); return A(null0(abl(A), 1, 3)); })()],
  "p3.w2a": [integral((x) => 3 * x - x * x, 0, 3)],
  "p3.w2b": [null0((a) => integral((x) => a * x - x * x, 0, a) - 36, 1, 20)],
  "p3.w3a": plus([1, 0, 1], [2, 1, 2], dot([3, 6, 3], [2, 1, 2]) / 9),
  "p3.w3b": plus([4, 6, 4], minus([5, 2, 5], [4, 6, 4]), 2),
  "p3.w4a": [null0((t) => dot([1, 2, t], kreuz([2, 1, 1], [4, 5, 3])), -9, 9)],
  "p3.w4b": [2, 1],
  "p3.w5a": [48 / 120],
  "p3.w5b": [3 / 10],
  "p3.w6a": [1 / integral((x) => x * (2 - x), 0, 2)],
  "p3.w6b": [integral((x) => 0.75 * x * (2 - x), 0, 1)],
  "p3.b1a": [hafen(3), hafen(9)],
  "p3.b1b": [2 * PI / (PI / 6), null0(abl(hafen), 1, 5)],
  "p3.b1c": [null0((t) => hafen(t) - 4, 0, 3), null0((t) => hafen(t) - 4, 3, 6)],
  "p3.b1d": [abl(hafen)(0)],
  "p3.b1e": [integral(hafen, 0, 6) / 6],
  "p3.b1f": [null0(abl(welle), 1, 3), welle(2)],
  "p3.b1g": [null0(abl2(welle), 0.1, 2), null0(abl2(welle), 2, 6)],
  "p3.b1i": [integral(welle, 0, 6)],
  "p3.b1j": [null0((x) => abl(welle)(x) - welle(x) / x, 0.2, 3), welle(1)],
  "p3.b1k": [integral(welle, 0, 60, 20000)],
  "p3.b2a": (() => { const n = kreuz(PQ, PR), f = 1 / n[0]; return [n[1] * f, n[2] * f, dot(n, [6, 1, 2]) * f]; })(),
  "p3.b2b": [len(kreuz(PQ, PR)) / 2],
  "p3.b2c": [grad(acos(dot(PQ, PR) / len(PQ) / len(PR)))],
  "p3.b2d": [grad(acos(2 / 3))],
  "p3.b2e": [abs(dot([1, 2, 2], [4, 6, 7]) - 12) / 3],
  "p3.b2f": plus([4, 6, 7], [1, 2, 2], -(dot([1, 2, 2], [4, 6, 7]) - 12) / 9),
  "p3.b2h": plus([0, 3, 3], [1, 1, -1], 3),
  "p3.b2i": [abs(dot(kreuz(PQ, PR), minus([4, 6, 7], [6, 1, 2]))) / 6],
  "p3.b3a": [pdf(80, 0.35, 30)],
  "p3.b3b": [cdf(80, 0.35, 26, 80)],
  "p3.b3c": [350 - 1.96 * sqrt(227.5), 350 + 1.96 * sqrt(227.5)],
  "p3.b3d": [nBike],
  "p3.b3e": [1 - norm(4.5 - 6, 5.4, 4.5, 0.6)],
  "p3.b3f": [invNorm(0.1, 4.5, 0.6), invNorm(0.9, 4.5, 0.6)],
  "p3.b3g": [null0((s) => norm(90 - 12 * s, 75, 90, s) - 0.05, 3, 30)],
  "p3.b3h": [2 * 0.0668 * 0.9332]
};

// ---------- Prüfen ----------
let zahlen = 0, teile = 0;
for (const p of P.pruefungen) {
  const be = (l) => summe(l, (a) => summe(a.teile, (t) => t.be));
  pruefe(p.a.length === 4 && p.a.every((a) => be([a]) === 5), p.id + ": Pflichtaufgaben");
  pruefe(p.wahl.length === 6 && p.wahl.every((a) => be([a]) === 5), p.id + ": Wahlaufgaben");
  pruefe(["analysis", "geometrie", "stochastik"].every((g) => p.wahl.filter((a) => a.gebiet === g).length === 2), p.id + ": je zwei Wahlaufgaben pro Gebiet");
  pruefe(be(p.b) === 70 && be([p.b[0]]) === 30 && be([p.b[1]]) === 20 && be([p.b[2]]) === 20, p.id + ": Teil B " + p.b.map((a) => be([a])));
  const alle = p.a.concat(p.wahl, p.b);
  const kurz = alle.flatMap((a) => a.teile.filter((t) => t.kurz).map((t) => ({ a, t })));
  pruefe(summe(kurz, (x) => x.t.be) === 20, p.id + ": Kurzfassung " + summe(kurz, (x) => x.t.be));
  pruefe(new Set(kurz.map((x) => x.a.gebiet)).size === 3, p.id + ": Kurzfassung ohne alle Gebiete");
  for (const a of alle) for (const t of a.teile) {
    const key = p.id + "." + t.key;
    teile++;
    pruefe(EINHEITEN.has(t.einheit), key + ": Einheit " + t.einheit);
    pruefe(summe(t.kriterien, (k) => k[0]) === t.be, key + ": Kriterien ergeben nicht " + t.be);
    pruefe(t.kriterien.every((k) => k[2] == null || t.felder[k[2]]), key + ": Feldindex");
    pruefe(t.weg.length > 0, key + ": Lösungsweg fehlt");
    pruefe(/^[a-z0-9-]{1,64}:[0-9]{1,3}$/.test(t.kisteId), key + ": ID " + t.kisteId);
    if (!t.felder.length) { pruefe(!SOLL[key], key + ": unbenutzte Lösung"); continue; }
    const soll = SOLL[key];
    if (!soll) { pruefe(false, key + ": keine Vergleichsrechnung"); continue; }
    pruefe(soll.length === t.felder.length, key + ": Feldzahl");
    t.felder.forEach((f, i) => {
      zahlen++;
      if (f.art === "zahl") pruefe(abs(soll[i] - f.loesung) <= f.tol * 0.5, key + ` Feld ${i}: ${f.loesung} statt ${soll[i]}`);
      else {
        const g = term(f.term);
        for (let k = 1; k < 8; k++) { const x = f.bereich[0] + (f.bereich[1] - f.bereich[0]) * k / 8; pruefe(abs(g(x) - soll[i](x)) < 1e-4, key + " Term bei " + x); }
      }
    });
  }
}
pruefe(P.notenpunkte(95, 100) === 15 && P.notenpunkte(94, 100) === 14 && P.notenpunkte(45, 100) === 5 && P.notenpunkte(9, 20) === 5 && P.notenpunkte(19, 100) === 0, "Notenschlüssel");

// ---------- KaTeX ----------
let formeln = 0;
if (process.env.KATEX_PFAD) {
  const katex = require(process.env.KATEX_PFAD);
  const texte = [];
  (function sammeln(x) { if (typeof x === "string") texte.push(x); else if (x && typeof x === "object") Object.values(x).forEach(sammeln); })(P.pruefungen);
  for (const s of texte) {
    pruefe((s.match(/\$/g) || []).length % 2 === 0, "ungerade Zahl $: " + s);
    for (const m of s.match(/\$[^$]+\$/g) || []) { formeln++; try { katex.renderToString(m.slice(1, -1), { throwOnError: true, strict: "ignore" }); } catch (e) { pruefe(false, m + " " + e.message); } }
  }
}
console.log(`${teile} Teilaufgaben, ${zahlen} Ergebnisse nachgerechnet, ${formeln} Formeln gesetzt, ${fehler} Fehler.`);
process.exit(fehler ? 1 : 0);
