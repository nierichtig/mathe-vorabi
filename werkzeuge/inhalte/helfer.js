// Bausteine zum Schreiben der Lernpfad-Inhalte.
// Mathe in $...$ (inline). karte.formel ist Display-LaTeX ohne $.
// Tipp: Texte als String.raw-Template schreiben (r`...`), dann braucht LaTeX keine doppelten Backslashes.
const r = String.raw;

function mc(frage, optionen, richtig, weg) {
  return { typ: "mc", frage, optionen, richtig, weg };
}
function zahl(frage, loesung, toleranz, weg) {
  return { typ: "zahl", frage, loesung, toleranz, weg };
}
function karte(titel, text, formel) {
  const k = { titel, text };
  if (formel) k.formel = formel;
  return k;
}
function input(id, titel, karten, aufgaben) {
  const l = { id, titel, typ: "input", karten };
  if (aufgaben && aufgaben.length) l.aufgaben = aufgaben;
  return l;
}
function uebung(id, titel, aufgaben) {
  return { id, titel, typ: "uebung", aufgaben };
}
function test(id, aufgaben) {
  return { id, titel: "Einheitstest", typ: "test", aufgaben };
}
function einheit(id, titel, thema, ziel, quelle, lektionen) {
  return { id, titel, thema, ziel, quelle, lektionen };
}

module.exports = { r, mc, zahl, karte, input, uebung, test, einheit };
