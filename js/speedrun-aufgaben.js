// Aufgaben für den Ableiten/Integrieren-Speedrun.
// window.SPEEDRUN_AUFGABEN.neu(art, stufe, ohne) -> { art, typ, f, loesung, bereich }
//   art: "ableiten" | "integrieren"; stufe 1..3; ohne = Typ der letzten Aufgabe (nicht direkt wiederholen)
//   f und loesung sind Terme in der Schreibweise von js/formel.js.
// In Node: module.exports (Test: node werkzeuge/speedrun-test.js).
(function () {
  "use strict";

  function zufall(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function ohne0(a, b) { let z; do { z = zufall(a, b); } while (z === 0); return z; }
  function wahl(liste) { return liste[Math.floor(Math.random() * liste.length)]; }
  function ggt(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }

  // Bruch z/n als Text, gekürzt.
  function bruch(z, n) {
    if (n < 0) { z = -z; n = -n; }
    const g = ggt(z, n);
    z /= g; n /= g;
    return { z: z, n: n };
  }
  function bText(b) { return b.n === 1 ? String(b.z) : b.z + "/" + b.n; }

  // Summand: Faktor (Zahl oder Bruch) mal Rumpf ("x^2", "e^(3x)", "" für Zahl).
  function glied(k, rumpf) {
    const b = typeof k === "number" ? { z: k, n: 1 } : k;
    if (b.z === 0) return null;
    if (!rumpf) return { neg: b.z < 0, text: bText({ z: Math.abs(b.z), n: b.n }) };
    const betrag = { z: Math.abs(b.z), n: b.n };
    const faktor = betrag.z === 1 && betrag.n === 1 ? "" : bText(betrag);
    return { neg: b.z < 0, text: faktor + (faktor && /^[0-9]/.test(rumpf) ? "*" : "") + rumpf };
  }
  function summe(glieder) {
    const g = glieder.filter(Boolean);
    if (!g.length) return "0";
    return g.map(function (x, i) { return (i === 0 ? (x.neg ? "-" : "") : (x.neg ? " - " : " + ")) + x.text; }).join("");
  }
  function xHoch(n) { return n === 0 ? "" : n === 1 ? "x" : "x^" + (n < 0 ? "(" + n + ")" : n); }
  // a*x + b als Text
  function linear(a, b) { return summe([glied(a, "x"), glied(b, "")]); }
  function kx(a) { return a === 1 ? "x" : a === -1 ? "-x" : a + "x"; }
  function eHoch(innen) { return innen === "x" ? "e^x" : "e^(" + innen + ")"; }

  const POS = [0.3, 3];

  // ---------- Ableiten ----------
  const ABLEITEN = [
    { typ: "polynom", stufe: 1, bau: function () {
      const n = zufall(3, 5), m = zufall(1, 2), a = ohne0(-5, 6), b = ohne0(-6, 6), c = zufall(-9, 9);
      return { f: summe([glied(a, xHoch(n)), glied(b, xHoch(m)), glied(c, "")]), loesung: summe([glied(a * n, xHoch(n - 1)), glied(b * m, xHoch(m - 1))]) };
    } },
    { typ: "e-plus-potenz", stufe: 1, bau: function () {
      const a = ohne0(-4, 5), b = ohne0(-5, 5), n = zufall(2, 4);
      return { f: summe([glied(a, "e^x"), glied(b, xHoch(n))]), loesung: summe([glied(a, "e^x"), glied(b * n, xHoch(n - 1))]) };
    } },
    { typ: "sin-cos", stufe: 1, bau: function () {
      const a = ohne0(-4, 4), b = ohne0(-4, 4);
      return { f: summe([glied(a, "sin(x)"), glied(b, "cos(x)")]), loesung: summe([glied(a, "cos(x)"), glied(-b, "sin(x)")]) };
    } },
    { typ: "e-linear", stufe: 2, bau: function () {
      const a = ohne0(-3, 4), k = ohne0(-3, 3), b = zufall(-2, 2);
      const innen = linear(a, b);
      return { f: summe([glied(k, eHoch(innen))]), loesung: summe([glied(k * a, eHoch(innen))]) };
    } },
    { typ: "trig-linear", stufe: 2, bau: function () {
      const a = zufall(2, 5), k = ohne0(-3, 3), sinus = Math.random() < 0.5;
      return sinus
        ? { f: summe([glied(k, "sin(" + a + "x)")]), loesung: summe([glied(k * a, "cos(" + a + "x)")]) }
        : { f: summe([glied(k, "cos(" + a + "x)")]), loesung: summe([glied(-k * a, "sin(" + a + "x)")]) };
    } },
    { typ: "kehrwert", stufe: 2, bau: function () {
      const n = zufall(1, 3), k = ohne0(-4, 5);
      return { f: (k < 0 ? "-" : "") + Math.abs(k) + "/" + xHoch(n), loesung: summe([glied(-k * n, "")]) + "/" + xHoch(n + 1), bereich: POS };
    } },
    { typ: "wurzel", stufe: 2, bau: function () {
      const k = ohne0(-3, 4) * 2;
      return { f: summe([glied(k, "sqrt(x)")]), loesung: summe([glied(k / 2, "")]) + "/sqrt(x)", bereich: POS };
    } },
    { typ: "klammer-potenz", stufe: 2, bau: function () {
      const a = ohne0(-3, 4), b = ohne0(-5, 5), n = zufall(2, 4);
      const innen = "(" + linear(a, b) + ")";
      return { f: innen + "^" + n, loesung: summe([glied(n * a, innen + (n - 1 === 1 ? "" : "^" + (n - 1)))]) };
    } },
    { typ: "ln-plus", stufe: 2, bau: function () {
      const k = ohne0(-4, 5), m = ohne0(-5, 5);
      return { f: summe([glied(k, "ln(x)"), glied(m, "x")]), loesung: summe([glied(k, "")]) + "/x" + (m < 0 ? " - " : " + ") + Math.abs(m), bereich: POS };
    } },
    { typ: "produkt-e-linear", stufe: 3, bau: function () {
      const a = ohne0(-3, 3), b = zufall(-4, 4), c = ohne0(-2, 3);
      const ex = eHoch(kx(c));
      // (ax+b) e^(cx) -> (c a x + a + c b) e^(cx)
      return { f: "(" + linear(a, b) + ")" + ex, loesung: "(" + linear(c * a, a + c * b) + ")" + ex };
    } },
    { typ: "produkt-potenz-e", stufe: 3, bau: function () {
      const n = zufall(2, 3), c = ohne0(-2, 2);
      const ex = eHoch(kx(c));
      return { f: xHoch(n) + ex, loesung: "(" + summe([glied(c, xHoch(n)), glied(n, xHoch(n - 1))]) + ")" + ex };
    } },
    { typ: "produkt-trig", stufe: 3, bau: function () {
      return Math.random() < 0.5
        ? { f: "x sin(x)", loesung: "sin(x) + x cos(x)" }
        : { f: "x cos(x)", loesung: "cos(x) - x sin(x)" };
    } },
    { typ: "kette-e-quadrat", stufe: 3, bau: function () {
      const a = zufall(-3, 3);
      const innen = summe([glied(1, "x^2"), glied(a, "x")]);
      return { f: eHoch(innen), loesung: "(" + linear(2, a) + ")" + eHoch(innen), bereich: [-1.5, 1.5] };
    } },
    { typ: "kette-ln", stufe: 3, bau: function () {
      const c = zufall(1, 6);
      return { f: "ln(x^2 + " + c + ")", loesung: "2x/(x^2 + " + c + ")" };
    } },
    { typ: "kette-wurzel", stufe: 3, bau: function () {
      const a = zufall(1, 4), b = zufall(1, 5);
      const innen = linear(a, b);
      return { f: "sqrt(" + innen + ")", loesung: a + "/(2sqrt(" + innen + "))", bereich: POS };
    } },
    { typ: "x-ln", stufe: 3, bau: function () {
      const k = zufall(1, 3);
      return { f: summe([glied(k, "x ln(x)")]), loesung: summe([glied(k, "ln(x)"), glied(k, "")]), bereich: POS };
    } },
    { typ: "quotient-e", stufe: 3, bau: function () {
      return { f: "e^x/x", loesung: "(x - 1)e^x/x^2", bereich: POS };
    } },
    { typ: "kette-sin-quadrat", stufe: 3, bau: function () {
      return Math.random() < 0.5
        ? { f: "sin(x^2)", loesung: "2x cos(x^2)" }
        : { f: "cos(x^2)", loesung: "-2x sin(x^2)" };
    } }
  ];

  // ---------- Integrieren (Stammfunktion) ----------
  const INTEGRIEREN = [
    { typ: "polynom", stufe: 1, bau: function () {
      // Stammfunktion mit ganzen Faktoren wählen, f ist ihre Ableitung.
      const p = ohne0(-3, 3), q = ohne0(-4, 4), r = zufall(-6, 6);
      return { f: summe([glied(3 * p, "x^2"), glied(2 * q, "x"), glied(r, "")]), loesung: summe([glied(p, "x^3"), glied(q, "x^2"), glied(r, "x")]) };
    } },
    { typ: "e-plus-zahl", stufe: 1, bau: function () {
      const a = ohne0(-4, 5), b = ohne0(-6, 6);
      return { f: summe([glied(a, "e^x"), glied(b, "")]), loesung: summe([glied(a, "e^x"), glied(b, "x")]) };
    } },
    { typ: "sin-cos", stufe: 1, bau: function () {
      const a = ohne0(-4, 5);
      return Math.random() < 0.5
        ? { f: summe([glied(a, "cos(x)")]), loesung: summe([glied(a, "sin(x)")]) }
        : { f: summe([glied(a, "sin(x)")]), loesung: summe([glied(-a, "cos(x)")]) };
    } },
    { typ: "potenz-bruch", stufe: 2, bau: function () {
      const n = zufall(2, 5), k = ohne0(-6, 8);
      return { f: summe([glied(k, xHoch(n))]), loesung: summe([glied(bruch(k, n + 1), xHoch(n + 1))]) };
    } },
    { typ: "e-linear", stufe: 2, bau: function () {
      const a = ohne0(-3, 4), b = zufall(-2, 2), k = wahl([a, 2 * a, 1, ohne0(-4, 4)]);
      const innen = linear(a, b);
      return { f: summe([glied(k, eHoch(innen))]), loesung: summe([glied(bruch(k, a), eHoch(innen))]) };
    } },
    { typ: "kehrwert", stufe: 2, bau: function () {
      const k = ohne0(-4, 5);
      return { f: k === 1 ? "1/x" : (k < 0 ? "-" : "") + Math.abs(k) + "/x", loesung: summe([glied(k, "ln(x)")]), bereich: POS };
    } },
    { typ: "kehrwert-quadrat", stufe: 2, bau: function () {
      const k = ohne0(-4, 6);
      return { f: (k < 0 ? "-" : "") + Math.abs(k) + "/x^2", loesung: summe([glied(-k, "")]) + "/x", bereich: POS };
    } },
    { typ: "wurzel", stufe: 2, bau: function () {
      const k = wahl([3, 6, -3, 9, 1, 2]);
      return { f: summe([glied(k, "sqrt(x)")]), loesung: summe([glied(bruch(2 * k, 3), "x^(3/2)")]), bereich: POS };
    } },
    { typ: "trig-linear", stufe: 2, bau: function () {
      const a = zufall(2, 4), k = wahl([a, 2 * a, 1, -a]);
      return Math.random() < 0.5
        ? { f: summe([glied(k, "cos(" + a + "x)")]), loesung: summe([glied(bruch(k, a), "sin(" + a + "x)")]) }
        : { f: summe([glied(k, "sin(" + a + "x)")]), loesung: summe([glied(bruch(-k, a), "cos(" + a + "x)")]) };
    } },
    { typ: "klammer-potenz", stufe: 3, bau: function () {
      const a = ohne0(-3, 3), b = ohne0(-4, 4), n = zufall(2, 4);
      const innen = "(" + linear(a, b) + ")";
      return { f: innen + "^" + n, loesung: summe([glied(bruch(1, a * (n + 1)), innen + "^" + (n + 1))]) };
    } },
    { typ: "x-e-quadrat", stufe: 3, bau: function () {
      const k = wahl([2, 4, 6, 1, -2]);
      return { f: summe([glied(k, "x e^(x^2)")]), loesung: summe([glied(bruch(k, 2), "e^(x^2)")]), bereich: [-1.5, 1.5] };
    } },
    { typ: "linear-kehrwert", stufe: 3, bau: function () {
      const a = zufall(2, 5), b = zufall(1, 5);
      return { f: "1/(" + linear(a, b) + ")", loesung: "1/" + a + " ln(" + linear(a, b) + ")", bereich: POS };
    } },
    { typ: "ln-kette", stufe: 3, bau: function () {
      const c = zufall(1, 6), k = wahl([1, 2, 3]);
      return { f: 2 * k + "x/(x^2 + " + c + ")", loesung: summe([glied(k, "ln(x^2 + " + c + ")")]) };
    } },
    { typ: "e-und-potenz", stufe: 3, bau: function () {
      const a = ohne0(-3, 3), n = zufall(1, 3), m = ohne0(-4, 4);
      return {
        f: summe([glied(1, eHoch(kx(a))), glied(m * (n + 1), xHoch(n))]),
        loesung: summe([glied(bruch(1, a), eHoch(kx(a))), glied(m, xHoch(n + 1))])
      };
    } },
    { typ: "partiell", stufe: 3, bau: function () {
      return Math.random() < 0.5
        ? { f: "x e^x", loesung: "(x - 1)e^x" }
        : { f: "x cos(x)", loesung: "x sin(x) + cos(x)" };
    } }
  ];

  const LISTEN = { ableiten: ABLEITEN, integrieren: INTEGRIEREN };

  function neu(art, stufe, ohne) {
    const liste = LISTEN[art];
    // Höhere Stufe: vor allem neue Typen, ab und zu ein leichterer dazwischen.
    let kandidaten = liste.filter(function (g) { return g.stufe === stufe || (stufe > 1 && g.stufe === stufe - 1 && Math.random() < 0.3); });
    kandidaten = kandidaten.filter(function (g) { return g.typ !== ohne; });
    if (!kandidaten.length) kandidaten = liste.filter(function (g) { return g.stufe <= stufe; });
    const g = wahl(kandidaten);
    const a = g.bau();
    return { art: art, typ: g.typ, stufe: g.stufe, f: a.f, loesung: a.loesung, bereich: a.bereich || [-2, 2] };
  }

  const SPEEDRUN_AUFGABEN = { neu: neu, ABLEITEN: ABLEITEN, INTEGRIEREN: INTEGRIEREN };
  if (typeof window !== "undefined") window.SPEEDRUN_AUFGABEN = SPEEDRUN_AUFGABEN;
  if (typeof module !== "undefined" && module.exports) module.exports = SPEEDRUN_AUFGABEN;
})();
