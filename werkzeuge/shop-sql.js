// Erzeugt die Katalog-Zeilen für supabase/08-gedankenstriche.sql aus js/shop-daten.js und js/karten-daten.js.
// Aufruf: node werkzeuge/shop-sql.js
const fs = require("fs");
const path = require("path");
global.window = {};
for (const f of ["shop-daten.js", "karten-daten.js", "videos-daten.js"]) {
  eval(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"));
}
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const artikel = window.SHOP_DATEN.artikel.map((a) => `  (${q(a.id)}, ${q(a.art)}, ${a.preis})`).join(",\n");
const karten = window.KARTEN.map((k) => `  (${q(k.id)}, ${k.s})`).join(",\n");
const thema = {};
global.window.LERNPFAD = null;
eval(fs.readFileSync(path.join(__dirname, "..", "js", "lernpfad-daten.js"), "utf8"));
window.LERNPFAD.forEach((a) => a.einheiten.forEach((e) => { thema[e.id] = e.thema; }));
const videos = Object.entries(window.VIDEOS).flatMap(([e, vs]) => vs.map((v) => {
  if (!thema[e]) throw new Error("Unbekannte Einheit " + e);
  return `  (${q(v.id)}, ${q(e)}, ${q(thema[e])}, ${v.sekunden})`;
})).join(",\n");
console.log("-- shop_artikel\n" + artikel + "\n\n-- karten_katalog\n" + karten + "\n\n-- videos\n" + videos);
