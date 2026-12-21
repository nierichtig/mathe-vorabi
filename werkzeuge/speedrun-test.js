// Prüft die Speedrun-Aufgaben: f und Lösung lesbar, Lösung passt numerisch (Ableitung per Differenzenquotient).
// Aufruf: node werkzeuge/speedrun-test.js
"use strict";
const F = require("../js/formel.js");
const A = require("../js/speedrun-aufgaben.js");

let fehler = 0, geprueft = 0;
function ableitung(baum, x) { const h = 1e-5; return (F.wert(baum, x + h) - F.wert(baum, x - h)) / (2 * h); }

for (const art of ["ableiten", "integrieren"]) {
  const liste = art === "ableiten" ? A.ABLEITEN : A.INTEGRIEREN;
  for (const g of liste) {
    for (let i = 0; i < 300; i++) {
      const a = g.bau();
      const bereich = a.bereich || [-2, 2];
      let f, l;
      try { f = F.lesen(a.f); l = F.lesen(a.loesung); F.tex(f); F.tex(l); }
      catch (e) { fehler++; console.log("Nicht lesbar", art, g.typ, a.f, "|", a.loesung, e.message); break; }
      // Ableitung von (f bzw. Lösung) muss (Lösung bzw. f) sein.
      const stamm = art === "ableiten" ? f : l, abl = art === "ableiten" ? l : f;
      let ok = true, n = 0;
      for (let k = 0; k < 9; k++) {
        const x = bereich[0] + (bereich[1] - bereich[0]) * (k + 0.5) / 9;
        const soll = F.wert(abl, x), ist = ableitung(stamm, x);
        if (!isFinite(soll)) continue;
        n++;
        if (!(Math.abs(soll - ist) <= 1e-4 * (1 + Math.abs(soll)))) ok = false;
      }
      if (!ok || n < 6) { fehler++; console.log("Falsch", art, g.typ, a.f, "|", a.loesung); break; }
      // Die eigene Lösung muss als richtig erkannt werden.
      const pruef = art === "ableiten" ? F.gleich : F.stammGleich;
      if (!pruef(l, l, bereich)) { fehler++; console.log("Prüfung lehnt Lösung ab", art, g.typ, a.loesung); break; }
      geprueft++;
    }
  }
}
// Beispiele für Gleichwertigkeit
const faelle = [
  ["ableiten", "2(x+1)", "2x + 2", true],
  ["ableiten", "2x + 3", "2x + 2", false],
  ["ableiten", "6x e^(3x^2)", "6xe^(3x^2)", true],
  ["integrieren", "x^3 + 7", "x^3", true],
  ["integrieren", "x^3 + x", "x^3", false],
  ["integrieren", "ln|x|", "ln(x)", true],
  ["integrieren", "x sqrt(x)", "x^(3/2)", true],
  ["integrieren", "-1/2cos(2x) + C", "-1/2 cos(2x)", true]
];
for (const [art, nutzer, ref, soll] of faelle) {
  const pruef = art === "ableiten" ? F.gleich : F.stammGleich;
  const ist = pruef(F.lesen(nutzer), F.lesen(ref), [0.3, 3]);
  if (ist !== soll) { fehler++; console.log("Vergleich falsch:", art, nutzer, "vs", ref, "erwartet", soll); }
}
for (const art of ["ableiten", "integrieren"]) for (const s of [1, 2, 3]) {
  const a = A.neu(art, s);
  console.log(art, s, a.typ.padEnd(18), a.f.padEnd(28), "->", a.loesung);
}
console.log(fehler ? fehler + " Fehler" : "Alles gut", "(" + geprueft + " Aufgaben geprüft)");
process.exit(fehler ? 1 : 0);
