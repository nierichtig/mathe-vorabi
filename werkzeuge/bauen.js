#!/usr/bin/env node
// Baut js/lernpfad-daten.js aus werkzeuge/inhalte/*.js und prüft die Inhalte.
// Aufruf: node werkzeuge/bauen.js   (KaTeX-Prüfung, wenn das Paket katex auffindbar ist,
// z. B. KATEX_PFAD=/pfad/zu/node_modules/katex)
"use strict";
const fs = require("fs");
const path = require("path");

const abschnitte = ["analysis", "integral", "geometrie", "stochastik"].map(function (n) {
  return require("./inhalte/" + n + ".js");
});

let katex = null;
try { katex = require(process.env.KATEX_PFAD || "katex"); } catch (e) {
  console.warn("Hinweis: katex nicht gefunden, LaTeX wird nicht geprüft.");
}

const fehler = [];
const ids = new Set();
const THEMEN = ["efunktion", "kurvendiskussion", "geometrie", "stochastik"];
let zaehler = { einheiten: 0, lektionen: 0, karten: 0, aufgaben: 0 };

function pruefeTex(text, wo) {
  if (typeof text !== "string" || !text.trim()) { fehler.push(wo + ": leerer Text"); return; }
  const teile = text.split(/(\$[^$]+\$)/);
  const dollar = teile.filter(function (t) { return !/^\$[^$]+\$$/.test(t); }).join("");
  if (dollar.includes("$")) fehler.push(wo + ": einzelnes $ in " + JSON.stringify(text));
  if (/[\u0000-\u0009\u000b-\u001f]/.test(text)) fehler.push(wo + ": Steuerzeichen (fehlender Backslash?) in " + JSON.stringify(text));
  teile.forEach(function (t) {
    if (/^\$[^$]+\$$/.test(t) && /(^|[^\\a-zA-Z])(infty|frac|tfrac|dfrac|sqrt|mid|cdot|binom|vec|ln|sin|cos|lim|int|approx|in|to|neq|leq|geq|pi|varphi|sigma|mu)(?![a-zA-Z])/.test(t.replace(/\\[a-zA-Z]+/g, " ")))
      fehler.push(wo + ": LaTeX-Befehl ohne Backslash? " + t);
  });
  if (!katex) return;
  teile.forEach(function (t) {
    if (/^\$[^$]+\$$/.test(t)) {
      try { katex.renderToString(t.slice(1, -1), { throwOnError: true, strict: "error" }); }
      catch (e) { fehler.push(wo + ": KaTeX " + e.message.split("\n")[0] + " in " + t); }
    }
  });
}
function pruefeFormel(tex, wo) {
  if (!katex) return;
  try { katex.renderToString(tex, { throwOnError: true, displayMode: true, strict: "error" }); }
  catch (e) { fehler.push(wo + ": KaTeX " + e.message.split("\n")[0] + " in " + tex); }
}
function pruefeAufgabe(a, wo) {
  zaehler.aufgaben++;
  pruefeTex(a.frage, wo + " frage");
  pruefeTex(a.weg, wo + " weg");
  if (a.typ === "mc") {
    if (!Array.isArray(a.optionen) || a.optionen.length < 2) fehler.push(wo + ": zu wenig Optionen");
    else {
      a.optionen.forEach(function (o, i) { pruefeTex(o, wo + " option " + i); });
      if (new Set(a.optionen).size !== a.optionen.length) fehler.push(wo + ": doppelte Option");
    }
    if (!(Number.isInteger(a.richtig) && a.richtig >= 0 && a.richtig < a.optionen.length)) fehler.push(wo + ": richtig ungültig");
  } else if (a.typ === "zahl") {
    if (!Number.isFinite(a.loesung)) fehler.push(wo + ": loesung keine Zahl");
    if (!(a.toleranz > 0)) fehler.push(wo + ": toleranz muss > 0 sein");
  } else fehler.push(wo + ": unbekannter typ " + a.typ);
}

abschnitte.forEach(function (ab) {
  if (ids.has(ab.id)) fehler.push("doppelte id " + ab.id); ids.add(ab.id);
  ab.einheiten.forEach(function (e) {
    zaehler.einheiten++;
    if (ids.has(e.id)) fehler.push("doppelte id " + e.id); ids.add(e.id);
    if (!THEMEN.includes(e.thema)) fehler.push(e.id + ": thema ungültig");
    e.lektionen.forEach(function (l, li) {
      zaehler.lektionen++;
      const wo = l.id;
      if (ids.has(l.id)) fehler.push("doppelte id " + l.id); ids.add(l.id);
      if (l.typ === "input") {
        if (!l.karten || !l.karten.length) fehler.push(wo + ": keine karten");
        (l.karten || []).forEach(function (k, ki) {
          zaehler.karten++;
          pruefeTex(k.titel, wo + " karte " + ki + " titel");
          pruefeTex(k.text, wo + " karte " + ki + " text");
          if (k.formel) pruefeFormel(k.formel, wo + " karte " + ki + " formel");
        });
      } else if (l.typ === "uebung" || l.typ === "test") {
        if (!l.aufgaben || l.aufgaben.length < 4) fehler.push(wo + ": zu wenig aufgaben");
        if (l.typ === "test" && li !== e.lektionen.length - 1) fehler.push(wo + ": test nicht am Ende");
      } else fehler.push(wo + ": unbekannter typ " + l.typ);
      (l.aufgaben || []).forEach(function (a, ai) { pruefeAufgabe(a, wo + " aufgabe " + ai); });
    });
  });
});

if (fehler.length) {
  console.error(fehler.length + " Fehler:\n" + fehler.join("\n"));
  process.exit(1);
}

const kopf = "// Erzeugt von werkzeuge/bauen.js aus werkzeuge/inhalte/*.js. Nicht von Hand bearbeiten.\n" +
  "// Inhalte: Merkteil Mathe Klasse 11 und 13, Lehrplan Thüringen 11/12. Mathe in $...$ (inline), karte.formel = Display-LaTeX.\n";
const ziel = path.join(__dirname, "..", "js", "lernpfad-daten.js");
fs.writeFileSync(ziel, kopf + "window.LERNPFAD = " + JSON.stringify(abschnitte, null, 1) + ";\n");
console.log("OK: " + JSON.stringify(zaehler) + " -> " + path.relative(process.cwd(), ziel));
