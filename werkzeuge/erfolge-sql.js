// Schreibt den Achievement-Katalog und die Lernpfad-Lektionen in supabase/09-erfolge.sql und 12-neue-inhalte.sql
// (zwischen "-- KATALOG-ANFANG" und "-- KATALOG-ENDE"). Prüft dabei Icons und Metriken.
// Aufruf: node werkzeuge/erfolge-sql.js
const fs = require("fs");
const path = require("path");
global.window = {};
for (const f of ["erfolge-daten.js", "lernpfad-daten.js", "shorts-daten.js"]) {
  eval(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"));
}
const E = window.ERFOLGE;
const METRIKEN = [
  "xp", "streak", "lerntage", "lektionen", "aufgaben", "videos", "runde_perfekt", "wochenende", "einheiten", "tests_perfekt",
  "tag_xp", "test_abschnitte", "abschnitt_analysis", "abschnitt_integralrechnung", "abschnitt_geometrie", "abschnitt_stochastik",
  "siege", "elo", "duelle", "gegner", "comeback", "duell_serie", "duell_perfekt", "elo_koenig",
  "boss", "liga", "liga_sieg", "gold_sieg", "boss_mvp", "endboss",
  "feed_richtig", "feed_minuten", "nachrichten", "kommentare", "likes", "geteilt", "profilbild",
  "karten", "gs_verdient", "kaeufe", "ausgeruestet", "tausch", "geschenkt", "fraktal_stufe", "fraktal_gold", "karten_legendaer",
  "nachteule", "frueh", "neujahr", "remis", "duell_knapp", "rache", "tag_314", "lektion_versuche", "meme_likes",
  "shorts", "shorts_alle", "probeabi"
];
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const ids = new Set();
const zeilen = [];
for (const e of E.liste) {
  if (ids.has(e.id)) throw new Error("Doppelte ID " + e.id);
  ids.add(e.id);
  if (!/^[a-z0-9-]{1,30}$/.test(e.id)) throw new Error("Ungültige ID " + e.id);
  if (!E.icons[e.icon]) throw new Error("Unbekanntes Icon " + e.icon + " bei " + e.id);
  if (!METRIKEN.includes(e.metrik)) throw new Error("Unbekannte Metrik " + e.metrik + " bei " + e.id);
  if (e.stufen) {
    if (e.stufen.length !== 5) throw new Error("Fünf Stufen nötig bei " + e.id);
    e.stufen.forEach((s, i) => zeilen.push(`  (${q(e.id)}, ${i + 1}, ${q(e.metrik)}, ${s}, ${E.stufen[i].belohnung}, ${i >= e.badgeAb})`));
  } else {
    if (!E.belohnung[e.schwer]) throw new Error("Unbekannte Schwierigkeit bei " + e.id);
    zeilen.push(`  (${q(e.id)}, 1, ${q(e.metrik)}, ${e.schwelle}, ${E.belohnung[e.schwer]}, ${e.schwer === "schwer"})`);
  }
}
const lektionen = [];
window.LERNPFAD.forEach((a) => a.einheiten.forEach((ein) => ein.lektionen.forEach((l) => {
  lektionen.push(`  (${q(l.id)}, ${q(ein.id)}, ${q(a.id)}, ${l.typ === "test"})`);
})));

const block = [
  "-- KATALOG-ANFANG (erzeugt von werkzeuge/erfolge-sql.js, nicht von Hand ändern)",
  "delete from public.erfolge_katalog;",
  "insert into public.erfolge_katalog (erfolg, stufe, metrik, schwelle, belohnung, badge) values",
  zeilen.join(",\n") + ";",
  "",
  "delete from public.lernpfad_lektionen;",
  "insert into public.lernpfad_lektionen (lektion, einheit, abschnitt, test) values",
  lektionen.join(",\n") + ";",
  "-- KATALOG-ENDE"
].join("\n");

// Steht in 09 (Ersteinrichtung), in 12 (Nachtrag Merkteil 13) und in 13 (Shorts).
for (const name of ["09-erfolge.sql", "12-neue-inhalte.sql", "13-shorts-teilen.sql"]) {
  const datei = path.join(__dirname, "..", "supabase", name);
  const alt = fs.readFileSync(datei, "utf8");
  const neu = alt.replace(/-- KATALOG-ANFANG[\s\S]*?-- KATALOG-ENDE/, block);
  if (neu === alt && !alt.includes(block)) throw new Error("Marker im SQL-Skript nicht gefunden: " + name);
  fs.writeFileSync(datei, neu);
}
// 13-shorts-teilen.sql: Liste der Shorts und erfolg_metriken mit den Shorts-Zahlen.
{
  const einheitThema = {};
  window.LERNPFAD.forEach((a) => a.einheiten.forEach((ein) => { einheitThema[ein.id] = ein.thema; }));
  const shorts = (window.SHORTS || []).map((x) => {
    if (!einheitThema[x.einheit]) throw new Error("Short " + x.id + ": unbekannte Einheit " + x.einheit);
    return `  (${q(x.id)}, ${q(x.einheit)}, ${q(einheitThema[x.einheit])}, ${x.sekunden})`;
  });
  const shortsBlock = [
    "-- SHORTS-ANFANG (erzeugt von werkzeuge/erfolge-sql.js, nicht von Hand ändern)",
    "insert into public.shorts (id, einheit, thema, sekunden) values",
    shorts.join(",\n"),
    "on conflict (id) do update set einheit = excluded.einheit, thema = excluded.thema, sekunden = excluded.sekunden;",
    "-- SHORTS-ENDE"
  ].join("\n");

  const basis = fs.readFileSync(path.join(__dirname, "..", "supabase", "09-erfolge.sql"), "utf8");
  const m = basis.match(/create or replace function public\.erfolg_metriken\(p_user uuid\)[\s\S]*?\n\$\$;\n/);
  if (!m) throw new Error("erfolg_metriken in 09-erfolge.sql nicht gefunden");
  const videoZeile = /( *)'videos', \(select count\(\*\) from public\.video_stand[^\n]*\n/;
  if (!videoZeile.test(m[0])) throw new Error("Zeile 'videos' in erfolg_metriken nicht gefunden");
  const funktion = m[0].replace(videoZeile, (z, ein) => z +
    `${ein}'shorts', (select count(*) from public.short_stand s where s.user_id = p_user and s.abgeschlossen_am is not null),\n` +
    `${ein}'shorts_alle', case when (select count(*) from public.shorts) > 0\n` +
    `${ein}                  and (select count(*) from public.short_stand s where s.user_id = p_user and s.abgeschlossen_am is not null)\n` +
    `${ein}                      >= (select count(*) from public.shorts) then 1 else 0 end,\n`);
  const metrikBlock = [
    "-- METRIKEN-ANFANG (erzeugt von werkzeuge/erfolge-sql.js aus 09-erfolge.sql, nicht von Hand ändern)",
    funktion.trimEnd(),
    "revoke execute on function public.erfolg_metriken(uuid) from public, anon, authenticated;",
    "-- METRIKEN-ENDE"
  ].join("\n");

  const datei = path.join(__dirname, "..", "supabase", "13-shorts-teilen.sql");
  const alt = fs.readFileSync(datei, "utf8");
  const neu = alt.replace(/-- SHORTS-ANFANG[\s\S]*?-- SHORTS-ENDE/, () => shortsBlock)
    .replace(/-- METRIKEN-ANFANG[\s\S]*?-- METRIKEN-ENDE/, () => metrikBlock);
  fs.writeFileSync(datei, neu);

  // 21-probeabi.sql: dieselbe Funktion plus Probeabitur, dazu die Katalogzeile (13 kennt die Tabelle noch nicht).
  const einzug = m[0].match(videoZeile)[1];
  const funktion21 = funktion.replace(videoZeile, (z) => z +
    `${einzug}'probeabi', (select count(*) from public.probeabi_versuche v where v.user_id = p_user and v.art = 'voll' and v.beendet_am is not null and not v.pausiert and v.be >= 45),\n`);
  const zeile = zeilen.find((z) => z.includes("'probeabi'"));
  if (!zeile) throw new Error("Achievement zum Probeabitur fehlt");
  const block21 = [
    "-- PROBEABI-ANFANG (erzeugt von werkzeuge/erfolge-sql.js, nicht von Hand ändern)",
    "insert into public.erfolge_katalog (erfolg, stufe, metrik, schwelle, belohnung, badge) values",
    zeile,
    "on conflict (erfolg, stufe) do update set metrik = excluded.metrik, schwelle = excluded.schwelle, belohnung = excluded.belohnung, badge = excluded.badge;",
    "",
    funktion21.trimEnd(),
    "revoke execute on function public.erfolg_metriken(uuid) from public, anon, authenticated;",
    "-- PROBEABI-ENDE"
  ].join("\n");
  const datei21 = path.join(__dirname, "..", "supabase", "21-probeabi.sql");
  const alt21 = fs.readFileSync(datei21, "utf8");
  fs.writeFileSync(datei21, alt21.replace(/-- PROBEABI-ANFANG[\s\S]*?-- PROBEABI-ENDE/, () => block21));
  console.log(`${shorts.length} Shorts in 13-shorts-teilen.sql geschrieben.`);
}
console.log(`${E.liste.length} Achievements, ${zeilen.length} Katalogzeilen, ${lektionen.length} Lektionen geschrieben.`);
